import { describe, expect, it } from 'vitest';
import { huella, normalizarRegistro } from '../src/normalizar.js';

const factura = {
  NUMERO: 'F-1 ',
  NUMERO_CONTROL: '',
  CLIENTE_CODIGO: 'EW-1',
  CONTRATO_NUMERO: 'CT-1',
  FECHA_EMISION: new Date('2026-09-12T00:00:00Z'),
  FECHA_VENCIMIENTO: '27/09/2026',
  BASE_IMPONIBLE_USD: 51.72000001,
  IVA_USD: '8,28',
  EXENTO_USD: null,
  TOTAL_USD: '60',
  SALDO_USD: 60,
  ANULADA: 'N',
  ACTUALIZADO_EN: '2026-09-12 08:00:00',
  COLUMNA_EXTRA: 'x',
};

describe('normalización de filas de a2', () => {
  it('convierte tipos, recorta, descarta lo desconocido y los nulos', () => {
    expect(normalizarRegistro('FACTURAS', factura)).toEqual({
      ok: true,
      registro: {
        numero: 'F-1',
        cliente_codigo: 'EW-1',
        contrato_numero: 'CT-1',
        fecha_emision: '2026-09-12',
        fecha_vencimiento: '2026-09-27',
        base_imponible_usd: '51.72',
        iva_usd: '8.28',
        total_usd: '60.00',
        saldo_usd: '60.00',
        anulada: false,
        actualizado_en: '2026-09-12T12:00:00.000Z', // sin zona = hora de Caracas (UTC−4)
      },
    });
  });

  it('una columna DATETIME cae en el día de Caracas, no en el de UTC', () => {
    // 2026-09-13 01:30 UTC = 2026-09-12 21:30 en Caracas
    const r = normalizarRegistro('CONTRATOS', { numero: 'C1', cliente_codigo: 'A', plan_codigo: 'P', estado: 'activo', fecha_inicio: new Date('2026-09-13T01:30:00Z'), precio_mensual_usd: 10 });
    expect(r.ok && r.registro.fecha_inicio).toBe('2026-09-12');
    expect(r.ok && r.registro.estado).toBe('ACTIVO');
  });

  it('rechaza con motivo: obligatorio faltante, enumerado inválido y fecha inexistente', () => {
    const r = normalizarRegistro('CLIENTES', { codigo: 'EW-1', documento: '', nombre: 'X', estado: 'VIP', fecha_alta: '2026-02-30' });
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.clave).toBe('EW-1');
      expect(r.motivo).toContain('documento: es obligatorio');
      expect(r.motivo).toContain('estado: "VIP" no es uno de');
      expect(r.motivo).toContain('fecha_alta: fecha inválida');
    }
  });

  it('rechaza una factura cuyo total no es base + IVA + exento, o con saldo mayor al total', () => {
    const base = { numero: 'F', cliente_codigo: 'A', fecha_emision: '2026-01-01', fecha_vencimiento: '2026-01-10', base_imponible_usd: 10, iva_usd: 1.6, total_usd: 20, saldo_usd: 20 };
    expect(normalizarRegistro('FACTURAS', base).ok).toBe(false);
    expect(normalizarRegistro('FACTURAS', { ...base, total_usd: 11.6, saldo_usd: 12 }).ok).toBe(false);
    expect(normalizarRegistro('FACTURAS', { ...base, total_usd: 11.6, saldo_usd: 11.6 }).ok).toBe(true);
  });

  it('la huella ignora actualizado_en y el orden de las claves, pero detecta un cambio real', () => {
    const a = { numero: 'F', saldo_usd: '10.00', actualizado_en: '2026-01-01T00:00:00Z' };
    expect(huella(a)).toBe(huella({ saldo_usd: '10.00', actualizado_en: '2027-05-05T00:00:00Z', numero: 'F' }));
    expect(huella(a)).not.toBe(huella({ ...a, saldo_usd: '9.99' }));
  });
});

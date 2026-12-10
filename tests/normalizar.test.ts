import * as assert from 'assert';
import { huella, normalizarRegistro } from '../src/normalizar';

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
    assert.deepStrictEqual(normalizarRegistro('FACTURAS', factura), {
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

  it('una fecha con hora cae en el día de Caracas, no en el de UTC', () => {
    // 2026-09-13 01:30 UTC = 2026-09-12 21:30 en Caracas
    const r = normalizarRegistro('CONTRATOS', { numero: 'C1', cliente_codigo: 'A', plan_codigo: 'P', estado: 'activo', fecha_inicio: new Date('2026-09-13T01:30:00Z'), precio_mensual_usd: 10 });
    assert.strictEqual(r.ok && r.registro.fecha_inicio, '2026-09-12');
    assert.strictEqual(r.ok && r.registro.estado, 'ACTIVO');
  });

  it('rechaza con motivo: obligatorio faltante, enumerado inválido y fecha inexistente', () => {
    const r = normalizarRegistro('CLIENTES', { codigo: 'EW-1', documento: '', nombre: 'X', estado: 'VIP', fecha_alta: '2026-02-30' });
    assert.strictEqual(r.ok, false);
    if (!r.ok) {
      assert.strictEqual(r.clave, 'EW-1');
      assert.ok(r.motivo.includes('documento: es obligatorio'), r.motivo);
      assert.ok(r.motivo.includes('estado: "VIP" no es uno de'), r.motivo);
      assert.ok(r.motivo.includes('fecha_alta: fecha inválida'), r.motivo);
    }
  });

  it('rechaza una factura cuyo total no es base + IVA + exento, o con saldo mayor al total', () => {
    const base = { numero: 'F', cliente_codigo: 'A', fecha_emision: '2026-01-01', fecha_vencimiento: '2026-01-10', base_imponible_usd: 10, iva_usd: 1.6, total_usd: 20, saldo_usd: 20 };
    assert.strictEqual(normalizarRegistro('FACTURAS', base).ok, false);
    assert.strictEqual(normalizarRegistro('FACTURAS', { ...base, total_usd: 11.6, saldo_usd: 12 }).ok, false);
    assert.strictEqual(normalizarRegistro('FACTURAS', { ...base, total_usd: 11.6, saldo_usd: 11.6 }).ok, true);
  });

  it('un monto en notación científica (residuo de punto flotante del lector ODBC) se acepta y se redondea', () => {
    const base = { numero: 'F', cliente_codigo: 'A', fecha_emision: '2026-01-01', fecha_vencimiento: '2026-01-10', base_imponible_usd: 10, iva_usd: 1.6, total_usd: 11.6 };
    const r = normalizarRegistro('FACTURAS', { ...base, saldo_usd: '1.13686837721616E-13' });
    assert.strictEqual(r.ok && r.registro.saldo_usd, '0.00');
    assert.strictEqual(normalizarRegistro('FACTURAS', { ...base, saldo_usd: 5e-15 }).ok, true);
    const negativo = normalizarRegistro('FACTURAS', { ...base, saldo_usd: -1.1e-13 });
    assert.strictEqual(negativo.ok && negativo.registro.saldo_usd, '0.00');
    assert.strictEqual(normalizarRegistro('FACTURAS', { ...base, saldo_usd: '1E+15' }).ok, false);
    assert.strictEqual(normalizarRegistro('FACTURAS', { ...base, saldo_usd: '12abc' }).ok, false);
  });

  it('la fecha vacía de a2 (1899-12-30) se trata como ausente, no como fecha real', () => {
    // Opcional: se omite. Como texto (lector ODBC) y como Date.
    const cli = { codigo: 'EW-1', documento: 'V-1', nombre: 'X', estado: 'ACTIVO', actualizado_en: '1899-12-30' };
    const r1 = normalizarRegistro('CLIENTES', { ...cli, fecha_alta: '1899-12-30' });
    assert.deepStrictEqual(r1, { ok: true, registro: { codigo: 'EW-1', documento: 'V-1', nombre: 'X', estado: 'ACTIVO' } });
    const r2 = normalizarRegistro('CLIENTES', { ...cli, fecha_alta: new Date('1899-12-30T00:00:00Z') });
    assert.strictEqual(r2.ok && 'fecha_alta' in r2.registro, false);
    // Obligatoria: se rechaza con un motivo claro.
    const r3 = normalizarRegistro('FACTURAS', { ...factura, FECHA_VENCIMIENTO: '1899-12-30' });
    assert.strictEqual(r3.ok, false);
    if (!r3.ok) assert.ok(r3.motivo.includes('fecha_vencimiento: es obligatorio (a2 la tiene vacía)'), r3.motivo);
    // Una fecha real de 1900 en adelante no cambia.
    assert.strictEqual(normalizarRegistro('CLIENTES', { ...cli, fecha_alta: '1900-01-01' }).ok, true);
  });

  it('la huella ignora actualizado_en y el orden de las claves, pero detecta un cambio real', () => {
    const a = { numero: 'F', saldo_usd: '10.00', actualizado_en: '2026-01-01T00:00:00Z' };
    assert.strictEqual(huella(a), huella({ saldo_usd: '10.00', actualizado_en: '2027-05-05T00:00:00Z', numero: 'F' }));
    assert.notStrictEqual(huella(a), huella({ ...a, saldo_usd: '9.99' }));
    assert.ok(/^[A-Za-z0-9_-]{22}$/.test(huella(a)), 'huella en base64url de 22 caracteres');
  });
});

// =============================================================================
//  CONTRATO DE DATOS CON LA API DE E-WINET (versión 1.0)
//  Fuente de verdad: backend/src/modules/a2/contrato.ts de la API. Aquí solo
//  se replica lo mínimo para NORMALIZAR (tipos) y PRE-VALIDAR (obligatorios y
//  formatos) antes de enviar; la API vuelve a validar todo y manda ella.
// =============================================================================

export type Entidad = 'ZONAS' | 'PLANES' | 'CLIENTES' | 'CONTRATOS' | 'FACTURAS' | 'COBROS' | 'TASAS';

/** Orden de dependencias: lo que otras entidades referencian va primero. */
export const ORDEN_ENTIDADES: readonly Entidad[] = ['ZONAS', 'PLANES', 'CLIENTES', 'CONTRATOS', 'FACTURAS', 'COBROS', 'TASAS'];

export const rutaApi = (e: Entidad) => e.toLowerCase();

export type TipoCampo = 'texto' | 'fecha' | 'marca' | 'monto' | 'monto3' | 'monto8' | 'entero' | 'bool';

export interface Campo {
  tipo: TipoCampo;
  /** Obligatorio según el contrato. */
  req?: boolean;
  max?: number;
  valores?: readonly string[];
}

const t = (max: number, req = false): Campo => ({ tipo: 'texto', max, req });
const f = (req = false): Campo => ({ tipo: 'fecha', req });
const m = (req = false): Campo => ({ tipo: 'monto', req });
const marca: Campo = { tipo: 'marca' };
const codigo = (req = true): Campo => ({ tipo: 'texto', max: 20, req });

export interface EspecEntidad {
  /** Campo que identifica el registro (clave natural). */
  clave: string;
  campos: Record<string, Campo>;
}

export const ESPEC: Record<Entidad, EspecEntidad> = {
  ZONAS: {
    clave: 'codigo',
    campos: { codigo: codigo(), nombre: t(120, true), ciudad: t(80), estado: t(40), activo: { tipo: 'bool' }, actualizado_en: marca },
  },
  PLANES: {
    clave: 'codigo',
    campos: {
      codigo: codigo(), nombre: t(120, true), descripcion: t(500),
      velocidad_bajada_mbps: { tipo: 'entero', req: true }, velocidad_subida_mbps: { tipo: 'entero', req: true },
      precio_mensual_usd: m(true), activo: { tipo: 'bool' }, actualizado_en: marca,
    },
  },
  CLIENTES: {
    clave: 'codigo',
    campos: {
      codigo: codigo(), documento: t(30, true), nombre: t(160, true), email: t(160), telefono_movil: t(30), telefono_fijo: t(30),
      direccion: t(500), zona_codigo: codigo(false), estado: { tipo: 'texto', req: true, valores: ['ACTIVO', 'SUSPENDIDO', 'INACTIVO'] },
      fecha_alta: f(), actualizado_en: marca,
    },
  },
  CONTRATOS: {
    clave: 'numero',
    campos: {
      numero: t(30, true), cliente_codigo: codigo(), plan_codigo: codigo(), zona_codigo: codigo(false),
      estado: { tipo: 'texto', req: true, valores: ['ACTIVO', 'SUSPENDIDO', 'CORTADO', 'RETIRADO'] },
      fecha_inicio: f(true), fecha_fin: f(), precio_mensual_usd: m(true), dia_facturacion: { tipo: 'entero' },
      fecha_proximo_vencimiento: f(), direccion_instalacion: t(500), ip_asignada: t(45), actualizado_en: marca,
    },
  },
  FACTURAS: {
    clave: 'numero',
    campos: {
      numero: t(30, true), numero_control: t(30), cliente_codigo: codigo(), contrato_numero: t(30),
      fecha_emision: f(true), fecha_vencimiento: f(true), periodo_desde: f(), periodo_hasta: f(),
      base_imponible_usd: m(true), iva_usd: m(true), exento_usd: m(), total_usd: m(true), saldo_usd: m(true),
      anulada: { tipo: 'bool' }, actualizado_en: marca,
    },
  },
  COBROS: {
    clave: 'numero',
    campos: {
      numero: t(30, true), cliente_codigo: codigo(), factura_numero: t(30), fecha: f(true),
      moneda: { tipo: 'texto', req: true, valores: ['USD', 'VES'] }, monto: m(true), referencia: t(30), banco_codigo: t(4), actualizado_en: marca,
    },
  },
  TASAS: {
    clave: 'fecha',
    campos: { fecha: f(true), tasa_usd_ves: { tipo: 'monto8', req: true }, actualizado_en: marca },
  },
};

/** Renglones de una factura (consulta aparte: facturas_renglones, en fuentes/consultasA2.ts). */
export const ESPEC_RENGLON: Record<string, Campo> = {
  factura_numero: t(30, true),
  linea: { tipo: 'entero', req: true },
  descripcion: t(255, true),
  cantidad: { tipo: 'monto3', req: true },
  precio_unitario_usd: m(true),
  exento: { tipo: 'bool' },
};

export type Registro = Record<string, unknown>;

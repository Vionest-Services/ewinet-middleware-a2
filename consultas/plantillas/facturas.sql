-- PLANTILLA · facturas.sql
-- Copie este archivo a  consultas/facturas.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <f.numero>              AS numero,              -- obligatorio · único
  <f.numero_control>      AS numero_control,
  <f.codigo_cliente>      AS cliente_codigo,      -- obligatorio
  <f.numero_contrato>     AS contrato_numero,     -- MUY recomendado si el cliente tiene varios planes
  <f.fecha_emision>       AS fecha_emision,       -- obligatorio
  <f.fecha_vencimiento>   AS fecha_vencimiento,   -- obligatorio · no anterior a la emisión
  <f.periodo_desde>       AS periodo_desde,       -- ambos o ninguno
  <f.periodo_hasta>       AS periodo_hasta,
  <f.base_usd>            AS base_imponible_usd,  -- obligatorio
  <f.iva_usd>             AS iva_usd,             -- obligatorio
  <f.exento_usd>          AS exento_usd,
  <f.total_usd>           AS total_usd,           -- obligatorio · debe ser base + IVA + exento (±0,01)
  <f.saldo_usd>           AS saldo_usd,           -- obligatorio · lo que falta por cobrar SEGÚN a2
  <1 si anulada>          AS anulada,
  <f.fecha_modif>         AS actualizado_en
FROM <TABLA_FACTURAS> f
-- IMPORTANTE: la ventana no debe dejar fuera facturas viejas que aún se pagan. Use:
WHERE f.<fecha_emision> >= :desde
   OR f.<saldo_usd> > 0

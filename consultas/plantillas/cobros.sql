-- PLANTILLA · cobros.sql
-- Copie este archivo a  consultas/cobros.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <b.numero_recibo>    AS numero,           -- obligatorio · único
  <b.codigo_cliente>   AS cliente_codigo,   -- obligatorio
  <b.numero_factura>   AS factura_numero,   -- factura que cancela, si aplica
  <b.fecha>            AS fecha,            -- obligatorio
  <'USD' o 'VES'>      AS moneda,           -- obligatorio
  <b.monto>            AS monto,            -- obligatorio · > 0 · en la moneda indicada
  <b.referencia>       AS referencia,       -- REFERENCIA BANCARIA: es la clave de la conciliación automática
  <b.codigo_banco>     AS banco_codigo,     -- 4 dígitos SUDEBAN (0134 Banesco, 0105 Mercantil…)
  <b.fecha_modif>      AS actualizado_en
FROM <TABLA_COBROS> b
WHERE b.<fecha> >= :desde

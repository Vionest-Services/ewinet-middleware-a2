-- PLANTILLA · planes.sql
-- Copie este archivo a  consultas/planes.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <p.codigo>            AS codigo,                 -- obligatorio
  <p.nombre>            AS nombre,                 -- obligatorio
  <p.descripcion>       AS descripcion,
  <p.mbps_bajada>       AS velocidad_bajada_mbps,  -- obligatorio · entero > 0
  <p.mbps_subida>       AS velocidad_subida_mbps,  -- obligatorio · entero > 0
  <p.precio_usd>        AS precio_mensual_usd,     -- obligatorio
  <1 si vigente>        AS activo
FROM <TABLA_PLANES> p

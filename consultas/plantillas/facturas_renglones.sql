-- PLANTILLA · facturas_renglones.sql
-- Copie este archivo a  consultas/facturas_renglones.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <r.numero_factura>   AS factura_numero,       -- obligatorio · número de la factura a la que pertenece
  <r.linea>            AS linea,                -- obligatorio · 1–999, única dentro de la factura
  <r.descripcion>      AS descripcion,          -- obligatorio
  <r.cantidad>         AS cantidad,             -- obligatorio · > 0
  <r.precio_unit_usd>  AS precio_unitario_usd,  -- obligatorio
  <1 si exento>        AS exento
FROM <TABLA_RENGLONES_FACTURA> r
-- Mismo criterio de ventana que facturas.sql (renglones de las facturas que esa consulta devuelve):
WHERE r.<numero_factura> IN (SELECT f.<numero> FROM <TABLA_FACTURAS> f WHERE f.<fecha_emision> >= :desde OR f.<saldo_usd> > 0)

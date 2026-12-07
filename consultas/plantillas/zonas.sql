-- PLANTILLA · zonas.sql
-- Copie este archivo a  consultas/zonas.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <z.codigo>      AS codigo,          -- obligatorio · hasta 20 caracteres
  <z.nombre>      AS nombre,          -- obligatorio
  <z.ciudad>      AS ciudad,
  <z.estado>      AS estado,          -- estado/entidad federal (Carabobo…)
  <1 si activa>   AS activo           -- 1/0, S/N, true/false
FROM <TABLA_ZONAS> z

-- PLANTILLA · clientes.sql
-- Copie este archivo a  consultas/clientes.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <c.codigo>          AS codigo,           -- obligatorio · código de cliente de a2 (contraseña inicial de la app)
  <c.rif_o_cedula>    AS documento,        -- obligatorio · V-18452119, J-401289331… (se normaliza)
  <c.nombre>          AS nombre,           -- obligatorio · nombre o razón social
  <c.email>           AS email,
  <c.celular>         AS telefono_movil,   -- NECESARIO para WhatsApp
  <c.telefono>        AS telefono_fijo,
  <c.direccion>       AS direccion,
  <c.codigo_zona>     AS zona_codigo,      -- debe existir en zonas
  <CASE … END>        AS estado,           -- obligatorio · ACTIVO | SUSPENDIDO | INACTIVO
  <c.fecha_registro>  AS fecha_alta,
  <c.fecha_modif>     AS actualizado_en    -- muy recomendado (si no existe, omita la columna)
FROM <TABLA_CLIENTES> c

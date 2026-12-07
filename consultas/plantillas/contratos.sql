-- PLANTILLA · contratos.sql
-- Copie este archivo a  consultas/contratos.sql  y reemplace TODO lo que está entre «< >» con las tablas y
-- columnas reales de a2 (ver documentacion/01-metodo-de-extraccion.md, paso 3: cómo descubrirlas).
-- Reglas:
--   · SOLO una sentencia SELECT (o WITH … SELECT). El servicio rechaza cualquier otra cosa.
--   · Cada columna de salida debe llamarse EXACTAMENTE como el campo del contrato (alias con AS).
--   · Fechas: entregue 'AAAA-MM-DD' como texto o como DATE (SQL Server: CONVERT(char(10), col, 23)).
--   · Montos: en USD con punto decimal. Si a2 guarda bolívares, convierta aquí con la tasa del día de la factura.
--   · :desde se sustituye por una fecha 'AAAA-MM-DD' (hoy − VENTANA_DIAS; en la pasada completa, 2000-01-01).
SELECT
  <k.numero>            AS numero,                     -- obligatorio · único
  <k.codigo_cliente>    AS cliente_codigo,             -- obligatorio · debe existir en clientes
  <k.codigo_plan>       AS plan_codigo,                -- obligatorio · debe existir en planes
  <k.codigo_zona>       AS zona_codigo,                -- zona de instalación de ESTA suscripción
  <CASE … END>          AS estado,                     -- obligatorio · ACTIVO | SUSPENDIDO | CORTADO | RETIRADO
  <k.fecha_inicio>      AS fecha_inicio,               -- obligatorio
  <k.fecha_fin>         AS fecha_fin,
  <k.precio_usd>        AS precio_mensual_usd,         -- obligatorio · precio pactado (puede diferir del plan)
  <k.dia_corte>         AS dia_facturacion,            -- 1–31
  <k.proximo_vence>     AS fecha_proximo_vencimiento,
  <k.direccion_inst>    AS direccion_instalacion,
  <k.ip>                AS ip_asignada,
  <k.fecha_modif>       AS actualizado_en
FROM <TABLA_CONTRATOS> k

-- Consulta para a2 (DBISAM, Empre001) · clientes.sql · confianza: ALTA
-- Origen: Sclientes (2.598 clientes). FC_STATUS = 1 es cliente activo: 746 de los 773 con estado 1
-- tuvieron factura en oct-nov 2026, contra 46 de 1.825 con estado 0 (documentacion/04-hallazgos-a2.md §4.3).
-- a2 no distingue «suspendido»: solo ACTIVO / INACTIVO.
-- FC_TELEFONO admite 40 caracteres y el contrato 30: se recorta (21 clientes lo superan).
-- FC_DIRECCION1 es un campo Memo: si DBISAM no acepta SUBSTRING sobre Memo, deje solo  c.FC_DIRECCION1.
-- FC_FECHAINICIO está vacía en el 94 % de los clientes: fecha_alta es opcional.
SELECT
  c.FC_CODIGO       AS codigo,
  c.FC_RIF          AS documento,
  c.FC_DESCRIPCION  AS nombre,
  c.FC_EMAIL        AS email,
  SUBSTRING(c.FC_TELEFONO FROM 1 FOR 30) AS telefono_movil,
  c.TELEFONO2       AS telefono_fijo,
  SUBSTRING(c.FC_DIRECCION1 FROM 1 FOR 500) AS direccion,
  c.FC_ZONA         AS zona_codigo,
  CASE WHEN c.FC_STATUS = 1 THEN 'ACTIVO' ELSE 'INACTIVO' END AS estado,
  c.FC_FECHAINICIO  AS fecha_alta
FROM Sclientes c

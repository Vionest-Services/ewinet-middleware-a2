-- BORRADOR para a2 (DBISAM, Empre001) · contratos.sql · confianza: BAJA (bloqueada por el contrato)
-- Origen: Scargosfijos (cargos fijos: un renglón por cliente y producto que se factura cada mes).
--   a2 no tiene «número de contrato»: se usa el autoincremento del cargo fijo (único en las 5.057 filas).
--   Solo se toman los cargos de productos de la categoría 'COT' (planes).
-- ⚠ Faltan dos campos OBLIGATORIOS del contrato v1.0:
--     fecha_inicio        → a2 no la guarda por cargo; la del cliente (FC_FECHAINICIO) está vacía en el 94 %.
--     precio_mensual_usd  → depende del nivel de precio FCF_PRECIO (0 a 5) y de a2InvCostosPrecios; por confirmar.
--   Está en consultas\pendientes\ (no se carga) hasta resolverlo (documentacion/04-hallazgos-a2.md §5).
-- El estado sale del cliente (FCF_STATUS vale 1 en todas las filas y FCF_VISIBLE no indica si está vigente).
SELECT
  'CF-' || CAST(f.BASE_AUTOINCREMENT AS VARCHAR(12)) AS numero,
  f.FCF_CLIENTE         AS cliente_codigo,
  f.FCF_CODIGOPRODUCTO  AS plan_codigo,
  c.FC_ZONA             AS zona_codigo,
  CASE WHEN c.FC_STATUS = 1 THEN 'ACTIVO' ELSE 'RETIRADO' END AS estado,
  c.FC_FECHAINICIO      AS fecha_inicio,
  c.FC_DIACORTE         AS dia_facturacion
FROM Scargosfijos f
INNER JOIN Sclientes c ON c.FC_CODIGO = f.FCF_CLIENTE
INNER JOIN Sinventario i ON i.FI_CODIGO = f.FCF_CODIGOPRODUCTO
WHERE i.FI_CATEGORIA = 'COT'

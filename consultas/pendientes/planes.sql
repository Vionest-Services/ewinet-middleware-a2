-- BORRADOR para a2 (DBISAM, Empre001) · planes.sql · confianza: BAJA (bloqueada por el contrato)
-- Origen: Sinventario (artículos) de la categoría 'COT', que es donde están los planes (META50, MILL8, RES20…).
-- ⚠ Faltan dos campos OBLIGATORIOS del contrato v1.0 que a2 NO guarda:
--     velocidad_bajada_mbps y velocidad_subida_mbps (la velocidad solo aparece escrita en el nombre).
--   Mientras no se decida cómo resolverlo (ver documentacion/04-hallazgos-a2.md §5), el servicio
--   rechazaría cada plan con «es obligatorio». Por eso está en consultas\pendientes\ (no se carga).
-- ⚠ La categoría 'COT' también incluye cargos que no son planes (p. ej. alquiler de equipo).
-- ⚠ Precio: a2 tiene 6 niveles por artículo (a2InvCostosPrecios); cuál es el «mensual» está por confirmar.
SELECT
  i.FI_CODIGO       AS codigo,
  i.FI_DESCRIPCION  AS nombre,
  CASE WHEN i.FI_STATUS = 1 THEN 1 ELSE 0 END AS activo,
  p.FIC_P01PRECIOTOTALEXT AS precio_mensual_usd
FROM Sinventario i
LEFT OUTER JOIN a2InvCostosPrecios p ON p.FIC_CODEITEM = i.FI_CODIGO
WHERE i.FI_CATEGORIA = 'COT'

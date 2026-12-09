-- BORRADOR para a2 (DBISAM, Empre001) · zonas.sql · confianza: ALTA
-- Origen: tabla Szonas (18 zonas). FZ_STATUS = 1 es zona en uso (ver documentacion/05-hallazgos-a2.md §4.1).
-- Antes de usarla: cópiela a consultas/zonas.sql y pruébela con  npm run diagnostico  en la VM.
SELECT
  z.FZ_CODIGO       AS codigo,
  z.FZ_DESCRIPCION  AS nombre,
  CASE WHEN z.FZ_STATUS = 1 THEN 1 ELSE 0 END AS activo
FROM Szonas z

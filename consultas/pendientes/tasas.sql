-- BORRADOR para a2 (DBISAM, Empre001) · tasas.sql · confianza: ALTA en el dato, decisión PENDIENTE
-- Origen: Smoneda, fila del dólar (símbolo '$'). a2 guarda SOLO la tasa vigente y la fecha en que se
-- actualizó (en la copia: 889,58 Bs/USD al 2026-11-19); no tiene historial. El historial se irá formando
-- en la API ciclo a ciclo.
-- ⚠ Decida antes de activarla: en la API (rama dev, importador.ts), la tasa que llega de a2 reemplaza a la
--   del BCV de esa fecha (solo respeta una tasa cargada a mano).
--   La tasa de a2 la escribe quien opera a2 y no siempre es la del BCV (las facturas del 2026-11-17 usaron 914,02).
--   Está en consultas\pendientes\ (no se carga). Para activarla, muévala a consultas\ y reinicie el servicio.
SELECT
  CAST(m.FM_LASTUPDATE AS DATE) AS fecha,
  m.FM_FACTOR                   AS tasa_usd_ves
FROM Smoneda m
WHERE m.FM_SIMBOLO = '$'

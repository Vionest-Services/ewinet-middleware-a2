-- BORRADOR para a2 (DBISAM, Empre001) · cobros.sql · confianza: MEDIA (sin referencia ni banco)
-- Origen: Scuentasxcobrar con FCC_TIPOTRANSACCION = 4 (abono/pago). Cada pago lleva el mismo cliente y
-- número que la deuda que cancela (tipo 54); la deuda apunta a la factura fiscal (tipo 1) por
-- FCC_CODIGOUNICO2 (documentacion/05-hallazgos-a2.md §4.6).
-- Un mismo cliente puede tener 2 o 3 deudas con el mismo número (en la copia, 16 de 1.795 pagos recientes):
-- se agrupa por pago para que salga UNA fila por cobro, y en esos casos se toma la factura de número menor.
-- La factura debe ser del mismo cliente que el pago: si no, se envía sin factura (la API rechazaría el cobro).
-- a2 guarda el pago en bolívares: se envía tal cual con moneda 'VES' (el contrato lo admite).
-- El número del cobro es el FCC_CODIGOUNICO del pago (único en toda la tabla).
-- DBISAM exige que cada columna del GROUP BY esté en el SELECT: por eso se agrupa por los alias.
-- ⚠ referencia y banco_codigo NO se envían todavía: viven en STransCuentas (FE_DOCUMENTO, FE_BANCOORIGEN),
--   pero la llave que une ese movimiento con el pago no está confirmada. Sin referencia, la conciliación
--   automática de la API solo puede usar monto, moneda y fecha.
SELECT
  'A2-' || CAST(p.FCC_CODIGOUNICO AS VARCHAR(12)) AS numero,
  p.FCC_CODIGO          AS cliente_codigo,
  MIN(f.FCC_NUMERO)     AS factura_numero,
  CAST(p.FCC_FECHAEMISION AS DATE) AS fecha,
  'VES'                 AS moneda,
  p.FCC_MONTODOCUMENTO  AS monto
FROM Scuentasxcobrar p
LEFT OUTER JOIN Scuentasxcobrar d
  ON d.FCC_CODIGO = p.FCC_CODIGO AND d.FCC_NUMERO = p.FCC_NUMERO AND d.FCC_TIPOTRANSACCION = 54
LEFT OUTER JOIN Scuentasxcobrar f
  ON f.FCC_CODIGOUNICO = d.FCC_CODIGOUNICO2 AND f.FCC_TIPOTRANSACCION = 1 AND f.FCC_CODIGO = p.FCC_CODIGO
WHERE p.FCC_TIPOTRANSACCION = 4
  AND p.FCC_FECHAEMISION >= :desde_ts
  AND p.FCC_MONTODOCUMENTO > 0
GROUP BY numero, cliente_codigo, fecha, monto

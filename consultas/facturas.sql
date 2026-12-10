-- Consulta para a2 (DBISAM, Empre001) · facturas.sql · confianza: MEDIA
-- Cómo guarda a2 una factura (verificado en la copia, documentacion/04-hallazgos-a2.md §4.5):
--   f  Scuentasxcobrar con FCC_TIPOTRANSACCION = 1   → la factura fiscal (número, base, IVA, total), en bolívares.
--   o  SOperacionInv   con FTI_TIPO = 11             → la misma factura en Ventas: número de control y la TASA
--                                                      del día (FTI_FACTORREFERENCIA). La de la factura fiscal
--                                                      (FCC_FACTORREFERENCIA) viene vacía en el 93 % de las recientes.
--   d  Scuentasxcobrar con FCC_TIPOTRANSACCION = 54  → la deuda del cliente por esa factura; su
--      y FCC_DOCUMENTOORIGEN = 'Factura'                FCC_CODIGOUNICO2 apunta al FCC_CODIGOUNICO de la factura.
--                                                      Aquí está el SALDO pendiente. Puede haber más de una.
--      Si no hay deuda (13 % de las recientes), el saldo es el de la propia factura (en la copia, igual al total).
-- Montos: a2 los guarda en bolívares; se pasan a USD con la tasa de la propia factura.
-- iva_usd se calcula como total − base para que la suma cuadre al céntimo. saldo_usd sale sin redondear:
-- el middleware lo deja en 2 decimales.
-- DBISAM exige que cada columna del GROUP BY esté en el SELECT: por eso se agrupa por los alias.
-- :desde_ts = hoy − VENTANA_DIAS (fecha y hora), así DBISAM puede usar el índice de fecha.
SELECT
  f.FCC_NUMERO           AS numero,
  o.FTI_NUMEROCONTROL    AS numero_control,
  f.FCC_CODIGO           AS cliente_codigo,
  CAST(f.FCC_FECHAEMISION AS DATE)     AS fecha_emision,
  CAST(f.FCC_FECHAVENCIMIENTO AS DATE) AS fecha_vencimiento,
  ROUND(f.FCC_BASEIMPONIBLE / o.FTI_FACTORREFERENCIA, 2) AS base_imponible_usd,
  ROUND(f.FCC_MONTODOCUMENTO / o.FTI_FACTORREFERENCIA, 2)
    - ROUND(f.FCC_BASEIMPONIBLE / o.FTI_FACTORREFERENCIA, 2) AS iva_usd,
  ROUND(f.FCC_MONTODOCUMENTO / o.FTI_FACTORREFERENCIA, 2) AS total_usd,
  SUM(COALESCE(d.FCC_SALDODOCUMENTO, f.FCC_SALDODOCUMENTO) / o.FTI_FACTORREFERENCIA) AS saldo_usd
FROM Scuentasxcobrar f
INNER JOIN SOperacionInv o
  ON o.FTI_DOCUMENTO = f.FCC_NUMERO AND o.FTI_TIPO = 11
LEFT OUTER JOIN Scuentasxcobrar d
  ON d.FCC_CODIGOUNICO2 = f.FCC_CODIGOUNICO AND d.FCC_TIPOTRANSACCION = 54
  AND d.FCC_DOCUMENTOORIGEN = 'Factura' AND d.FCC_CODIGO = f.FCC_CODIGO
WHERE f.FCC_TIPOTRANSACCION = 1
  AND f.FCC_FECHAEMISION >= :desde_ts
  AND o.FTI_FACTORREFERENCIA > 1
GROUP BY numero, numero_control, cliente_codigo, fecha_emision, fecha_vencimiento,
         base_imponible_usd, iva_usd, total_usd

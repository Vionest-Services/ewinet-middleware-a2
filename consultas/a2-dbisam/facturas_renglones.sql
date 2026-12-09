-- BORRADOR para a2 (DBISAM, Empre001) · facturas_renglones.sql · confianza: ALTA
-- Origen: SDetalleVenta con FDI_TIPOOPERACION = 11 (renglones de factura). FDI_DOCUMENTO es el número de la
-- factura (coincide en el 100 % de la muestra). FDI_PRECIOCONDESCUENTO es el precio UNITARIO sin IVA:
-- base de la factura = Σ precio × cantidad (verificado en 407 de 408 facturas con cantidades distintas de 1).
-- La tasa sale de la factura en Ventas (SOperacionInv.FTI_FACTORREFERENCIA). FDI_LINEA empieza en 0.
-- FDI_PORCENTIMPUESTO1 = 1 indica renglón con IVA; 0, exento.
SELECT
  r.FDI_DOCUMENTO   AS factura_numero,
  r.FDI_LINEA + 1   AS linea,
  i.FI_DESCRIPCION  AS descripcion,
  r.FDI_CANTIDAD    AS cantidad,
  ROUND(r.FDI_PRECIOCONDESCUENTO / o.FTI_FACTORREFERENCIA, 2) AS precio_unitario_usd,
  CASE WHEN r.FDI_PORCENTIMPUESTO1 = 0 THEN 1 ELSE 0 END AS exento
FROM SDetalleVenta r
INNER JOIN SOperacionInv o
  ON o.FTI_DOCUMENTO = r.FDI_DOCUMENTO AND o.FTI_TIPO = 11
LEFT OUTER JOIN Sinventario i ON i.FI_CODIGO = r.FDI_CODIGO
WHERE r.FDI_TIPOOPERACION = 11
  AND r.FDI_FECHAOPERACION >= :desde
  AND o.FTI_FACTORREFERENCIA > 1

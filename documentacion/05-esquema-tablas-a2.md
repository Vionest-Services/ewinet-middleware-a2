# 05 · Esquema de las tablas de a2 (Empre001\Data)

Generado el 2026-12-08 leyendo **solo las cabeceras** de los archivos `.dat` (campos) e `.idx` (nombres de índices) de la copia entregada. No contiene datos. Explicación del método y de los tipos en [04-hallazgos-a2.md](04-hallazgos-a2.md).

- Los **nombres** y el **largo** de los textos son exactos. El **nombre del tipo** es una traducción del código interno de DBISAM; confírmelo con `scripts/extraer-esquema.ps1` cuando el driver ODBC esté instalado en la VM.
- `MB` es el tamaño del archivo `.dat` (los textos largos viven aparte, en `.blb`).
- Los índices listados son los nombres guardados en el `.idx`; los campos que componen cada índice no se pudieron leer de la cabecera.

## Índice (112 tablas, de mayor a menor)

[Scuentasxcobrar](#scuentasxcobrar) (154.2 MB) · [SOperacionInv](#soperacioninv) (62.9 MB) · [STransCuentas](#stranscuentas) (34 MB) · [SDetalleVenta](#sdetalleventa) (21.4 MB) · [SRetencioncliente](#sretencioncliente) (20.3 MB) · [Stransbanco](#stransbanco) (12.6 MB) · [Sclientes](#sclientes) (9.5 MB) · [Scuentasxpagar](#scuentasxpagar) (7.5 MB) · [a2Auditoria](#a2auditoria) (6.2 MB) · [SRetencionProveedor](#sretencionproveedor) (4.3 MB) · [Sproveedor](#sproveedor) (2.8 MB) · [Sseriales](#sseriales) (2.2 MB) · [SFixed](#sfixed) (1.9 MB) · [Scargosfijos](#scargosfijos) (1.2 MB) · [SFixedORG](#sfixedorg) (1.2 MB) · [Sinventario](#sinventario) (1.2 MB) · [GoodSinventario](#goodsinventario) (1 MB) · [SDetalleCompra](#sdetallecompra) (1 MB) · [SFixedOrigen0001](#sfixedorigen0001) (0.9 MB) · [SConciliacion](#sconciliacion) (0.8 MB) · [SOtrasRetenciones](#sotrasretenciones) (0.7 MB) · [a2InvCostosPrecios](#a2invcostosprecios) (0.6 MB) · [Sdepositos](#sdepositos) (0.6 MB) · [SFixed2](#sfixed2) (0.6 MB) · [a2UbicacionGeo03](#a2ubicaciongeo03) (0.5 MB) · [SinvDep](#sinvdep) (0.5 MB) · [Sprovinvent](#sprovinvent) (0.4 MB) · [a2UbicacionGeo02](#a2ubicaciongeo02) (0.2 MB) · [SClientesDetalle](#sclientesdetalle) (0.2 MB) · [SSistema](#ssistema) (0.2 MB) · [Susuarios](#susuarios) (0.2 MB) · [ORGSDetalleInv](#orgsdetalleinv) (0.1 MB) · [Sbancos](#sbancos) (0.1 MB) · [Scategoria](#scategoria) (0.1 MB) · [SDetalleInv](#sdetalleinv) (0.1 MB) · [SDetalleLote](#sdetallelote) (0.1 MB) · [SFactLote](#sfactlote) (0.1 MB) · [a2ContabDiario](#a2contabdiario) (0 MB) · [a2ContabDiarioMov](#a2contabdiariomov) (0 MB) · [a2EsquemasPunto](#a2esquemaspunto) (0 MB) · [a2EsquemasPuntoDet](#a2esquemaspuntodet) (0 MB) · [a2GirosPendientes](#a2girospendientes) (0 MB) · [a2PtosConfig](#a2ptosconfig) (0 MB) · [a2SistemaCargos](#a2sistemacargos) (0 MB) · [a2SistemaCargosAlicuotas](#a2sistemacargosalicuotas) (0 MB) · [a2TransPendientes](#a2transpendientes) (0 MB) · [a2UbicacionGeo01](#a2ubicaciongeo01) (0 MB) · [SAdmCuentas](#sadmcuentas) (0 MB) · [SAjustesTmp](#sajustestmp) (0 MB) · [SAuto](#sauto) (0 MB) · [Sautorizados](#sautorizados) (0 MB) · [Sbeneficiario](#sbeneficiario) (0 MB) · [SCajaDetalle](#scajadetalle) (0 MB) · [SCajaDetalle1](#scajadetalle1) (0 MB) · [SCajaDetalle2](#scajadetalle2) (0 MB) · [SCajaDetalle3](#scajadetalle3) (0 MB) · [SCajaDetalle4](#scajadetalle4) (0 MB) · [SCajaDetalle5](#scajadetalle5) (0 MB) · [SCajaMaestro](#scajamaestro) (0 MB) · [SCajaMayor](#scajamayor) (0 MB) · [SCajaMayor1](#scajamayor1) (0 MB) · [SCajaMayor2](#scajamayor2) (0 MB) · [SCajaMayor3](#scajamayor3) (0 MB) · [SCajaMayor4](#scajamayor4) (0 MB) · [SCajaMayor5](#scajamayor5) (0 MB) · [Scalendario](#scalendario) (0 MB) · [SCierresCaja](#scierrescaja) (0 MB) · [Sclasificacion](#sclasificacion) (0 MB) · [SclientesEventuales](#sclienteseventuales) (0 MB) · [SCodeBar](#scodebar) (0 MB) · [SComisiones](#scomisiones) (0 MB) · [Scompuesto](#scompuesto) (0 MB) · [Sconceptos](#sconceptos) (0 MB) · [Sconvenios](#sconvenios) (0 MB) · [SDetallePartes](#sdetallepartes) (0 MB) · [SEnsambles](#sensambles) (0 MB) · [SEnsamblesDetalle](#sensamblesdetalle) (0 MB) · [SEnsambleSeriales](#sensambleseriales) (0 MB) · [SEnsamblesOrden](#sensamblesorden) (0 MB) · [SEscalaDctoIVA](#sescaladctoiva) (0 MB) · [SFormasPago](#sformaspago) (0 MB) · [SFormasPagoFlag](#sformaspagoflag) (0 MB) · [SGuiaDespacho](#sguiadespacho) (0 MB) · [SGuiaDespachoDetalle](#sguiadespachodetalle) (0 MB) · [SGuiaDespachoProductos](#sguiadespachoproductos) (0 MB) · [SHistoricoCliente](#shistoricocliente) (0 MB) · [SIGTF](#sigtf) (0 MB) · [SInstitucion](#sinstitucion) (0 MB) · [Sinvlote](#sinvlote) (0 MB) · [SInvOferta](#sinvoferta) (0 MB) · [SMensajeria](#smensajeria) (0 MB) · [SMensajeriaDet](#smensajeriadet) (0 MB) · [SMensajeriaMov](#smensajeriamov) (0 MB) · [Smoneda](#smoneda) (0 MB) · [SOperacionInvCargos](#soperacioninvcargos) (0 MB) · [SOrdenesPago](#sordenespago) (0 MB) · [SOrdenPagoCuentas](#sordenpagocuentas) (0 MB) · [SOrdenPagoDetalle](#sordenpagodetalle) (0 MB) · [SOrdenPagoRetencion](#sordenpagoretencion) (0 MB) · [Spagosfijos](#spagosfijos) (0 MB) · [SPERFILES](#sperfiles) (0 MB) · [SPlanillaCobro](#splanillacobro) (0 MB) · [SPlanillaCobroDetalle](#splanillacobrodetalle) (0 MB) · [SPlantillaVentas](#splantillaventas) (0 MB) · [SPlantillaVentasDetalle](#splantillaventasdetalle) (0 MB) · [Starjetas](#starjetas) (0 MB) · [STipoRetencion](#stiporetencion) (0 MB) · [STipoRetencionDetalle](#stiporetenciondetalle) (0 MB) · [Stransclieprov](#stransclieprov) (0 MB) · [SUsersFlag](#susersflag) (0 MB) · [Svendedores](#svendedores) (0 MB) · [Szonas](#szonas) (0 MB)

## Scuentasxcobrar

154.2 MB · 96 campos · índices: FCC_KEYAUTORIZADOS, FCC_KEYPAGOSFACT, FCC_KEYAUTOINC, FCC_KEYNUMERO2, FCC_KEYAPARTADOS, FCC_KEYFECHA, FCC_KEYVENDEDOR, FCC_KEYREPORTE, FCC_KEYCIERRE, FCC_KEYTIPO

| # | Campo | Tipo |
|---|---|---|
| 1 | FCC_CODIGO | Texto(30) |
| 2 | FCC_FECHAEMISION | Fecha y hora |
| 3 | FCC_CODIGOUNICO | Autoincremento |
| 4 | FCC_CODAUTORIZADO | Texto(10) |
| 5 | FCC_DOCUMENTOAPARTADO | Texto(50) |
| 6 | FCC_NUMERO | Texto(40) |
| 7 | FCC_CODIGOUNICO2 | Entero |
| 8 | FCC_NUMERO2 | Texto(40) |
| 9 | FCC_TIPOTRANSACCION | Entero |
| 10 | FCC_TIPOOPERACION | Texto(10) |
| 11 | FCC_DESCRIPCIONMOV | Memo |
| 12 | FCC_FECHAVENCIMIENTO | Fecha y hora |
| 13 | FCC_FECHAPROXIMA | Fecha y hora |
| 14 | FCC_MONTODOCUMENTO | Número (moneda) |
| 15 | FCC_SALDODOCUMENTO | Número (moneda) |
| 16 | FCC_SALDOMONEDAEXT | Número (moneda) |
| 17 | FCC_ULTABONODCTO | Texto(20) |
| 18 | FCC_ULTABONOMTO | Número (moneda) |
| 19 | FCC_ULTFECHAABONO | Fecha y hora |
| 20 | FCC_IMPUESTOORG | Número (moneda) |
| 21 | FCC_AFECTACOMISIONES | Entero corto |
| 22 | FCC_AFECTAVENTASMES | Entero corto |
| 23 | FCC_AFECTALIBROVENTAS | Entero corto |
| 24 | FCC_MTOCOMISION | Número (moneda) |
| 25 | FCC_COSTOOPERACION | Número (moneda) |
| 26 | FCC_ESPAGO | Entero corto |
| 27 | FCC_ESCHEQUE | Entero corto |
| 28 | FCC_NROVENDEDOR | Texto(30) |
| 29 | FCC_ESRETENCION | Entero corto |
| 30 | FCC_FLAGAUDITORIA | Entero corto |
| 31 | FCC_MONTORETENCION | Número (moneda) |
| 32 | FCC_INCLUIRLIBROIVA | Entero corto |
| 33 | FCC_MONTOIVA | Número (moneda) |
| 34 | FCC_CODERETENCION | Texto(20) |
| 35 | FCC_BASERETENCION | Número (moneda) |
| 36 | FCC_BASEIMPONIBLE | Número (moneda) |
| 37 | FCC_BASEIMPONIBLE2 | Número (moneda) |
| 38 | FCC_MULTIPLERETENCION | Entero corto |
| 39 | FCC_MONTOMONEDAEXT | Número (moneda) |
| 40 | FCC_FACTORCAMBIO | Número |
| 41 | FCC_IMPUESTO1 | Número (moneda) |
| 42 | FCC_IMPUESTO1PORCENT | Entero corto |
| 43 | FCC_MTOIMPUESTO1 | Número (moneda) |
| 44 | FCC_IMPUESTO2 | Número (moneda) |
| 45 | FCC_IMPUESTO2PORCENT | Entero corto |
| 46 | FCC_MTOIMPUESTO2 | Número (moneda) |
| 47 | FCC_ESCHEQUEDEVUELTO | Entero corto |
| 48 | FCC_VIENEDE | Entero |
| 49 | FCC_FORMAPAGO | Blob |
| 50 | FCC_MONTOPAGOADELANTADO | Número (moneda) |
| 51 | FCC_DEPOSITADO | Entero corto |
| 52 | FCC_USUARIO | Entero |
| 53 | FCC_DOCUMENTOORIGEN | Texto(100) |
| 54 | FCC_MONEDA | Entero |
| 55 | FCC_FECHARECEPCION | Fecha |
| 56 | FCC_MARKPERIODO | Entero corto |
| 57 | FCC_PAGOORIGINAL | Número (moneda) |
| 58 | FCC_CONVERTED | Entero corto |
| 59 | FCC_ULTFECHAMORA | Fecha |
| 60 | FCC_ULTFECHADESCUENTO | Fecha |
| 61 | BASE_AUTOINCREMENT | Autoincremento |
| 62 | FCC_HORAEMISION | Hora |
| 63 | FCC_CONTROL | Texto(20) |
| 64 | FCC_MONTOORIGINAL | Número (moneda) |
| 65 | FCC_MONTOORIGINALEXT | Número (moneda) |
| 66 | FCC_MACHINENAME | Texto(250) |
| 67 | FCC_ORDENPAGO | Texto(10) |
| 68 | FCC_SERIE | Texto(30) |
| 69 | FCC_CTOCOSTO | Texto(30) |
| 70 | FCC_DOCUMENTOAFECTADO | Texto(30) |
| 71 | FCC_COMISIONYAPAGADA | Entero corto |
| 72 | FCC_MONTOLIQUIDADO | Número (moneda) |
| 73 | FCC_SINCREDITOFISCAL | Entero corto |
| 74 | FCC_VTANAPAGO | Lógico |
| 75 | FCC_MONEDACAMBIO | Texto(10) |
| 76 | FCC_ORIGENCAMBIO | Lógico |
| 77 | FCC_CODECAMBIO | Texto(10) |
| 78 | FCC_VUELTOORG | Número (moneda) |
| 79 | FCC_FACTORREFERENCIA | Número |
| 80 | FCC_FACTORVUELTO | Número |
| 81 | FCC_FACTORVUELTOTIPO | Lógico |
| 82 | FCC_ADELANTOXCAMBIO | Lógico |
| 83 | FCC_FACTORREFERENCIA2 | Número |
| 84 | FCC_MULTIVUELTO | Blob |
| 85 | FCC_BASEIGTF | Número |
| 86 | FCC_IMPRENTAASIGNACION | Texto(15) |
| 87 | FCC_IMPRENTAHORA | Texto(15) |
| 88 | FCC_STATUSIMPRENTA | Lógico |
| 89 | FCC_IDDOCUMENTOORIGEN | Texto(20) |
| 90 | FCC_IDSERIEDOCORIGEN | Texto(20) |
| 91 | FCC_IDMTODOCORIGEN | Número |
| 92 | FCC_IDFECHADOCORIGEN | Fecha |
| 93 | FCC_IDMOTIVODOCORIGEN | Texto(255) |
| 94 | FCC_REIMPRESIONFISCAL | Texto(10) |
| 95 | FCC_IDCONTROLORIGEN | Texto(25) |
| 96 | FCC_IMPRENTACORRELATIVO | Entero |

## SOperacionInv

62.9 MB · 150 campos · índices: FTI_KEYDOCUMENTO, FTI_KEYFECHA, FTI_KEYPERSONACONTACTO, FTI_KEYDOCUMENTOSHARE, FTI_KEYFECHASHARE, FTI_KEYPERSONACONTACTOSHARE, FTI_KEYLOTE, FTI_KEYORIGEN, FTI_KEYREPORT, FTI_KEYGENERADOR, FTI_KEYRESPONSABLE, FTI_KEYRESPONSABLESHARE, FTI_KEYLIBRO, FTI_KEYRIF

| # | Campo | Tipo |
|---|---|---|
| 1 | FTI_AUTOINCREMENT | Autoincremento |
| 2 | FTI_DOCUMENTO | Texto(15) |
| 3 | FTI_TIPO | Entero |
| 4 | FTI_STATUS | Entero |
| 5 | FTI_VISIBLE | Entero corto |
| 6 | FTI_FECHAEMISION | Fecha y hora |
| 7 | FTI_DEPOSITOSOURCE | Entero |
| 8 | FTI_DEPOSITODESTINO | Entero |
| 9 | FTI_TOTALITEMS | Entero |
| 10 | FTI_TOTALITEMSINICIAL | Entero |
| 11 | FTI_MONEDA | Entero |
| 12 | FTI_FACTORCAMBIO | Número |
| 13 | FTI_TOTALCOSTO | Número (moneda) |
| 14 | FTI_TOTALCOSTOREAL | Número (moneda) |
| 15 | FTI_CLASIFICACION | Entero |
| 16 | FTI_DESCRIPCLASIFY | Texto(80) |
| 17 | FTI_USER | Entero |
| 18 | FTI_AUTORIZADOPOR | Texto(100) |
| 19 | FTI_PROPOSITO | Texto(50) |
| 20 | FTI_RESPONSABLE | Texto(100) |
| 21 | FTI_DETALLE | Memo |
| 22 | FTI_TIENELOTES | Entero corto |
| 23 | FTI_UPDATEITEMS | Entero corto |
| 24 | FTI_TOTALBRUTO | Número (moneda) |
| 25 | FTI_DESCUENTO1PORCENT | Número (moneda) |
| 26 | FTI_DESCUENTO1MONTO | Número (moneda) |
| 27 | FTI_DESCUENTO1ORIGEN | Lógico |
| 28 | FTI_DESCUENTO2PORCENT | Número (moneda) |
| 29 | FTI_DESCUENTO2MONTO | Número (moneda) |
| 30 | FTI_DESCUENTO2ORIGEN | Lógico |
| 31 | FTI_DESCUENTOPARCIAL | Número (moneda) |
| 32 | FTI_FLETEPORCENT | Número (moneda) |
| 33 | FTI_FLETEMONEDA | Número (moneda) |
| 34 | FTI_FLETEORIGEN | Lógico |
| 35 | FTI_BASEIMPONIBLE | Número (moneda) |
| 36 | FTI_BASEIMPONIBLE2 | Número (moneda) |
| 37 | FTI_IMPUESTO1PORCENT | Número (moneda) |
| 38 | FTI_IMPUESTO1MONTO | Número (moneda) |
| 39 | FTI_IMPUESTO2PORCENT | Número (moneda) |
| 40 | FTI_IMPUESTO2MONTO | Número (moneda) |
| 41 | FTI_DESCUENTOCUADRE | Número (moneda) |
| 42 | FTI_TOTALNETO | Número (moneda) |
| 43 | FTI_FECHAVENCIDO | Fecha |
| 44 | FTI_DIASVENCIMIENTO | Entero |
| 45 | FTI_RIFCLIENTE | Texto(50) |
| 46 | FTI_NITCLIENTE | Texto(50) |
| 47 | FTI_PERSONACONTACTO | Texto(50) |
| 48 | FTI_TELEFONOCONTACTO | Texto(100) |
| 49 | FTI_DIRECCIONDESPACHO | Memo |
| 50 | FTI_DETALLECOMENTARIO | Memo |
| 51 | FTI_ORDENCOMPRA | Texto(50) |
| 52 | FTI_PLANILLAIMPORTACION | Blob |
| 53 | FTI_EXISTEPLANILLAIMPORTACION | Entero corto |
| 54 | FTI_PORCENTFLETESINASIGNAR | Número (moneda) |
| 55 | FTI_SALDOOPERACION | Número (moneda) |
| 56 | FTI_MONEDAPAGO | Entero |
| 57 | FTI_FORMADEPAGO | Blob |
| 58 | FTI_TOTALPRECIO | Número (moneda) |
| 59 | FTI_VUELTO | Número (moneda) |
| 60 | FTI_AUTORIZADOS | Entero |
| 61 | FTI_EXCENTO | Entero corto |
| 62 | FTI_COSTODEVENTA | Número (moneda) |
| 63 | FTI_TIPOOPERACIONORIGEN | Entero |
| 64 | FTI_DOCUMENTOORIGEN | Texto(30) |
| 65 | FTI_FROMCOMPUESTOS | Entero corto |
| 66 | FTI_VENDEDORASIGNADO | Texto(50) |
| 67 | FTI_ZONAVENTA | Texto(25) |
| 68 | FTI_PENDINGFORPRINT | Entero corto |
| 69 | FTI_COBRADORASIGNADO | Texto(50) |
| 70 | FTI_COMISIONCOBROS | Número (moneda) |
| 71 | FTI_COMISIONCOBROSBLOQUEADA | Entero corto |
| 72 | FTI_FACTURASLOTERANDOM | Texto(20) |
| 73 | FTI_MULTIPLEVENDEDOR | Entero corto |
| 74 | FTI_MULTIPLEDEPOSITO | Entero corto |
| 75 | FTI_TIMESAVED | Entero |
| 76 | FTI_TIPOPRECIO | Entero |
| 77 | BASE_AUTOINCREMENT | Autoincremento |
| 78 | FTI_SERIE | Texto(20) |
| 79 | FTI_NAMEFORMATO | Texto(50) |
| 80 | FTI_MACHINENAME | Texto(50) |
| 81 | FTI_COMISIONVENTA | Número (moneda) |
| 82 | FTI_MONTOPAGADO | Número (moneda) |
| 83 | FTI_MONTOPERIODO | Número (moneda) |
| 84 | FTI_PORCENTPERIODO | Número (moneda) |
| 85 | FTI_HORA | Hora |
| 86 | FTI_GUIADESPACHO | Texto(10) |
| 87 | FTI_NORECIBOCAJA | Texto(10) |
| 88 | FTI_CTOCOSTO | Texto(30) |
| 89 | FTI_COSTOACTUALNACIONAL | Número (moneda) |
| 90 | FTI_COSTOACTUALEX | Número (moneda) |
| 91 | FTI_PREFIXINVENTARIO | Texto(10) |
| 92 | FTI_NUMEROCONTROL | Texto(10) |
| 93 | FTI_COSTOAJUSTADO | Número (moneda) |
| 94 | FTI_FACTORREFERENCIA | Número |
| 95 | FTI_FINICIAL | Número (moneda) |
| 96 | FTI_FINTERESES | Número (moneda) |
| 97 | FTI_FINTERESESP | Número (moneda) |
| 98 | FTI_FMANEJO | Número (moneda) |
| 99 | FTI_FMANEJOP | Número (moneda) |
| 100 | FTI_FEXTRAORDINARIA | Número (moneda) |
| 101 | FTI_FCTDEXTRAORDINARIA | Entero |
| 102 | FTI_FINTEXTRAORDINARIA | Número (moneda) |
| 103 | FTI_FMTOCUOTA | Número (moneda) |
| 104 | FTI_FCTDCUOTA | Entero |
| 105 | FTI_FCOBRANZA | Número (moneda) |
| 106 | FTI_TOTALFINANCIADO | Número (moneda) |
| 107 | FTI_DETALLEGIROS | Blob |
| 108 | FTI_SALDOFINANCIAR | Número (moneda) |
| 109 | FTI_PRIMERACUOTA | Fecha |
| 110 | FTI_CAPITALCUOTAEXTRA | Número (moneda) |
| 111 | FTI_CREDICARD | Memo |
| 112 | FTI_MAQUINAFISCAL | Texto(50) |
| 113 | FTI_TOTALPAGINAS | Entero |
| 114 | FTI_SUCURSALORIGEN | Lógico |
| 115 | FTI_FECHALIBRO | Fecha y hora |
| 116 | FTI_IVAINTERESES | Número (moneda) |
| 117 | FTI_REIMPRESAFISCAL | Entero corto |
| 118 | FTI_DCTOFISCALORIGEN | Texto(50) |
| 119 | FTI_FECHAFACTURA | Fecha |
| 120 | FTI_DCTOIVA | Número |
| 121 | FTI_FACTORREFERENCIA2 | Número |
| 122 | FTI_MONEDACAMBIO | Texto(10) |
| 123 | FTI_TIPOFACTORCAMBIO | Lógico |
| 124 | FTI_ORIGENCAMBIO | Lógico |
| 125 | FTI_FACTORVUELTO | Número |
| 126 | FTI_CODECAMBIO | Texto(10) |
| 127 | FTI_VUELTOORG | Número (moneda) |
| 128 | FTI_VTANAPAGO | Lógico |
| 129 | FTI_MULTIVUELTO | Blob |
| 130 | FTI_EXTRAFIELD01 | Texto(40) |
| 131 | FTI_EXTRAFIELD02 | Texto(40) |
| 132 | FTI_EXTRAFIELD03 | Texto(40) |
| 133 | FTI_EXTRAFIELD04 | Texto(40) |
| 134 | FTI_EXTRAFIELD05 | Texto(250) |
| 135 | FTI_BASEIGTF | Número |
| 136 | FTI_IMPRENTAASIGNACION | Texto(15) |
| 137 | FTI_IMPRENTAHORA | Texto(15) |
| 138 | FTI_STATUSIMPRENTA | Lógico |
| 139 | FTI_IMPRENTADOCORIGEN | Texto(15) |
| 140 | FTI_IMPRENTAMOTIVO | Texto(255) |
| 141 | FTI_IMPRENTAFECHAORIGEN | Fecha |
| 142 | FTI_IMPRENTASERIEORIGEN | Texto(15) |
| 143 | FTI_IMPRENTAMTOORIGEN | Número |
| 144 | FTI_EXTRAFIELD06 | Texto(250) |
| 145 | FTI_MTOOTROSCARGOS | Número |
| 146 | FTI_IMPRENTACORRELATIVO | Entero |
| 147 | FTI_IMPRENTACONTROLORIGEN | Texto(25) |
| 148 | FTI_CAMPOS | Memo |
| 149 | FTI_PRIMERAFECHA | Fecha |
| 150 | FTI_ORIGENFISCAL | Lógico |

## STransCuentas

34 MB · 30 campos · índices: FE_KEYFECHA, FE_KEYDIFERIDO, FE_KEYDELETE, FE_KEYLOAD, FE_KEYREPORT

| # | Campo | Tipo |
|---|---|---|
| 1 | FE_CODE | Autoincremento |
| 2 | FE_CODECUENTA | Texto(30) |
| 3 | FE_BANCOORIGEN | Texto(30) |
| 4 | FE_TIPOOPERACION | Lógico |
| 5 | FE_TIPOTRANSACCION | Lógico |
| 6 | FE_VISIBLE | Entero corto |
| 7 | FE_OPERACIONAUTOINC | Entero |
| 8 | FE_VENTAAUTOINCREMENT | Entero |
| 9 | FE_POSARRAYVENTA | Entero |
| 10 | FE_DOCUMENTO | Texto(20) |
| 11 | FE_MONTO | Número (moneda) |
| 12 | FE_MONTOIMPUESTO | Número (moneda) |
| 13 | FE_MONTOCOMISION | Número (moneda) |
| 14 | FE_FECHA | Fecha |
| 15 | FE_FECHAMOVIMIENTO | Fecha |
| 16 | FE_STATUS | Lógico |
| 17 | FE_DIFERIDO | Entero corto |
| 18 | FE_CODECLIENTE | Texto(30) |
| 19 | FE_NOLINEA | Entero |
| 20 | BASE_AUTOINCREMENT | Autoincremento |
| 21 | FE_AUXILIAR | Texto(30) |
| 22 | FE_CTOCOSTO | Texto(30) |
| 23 | FE_MTOBASE | Número (moneda) |
| 24 | FE_DESCRIPCIONCOMPROBANTE | Memo |
| 25 | FE_ESNOTA | Entero corto |
| 26 | FE_ESDEBITOBANCARIO | Entero corto |
| 27 | FE_MTOEFECTIVO | Número (moneda) |
| 28 | FE_ORIGEN | Lógico |
| 29 | FE_DETALLEMOV | Texto(200) |
| 30 | FE_CODEPAGO | Texto(10) |

## SDetalleVenta

21.4 MB · 87 campos · índices: FDI_KEYLOAD, FDI_KEYINFO, FDI_KEYDELETE, FDI_KEYPLANILLA, FDI_KEYFECHA, FDI_KEYREPMOV, FDI_KEYCOMPUESTO, FDI_KEYVENDEDOR, FDI_KEYLOADFECHA

| # | Campo | Tipo |
|---|---|---|
| 1 | FDI_TIPOOPERACION | Entero |
| 2 | FDI_CODIGO | Texto(40) |
| 3 | FDI_LINEA | Entero |
| 4 | FDI_DOCUMENTO | Texto(20) |
| 5 | FDI_AUTOINCREMENT | Autoincremento |
| 6 | FDI_CLIENTEPROVEEDOR | Texto(40) |
| 7 | FDI_DOCUMENTOORIGEN | Texto(20) |
| 8 | FDI_LINEAORIGEN | Entero |
| 9 | FDI_CLASIFICACION | Entero |
| 10 | FDI_STATUS | Entero |
| 11 | FDI_VISIBLE | Entero corto |
| 12 | FDI_COSTO | Número (moneda) |
| 13 | FDI_CANTIDAD | Número |
| 14 | FDI_CANTIDADPENDIENTE | Número |
| 15 | FDI_LOTE | Texto(100) |
| 16 | FDI_LOTERANDOM | Entero |
| 17 | FDI_NEWLOTE | Entero corto |
| 18 | FDI_DEPOSITOSOURCE | Entero |
| 19 | FDI_DEPOSITOTARGET | Entero |
| 20 | FDI_OPERACION_AUTOINCREMENT | Entero |
| 21 | FDI_DECIMALES | Entero corto |
| 22 | FDI_DECIMALESPEN | Entero corto |
| 23 | FDI_SERIALNUMBER | Entero |
| 24 | FDI_USASERIALES | Entero corto |
| 25 | FDI_USADEPOSITOS | Entero corto |
| 26 | FDI_COSTOOPERACION | Número (moneda) |
| 27 | FDI_MEMODETALLE | Memo |
| 28 | FDI_MONEDA | Entero |
| 29 | FDI_FACTORCAMBIO | Número |
| 30 | FDI_DETALLECOSTOSIMPORTACION | Blob |
| 31 | FDI_DETALLEPLANILLAIMPORTACION | Blob |
| 32 | FDI_EXISTEDETALLEIMPORTACION | Entero corto |
| 33 | FDI_EXISTEDETALLEDECOSTOS | Entero corto |
| 34 | FDI_ALICUOTAFLETEOTROS | Número (moneda) |
| 35 | FDI_IMPUESTO1 | Número (moneda) |
| 36 | FDI_PORCENTIMPUESTO1 | Entero corto |
| 37 | FDI_MONTOIMPUESTO1 | Número (moneda) |
| 38 | FDI_IMPUESTO2 | Número (moneda) |
| 39 | FDI_PORCENTIMPUESTO2 | Entero corto |
| 40 | FDI_MONTOIMPUESTO2 | Número (moneda) |
| 41 | FDI_ORIGENPRICE | Entero |
| 42 | FDI_PORCENTDESCPARCIAL | Número (moneda) |
| 43 | FDI_DESCUENTOPARCIAL | Número (moneda) |
| 44 | FDI_PRECIOSINDESCUENTO | Número (moneda) |
| 45 | FDI_PRECIOCONDESCUENTO | Número (moneda) |
| 46 | FDI_PRECIODEVENTA | Número (moneda) |
| 47 | FDI_ROUNDDESCTPARCIAL | Entero |
| 48 | FDI_COMISIONFIJA | Número (moneda) |
| 49 | FDI_COMISIONFIJAP | Entero corto |
| 50 | FDI_UNDDESCARGA | Número (moneda) |
| 51 | FDI_UNDCAPACIDAD | Número (moneda) |
| 52 | FDI_UNDDETALLADA | Entero corto |
| 53 | FDI_INDEXPRICES | Entero |
| 54 | FDI_PARTESUSANSERIALES | Entero corto |
| 55 | FDI_COSTODEVENTAS | Número (moneda) |
| 56 | FDI_DESCRIPCIONOFERTA | Texto(100) |
| 57 | FDI_VENDEDORASIGNADO | Texto(50) |
| 58 | FDI_MONTOCOMISION | Número (moneda) |
| 59 | FDI_PRECIOBASECOMISION | Número (moneda) |
| 60 | FDI_COMISIONBLOQUEADA | Entero corto |
| 61 | FDI_COMISIONYAPAGADA | Entero corto |
| 62 | FDI_DOCUMENTOLIBERACION | Texto(20) |
| 63 | FDI_TIPODECOMISION | Entero |
| 64 | FDI_PRICEFORCOMISION | Entero |
| 65 | FDI_FECHAOPERACION | Fecha |
| 66 | FDI_USER | Entero |
| 67 | FDI_PORCENTDESCUENTO1 | Número (moneda) |
| 68 | FDI_PORCENTDESCUENTO2 | Número (moneda) |
| 69 | FDI_COSTOSUPDATE | Entero corto |
| 70 | BASE_AUTOINCREMENT | Autoincremento |
| 71 | FDI_TOTALPESO | Número (moneda) |
| 72 | FDI_CTOCOSTO | Entero |
| 73 | FDI_AUTORIZADO | Texto(10) |
| 74 | FDI_MARKPERIODO | Entero corto |
| 75 | FDI_CTOCOSTOSTR | Texto(30) |
| 76 | FDI_COSTOACTUALNACIONAL | Número (moneda) |
| 77 | FDI_COSTOACTUALEXT | Número (moneda) |
| 78 | FDI_PREFIXINVENTARIO | Texto(10) |
| 79 | FDI_COSTOAJUSTADO | Número (moneda) |
| 80 | FDI_FECHALIBRO | Fecha |
| 81 | FDI_MONTOLIQUIDADO | Número (moneda) |
| 82 | FDI_TIPODOCUMENTOORIGEN | Lógico |
| 83 | FDI_STATUSDOCUMENTOORIGEN | Lógico |
| 84 | FDI_DCTOIVA | Número |
| 85 | FDI_MONTOIMPUESTO1DCTO | Número (moneda) |
| 86 | FDI_PRECIODEVENTADCTO | Número (moneda) |
| 87 | FDI_CTDDEVUELTA | Número |

## SRetencioncliente

20.3 MB · 79 campos · índices: FCC_KEYAUTORIZADOS, FCC_KEYPAGOSFACT, FCC_KEYAUTOINC, FCC_KEYNUMERO2, FCC_KEYAPARTADOS, FCC_KEYFECHA, FCC_KEYVENDEDOR, FCC_KEYREPORTE, FCC_KEYREPORTEIVA

| # | Campo | Tipo |
|---|---|---|
| 1 | FCC_CODIGO | Texto(30) |
| 2 | FCC_FECHAEMISION | Fecha y hora |
| 3 | FCC_CODIGOUNICO | Autoincremento |
| 4 | FCC_CODAUTORIZADO | Texto(10) |
| 5 | FCC_DOCUMENTOAPARTADO | Texto(50) |
| 6 | FCC_NUMERO | Texto(40) |
| 7 | FCC_CODIGOUNICO2 | Entero |
| 8 | FCC_NUMERO2 | Texto(40) |
| 9 | FCC_TIPOTRANSACCION | Entero |
| 10 | FCC_TIPOOPERACION | Texto(10) |
| 11 | FCC_DESCRIPCIONMOV | Memo |
| 12 | FCC_FECHAVENCIMIENTO | Fecha y hora |
| 13 | FCC_FECHAPROXIMA | Fecha y hora |
| 14 | FCC_MONTODOCUMENTO | Número (moneda) |
| 15 | FCC_SALDODOCUMENTO | Número (moneda) |
| 16 | FCC_SALDOMONEDAEXT | Número (moneda) |
| 17 | FCC_ULTABONODCTO | Texto(20) |
| 18 | FCC_ULTABONOMTO | Número (moneda) |
| 19 | FCC_ULTFECHAABONO | Fecha y hora |
| 20 | FCC_IMPUESTOORG | Número (moneda) |
| 21 | FCC_AFECTACOMISIONES | Entero corto |
| 22 | FCC_AFECTAVENTASMES | Entero corto |
| 23 | FCC_AFECTALIBROVENTAS | Entero corto |
| 24 | FCC_MTOCOMISION | Número (moneda) |
| 25 | FCC_COSTOOPERACION | Número (moneda) |
| 26 | FCC_ESPAGO | Entero corto |
| 27 | FCC_ESCHEQUE | Entero corto |
| 28 | FCC_NROVENDEDOR | Texto(30) |
| 29 | FCC_ESRETENCION | Entero corto |
| 30 | FCC_FLAGAUDITORIA | Entero corto |
| 31 | FCC_MONTORETENCION | Número (moneda) |
| 32 | FCC_INCLUIRLIBROIVA | Entero corto |
| 33 | FCC_MONTOIVA | Número (moneda) |
| 34 | FCC_CODERETENCION | Texto(20) |
| 35 | FCC_BASERETENCION | Número (moneda) |
| 36 | FCC_BASEIMPONIBLE | Número (moneda) |
| 37 | FCC_BASEIMPONIBLE2 | Número (moneda) |
| 38 | FCC_MULTIPLERETENCION | Entero corto |
| 39 | FCC_MONTOMONEDAEXT | Número (moneda) |
| 40 | FCC_FACTORCAMBIO | Número |
| 41 | FCC_IMPUESTO1 | Número (moneda) |
| 42 | FCC_IMPUESTO1PORCENT | Entero corto |
| 43 | FCC_MTOIMPUESTO1 | Número (moneda) |
| 44 | FCC_IMPUESTO2 | Número (moneda) |
| 45 | FCC_IMPUESTO2PORCENT | Entero corto |
| 46 | FCC_MTOIMPUESTO2 | Número (moneda) |
| 47 | FCC_ESCHEQUEDEVUELTO | Entero corto |
| 48 | FCC_VIENEDE | Entero |
| 49 | FCC_FORMAPAGO | Blob |
| 50 | FCC_MONTOPAGOADELANTADO | Número (moneda) |
| 51 | FCC_DEPOSITADO | Entero corto |
| 52 | FCC_USUARIO | Entero |
| 53 | FCC_DOCUMENTOORIGEN | Texto(100) |
| 54 | FCC_MONEDA | Entero |
| 55 | FCC_FECHARECEPCION | Fecha |
| 56 | FCC_MARKPERIODO | Entero corto |
| 57 | FCC_PAGOORIGINAL | Número (moneda) |
| 58 | FCC_CONVERTED | Entero corto |
| 59 | FCC_ULTFECHAMORA | Fecha |
| 60 | FCC_ULTFECHADESCUENTO | Fecha |
| 61 | BASE_AUTOINCREMENT | Autoincremento |
| 62 | FCC_CONTROL | Texto(20) |
| 63 | FCC_DESCRIPCION | Texto(100) |
| 64 | FCC_NIT | Texto(30) |
| 65 | FCC_RIF | Texto(30) |
| 66 | FCC_TELEFONO | Texto(50) |
| 67 | FCC_DIRECCION | Memo |
| 68 | FCC_NUMERORETENCION | Texto(15) |
| 69 | FCC_HORAEMISION | Hora |
| 70 | FCC_SERIE | Texto(30) |
| 71 | FCC_CTOCOSTO | Texto(30) |
| 72 | FCC_SUSTRAENDO | Número (moneda) |
| 73 | FCC_REFERENCIA | Texto(20) |
| 74 | FCC_DOCUMENTOAFECTADO | Texto(30) |
| 75 | FCC_FECHAPAGO | Fecha |
| 76 | FCC_ENTERADO | Entero corto |
| 77 | FCC_VTANAPAGO | Lógico |
| 78 | FCC_FACTORREFERENCIA | Número |
| 79 | FCC_FACTORREFERENCIA2 | Número |

## Stransbanco

12.6 MB · 34 campos · índices: FTB_KEYLIBERACION, FTB_KEYFECHA, FTB_KEYMONTO, FTB_KEYDOCUMENTO, FTB_KEYCONCEPTO, FTB_KEYBENEFICIARIO, FTB_KEYORDEN, FTB_KEYTIPO, FTB_KEYCONCILIA, FTB_KEYREPORT, FTB_KEYLOTE

| # | Campo | Tipo |
|---|---|---|
| 1 | FTB_BANCO | Texto(30) |
| 2 | FTB_TIPO | Lógico |
| 3 | FTB_FECHA | Fecha y hora |
| 4 | FTB_STATUS | Texto(2) |
| 5 | FTB_FECHALIBERACION | Fecha y hora |
| 6 | FTB_STATUSLIBERACION | Entero corto |
| 7 | FTB_DOCUMENTO | Texto(20) |
| 8 | FTB_MONTO | Número (moneda) |
| 9 | FTB_FACTORORIGINAL | Número |
| 10 | FTB_IMPUESTO | Número (moneda) |
| 11 | FTB_BENEFICIARIO | Texto(80) |
| 12 | FTB_CODEBENEFICIARIO | Texto(25) |
| 13 | FTB_ORIGENBENEFICIARIO | Lógico |
| 14 | FTB_CONCEPTO | Texto(100) |
| 15 | FTB_CODECONCEPTO | Texto(25) |
| 16 | FTB_MEMODETALLE | Memo |
| 17 | FTB_NROCOMPROBANTE | Texto(20) |
| 18 | FTB_ESDEBITOBANCARIO | Entero corto |
| 19 | FTB_ESCHEQUEDEVUELTO | Entero corto |
| 20 | FTB_FECHACONCILIACION | Fecha |
| 21 | FTB_NUMEROCONCILIACION | Entero |
| 22 | FTB_SALDOANTERIOR | Número (moneda) |
| 23 | FTB_AUTOINCREMENTORIGEN | Entero |
| 24 | BASE_AUTOINCREMENT | Autoincremento |
| 25 | FTB_MONEDAORIGINAL | Texto(30) |
| 26 | FTB_CONTABILIZADO | Entero corto |
| 27 | FTB_USER | Texto(10) |
| 28 | FTB_HORAOPERACION | Hora |
| 29 | FTB_SUCURSALORIGEN | Lógico |
| 30 | FTB_CLASIFICACION | Entero |
| 31 | FTB_CTOCOSTO | Texto(30) |
| 32 | FTB_TIPOENDOSO | Entero corto |
| 33 | FTB_FACTORREFERENCIA01 | Número |
| 34 | FTB_FACTORREFERENCIA02 | Número |

## Sclientes

9.5 MB · 83 campos · índices: FC_KEYDESCRIPCION, FC_KEYVENDEDORDESC, FC_KEYMONEDA, FC_KEYCOBRADOR, FC_KEYTIPOCLT, FC_KEYINCREMENTAL

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_CODIGO | Texto(30) |
| 2 | FC_DESCRIPCION | Texto(100) |
| 3 | FC_STATUS | Entero corto |
| 4 | FC_CLASIFICACION | Texto(25) |
| 5 | FC_DESCRIPCIONDETALLADA | Memo |
| 6 | FC_NIT | Texto(20) |
| 7 | FC_RIF | Texto(20) |
| 8 | FC_TIPO | Lógico |
| 9 | FC_CONTACTO | Texto(20) |
| 10 | FC_DIRECCION1 | Memo |
| 11 | FC_DIRECCION2 | Memo |
| 12 | FC_DIRECCION3 | Memo |
| 13 | FC_TELEFONO | Texto(40) |
| 14 | FC_TELEFAX | Texto(40) |
| 15 | FC_EMAIL | Texto(40) |
| 16 | FC_WEBSITE | Texto(40) |
| 17 | FC_FORMAENVIO | Texto(30) |
| 18 | FC_ZONA | Texto(30) |
| 19 | FC_VENDEDOR | Texto(30) |
| 20 | FC_COBRADOR | Texto(30) |
| 21 | FC_LIMITECREDITO | Decimal (BCD) |
| 22 | FC_DIASCREDITO | Entero |
| 23 | FC_MORA | Entero corto |
| 24 | FC_FECHAINICIO | Fecha |
| 25 | FC_MAXIMODESCUENTO | Decimal (BCD) |
| 26 | FC_SALDO | Decimal (BCD) |
| 27 | FC_PAGOSADELANTADOS | Decimal (BCD) |
| 28 | FC_SALDOMONEDA2 | Decimal (BCD) |
| 29 | FC_PAGOSADELMONEDA2 | Decimal (BCD) |
| 30 | FC_TOTALVENTA | Decimal (BCD) |
| 31 | FC_MAXIMOCREDITO | Decimal (BCD) |
| 32 | FC_PROMEDIOPAGOSDIAS | Entero |
| 33 | FC_TOTALIVARETENIDO | Decimal (BCD) |
| 34 | FC_DESCTOPRONTOPAGO | Entero corto |
| 35 | FC_FLAGCONTABILIDAD | Entero corto |
| 36 | FC_FLAGULTIMASOPERACIONES | Entero corto |
| 37 | FC_IMAGEN | Gráfico |
| 38 | FC_FOTO | Gráfico |
| 39 | FC_MONEDA | Texto(40) |
| 40 | FC_EXENTO | Entero corto |
| 41 | FC_FRECUENCIA | Entero |
| 42 | FC_DIACORTE | Entero |
| 43 | FC_PRECIODEFECTO | Entero |
| 44 | FC_DESCUENTOPRONTOPAGO | Blob |
| 45 | FC_RECORDCONTADO | Entero corto |
| 46 | FC_FECHANACIMIENTO | Fecha |
| 47 | BASE_AUTOINCREMENT | Autoincremento |
| 48 | FC_RETENCION | Número |
| 49 | FC_FORMATOFACTURA | Texto(250) |
| 50 | FC_FORMATOAPARTADO | Texto(250) |
| 51 | FC_FORMATOLOTE | Texto(250) |
| 52 | FC_FORMATODEVOLUCION | Texto(250) |
| 53 | FC_FORMATOPRESUPUESTO | Texto(250) |
| 54 | FC_FORMATONOTAENTREGA | Texto(250) |
| 55 | FC_FORMATOPEDIDO | Texto(250) |
| 56 | FC_MONEDACARGOSFIJO | Texto(10) |
| 57 | FC_MONEDACONVENIO | Texto(10) |
| 58 | FC_ESPECIAL | Entero corto |
| 59 | FC_HISTORICO | Entero corto |
| 60 | FC_EMISION | Fecha |
| 61 | FC_TOLERANCIA | Entero |
| 62 | FC_CTOCOSTO | Texto(30) |
| 63 | FC_MSGTEXTO1 | Texto(20) |
| 64 | FC_MSGTEXTO2 | Texto(20) |
| 65 | FC_MSGTEXTO3 | Texto(20) |
| 66 | FC_MSGTEXTO4 | Texto(20) |
| 67 | FC_MSGTEXTO5 | Texto(20) |
| 68 | ZZCAMPO_001 | Texto(60) |
| 69 | ZZCAMPO_002 | Memo |
| 70 | ZZCAMPO_003 | Texto(60) |
| 71 | FC_CODERETENCION | Texto(10) |
| 72 | FC_UPCLOUD | Texto(100) |
| 73 | BSUSER | Texto(100) |
| 74 | BSPASS | Texto(100) |
| 75 | BSST | Entero corto |
| 76 | EMAIL2 | Texto(40) |
| 77 | EMAIL3 | Texto(40) |
| 78 | EMAIL4 | Texto(40) |
| 79 | EMAIL5 | Texto(40) |
| 80 | TELEFONO2 | Texto(40) |
| 81 | TELEFONO3 | Texto(40) |
| 82 | FC_ISOPAIS | Texto(10) |
| 83 | FC_THKATIPOVENTA | Texto(100) |

## Scuentasxpagar

7.5 MB · 82 campos · índices: FCP_KEYAUTORIZADOS, FCP_KEYPAGOSFACT, FCP_KEYAUTOINC, FCP_KEYNUMERO2, FCP_KEYFECHA, FCP_KEYREPORTE, FCP_KEYCIERRE, FCP_KEYTIPO, FCP_KEYORDENPAGO, FCP_KEYLIBRO

| # | Campo | Tipo |
|---|---|---|
| 1 | FCP_CODIGO | Texto(30) |
| 2 | FCP_FECHAEMISION | Fecha y hora |
| 3 | FCP_CODIGOUNICO | Autoincremento |
| 4 | FCP_CODIGOUNICO2 | Entero |
| 5 | FCP_NUMERO | Texto(40) |
| 6 | FCP_NUMERO2 | Texto(40) |
| 7 | FCP_TIPOTRANSACCION | Entero |
| 8 | FCP_TIPOOPERACION | Texto(10) |
| 9 | FCP_DOCUMENTOORIGEN | Texto(100) |
| 10 | FCP_DESCRIPCIONMOV | Memo |
| 11 | FCP_FECHAVENCIMIENTO | Fecha y hora |
| 12 | FCP_FECHAPROXIMA | Fecha y hora |
| 13 | FCP_MONTODOCUMENTO | Número (moneda) |
| 14 | FCP_SALDODOCUMENTO | Número (moneda) |
| 15 | FCP_SALDOMONEDAEXT | Número (moneda) |
| 16 | FCP_ULTABONODCTO | Texto(50) |
| 17 | FCP_ULTFECHAABONO | Fecha y hora |
| 18 | FCP_ULTABONOMTO | Número (moneda) |
| 19 | FCP_AFECTACOMPRASMES | Entero corto |
| 20 | FCP_AFECTALIBROCOMPRAS | Entero corto |
| 21 | FCP_MTOCOMISION | Número (moneda) |
| 22 | FCP_COSTOOPERACION | Número (moneda) |
| 23 | FCP_ESPAGO | Entero corto |
| 24 | FCP_ESCHEQUE | Entero corto |
| 25 | FCP_NROVENDEDOR | Texto(30) |
| 26 | FCP_ESRETENCION | Entero corto |
| 27 | FCP_USUARIO | Entero |
| 28 | FCP_MONTORETENCION | Número (moneda) |
| 29 | FCP_CODERETENCION | Texto(20) |
| 30 | FCP_BASERETENCION | Número (moneda) |
| 31 | FCP_BASEIMPONIBLE | Número (moneda) |
| 32 | FCP_BASEIMPONIBLE2 | Número (moneda) |
| 33 | FCP_MULTIPLERETENCION | Entero corto |
| 34 | FCP_MONTOMONEDAEXT | Número (moneda) |
| 35 | FCP_FACTORCAMBIO | Número |
| 36 | FCP_IMPUESTO1 | Número (moneda) |
| 37 | FCP_MTOIMPUESTO1 | Número (moneda) |
| 38 | FCP_IMPUESTO1PORCENT | Entero corto |
| 39 | FCP_IMPUESTO2 | Número (moneda) |
| 40 | FCP_MTOIMPUESTO2 | Número (moneda) |
| 41 | FCP_IMPUESTO2PORCENT | Entero corto |
| 42 | FCP_ESCHEQUEDEVUELTO | Entero corto |
| 43 | FCP_VIENEDE | Entero |
| 44 | FCP_FORMAPAGO | Blob |
| 45 | FCP_MONEDA | Entero |
| 46 | FCP_FECHARECEPCION | Fecha |
| 47 | FCP_MARKPERIODO | Entero corto |
| 48 | FCP_PAGOORIGINAL | Número (moneda) |
| 49 | FCP_CONVERTED | Entero corto |
| 50 | BASE_AUTOINCREMENT | Autoincremento |
| 51 | FCP_HORAEMISION | Hora |
| 52 | FCP_CONTROL | Texto(20) |
| 53 | FCP_MONTOORIGINAL | Número (moneda) |
| 54 | FCP_MONTOORIGINALEXT | Número (moneda) |
| 55 | FCP_MACHINENAME | Texto(250) |
| 56 | FCP_ORDENPAGO | Texto(10) |
| 57 | FCP_CTOCOSTO | Texto(30) |
| 58 | FCP_FECHALIBRO | Fecha y hora |
| 59 | FCP_DOCUMENTOAFECTADO | Texto(30) |
| 60 | FCP_SINCREDITOFISCAL | Entero corto |
| 61 | FCP_VTANAPAGO | Lógico |
| 62 | FCP_MONEDACAMBIO | Texto(10) |
| 63 | FCP_ORIGENCAMBIO | Lógico |
| 64 | FCP_CODECAMBIO | Texto(10) |
| 65 | FCP_VUELTOORG | Número (moneda) |
| 66 | FCP_FACTORREFERENCIA | Número |
| 67 | FCP_FACTORVUELTO | Número |
| 68 | FCP_FACTORVUELTOTIPO | Texto(10) |
| 69 | FCP_ADELANTOXCAMBIO | Lógico |
| 70 | FCP_FACTORREFERENCIA2 | Número |
| 71 | FCP_MULTIVUELTO | Blob |
| 72 | FCP_BASEIGTF | Número |
| 73 | FCP_IMPRENTAASIGNACION | Texto(15) |
| 74 | FCP_IMPRENTAHORA | Texto(15) |
| 75 | FCP_STATUSIMPRENTA | Lógico |
| 76 | FCP_IDDOCUMENTOORIGEN | Texto(20) |
| 77 | FCP_IDSERIEDOCORIGEN | Texto(20) |
| 78 | FCP_IDMTODOCORIGEN | Número |
| 79 | FCP_IDFECHADOCORIGEN | Fecha |
| 80 | FCP_IDMOTIVODOCORIGEN | Texto(255) |
| 81 | FCP_IDCONTROLORIGEN | Texto(25) |
| 82 | FCP_IMPRENTACORRELATIVO | Entero |

## a2Auditoria

6.2 MB · 13 campos · índices: FAU_KEYUSER

| # | Campo | Tipo |
|---|---|---|
| 1 | FAU_CODIGO | Autoincremento |
| 2 | FAU_USER | Entero |
| 3 | FAU_ORIGEN | Entero |
| 4 | FAU_REFERENCIA | Texto(50) |
| 5 | FAU_STATUS | Entero |
| 6 | FAU_FECHA | Fecha |
| 7 | FAU_HORA | Hora |
| 8 | FAU_DETALLE01 | Texto(250) |
| 9 | FAU_DETALLE02 | Texto(250) |
| 10 | FAU_DETALLE03 | Texto(250) |
| 11 | FAU_MONTO01 | Número |
| 12 | FAU_MONTO02 | Número |
| 13 | FAU_MONTO03 | Número |

## SRetencionProveedor

4.3 MB · 68 campos · índices: FCP_KEYAUTORIZADOS, FCP_KEYPAGOSFACT, FCP_KEYAUTOINC, FCP_KEYNUMERO2, FCP_KEYFECHA, FCP_KEYREPORTE, FCP_KEYLIBRO, FCP_KEYNUMERO

| # | Campo | Tipo |
|---|---|---|
| 1 | FCP_CODIGO | Texto(30) |
| 2 | FCP_FECHAEMISION | Fecha y hora |
| 3 | FCP_CODIGOUNICO | Autoincremento |
| 4 | FCP_CODIGOUNICO2 | Entero |
| 5 | FCP_NUMERO | Texto(40) |
| 6 | FCP_NUMERO2 | Texto(40) |
| 7 | FCP_TIPOTRANSACCION | Entero |
| 8 | FCP_TIPOOPERACION | Texto(10) |
| 9 | FCP_DOCUMENTOORIGEN | Texto(100) |
| 10 | FCP_DESCRIPCIONMOV | Memo |
| 11 | FCP_FECHAVENCIMIENTO | Fecha y hora |
| 12 | FCP_FECHAPROXIMA | Fecha y hora |
| 13 | FCP_MONTODOCUMENTO | Número (moneda) |
| 14 | FCP_SALDODOCUMENTO | Número (moneda) |
| 15 | FCP_SALDOMONEDAEXT | Número (moneda) |
| 16 | FCP_ULTABONODCTO | Texto(50) |
| 17 | FCP_ULTFECHAABONO | Fecha y hora |
| 18 | FCP_ULTABONOMTO | Número (moneda) |
| 19 | FCP_AFECTACOMPRASMES | Entero corto |
| 20 | FCP_AFECTALIBROCOMPRAS | Entero corto |
| 21 | FCP_MTOCOMISION | Número (moneda) |
| 22 | FCP_COSTOOPERACION | Número (moneda) |
| 23 | FCP_ESPAGO | Entero corto |
| 24 | FCP_ESCHEQUE | Entero corto |
| 25 | FCP_NROVENDEDOR | Texto(30) |
| 26 | FCP_ESRETENCION | Entero corto |
| 27 | FCP_USUARIO | Entero |
| 28 | FCP_MONTORETENCION | Número (moneda) |
| 29 | FCP_CODERETENCION | Texto(20) |
| 30 | FCP_BASERETENCION | Número (moneda) |
| 31 | FCP_BASEIMPONIBLE | Número (moneda) |
| 32 | FCP_BASEIMPONIBLE2 | Número (moneda) |
| 33 | FCP_MULTIPLERETENCION | Entero corto |
| 34 | FCP_MONTOMONEDAEXT | Número (moneda) |
| 35 | FCP_FACTORCAMBIO | Número |
| 36 | FCP_IMPUESTO1 | Número (moneda) |
| 37 | FCP_MTOIMPUESTO1 | Número (moneda) |
| 38 | FCP_IMPUESTO1PORCENT | Entero corto |
| 39 | FCP_IMPUESTO2 | Número (moneda) |
| 40 | FCP_MTOIMPUESTO2 | Número (moneda) |
| 41 | FCP_IMPUESTO2PORCENT | Entero corto |
| 42 | FCP_ESCHEQUEDEVUELTO | Entero corto |
| 43 | FCP_VIENEDE | Entero |
| 44 | FCP_FORMAPAGO | Blob |
| 45 | FCP_MONEDA | Entero |
| 46 | FCP_FECHARECEPCION | Fecha |
| 47 | FCP_MARKPERIODO | Entero corto |
| 48 | FCP_PAGOORIGINAL | Número (moneda) |
| 49 | FCP_CONVERTED | Entero corto |
| 50 | BASE_AUTOINCREMENT | Autoincremento |
| 51 | FCP_CONTROL | Texto(20) |
| 52 | FCP_DESCRIPCION | Texto(100) |
| 53 | FCP_RIF | Texto(30) |
| 54 | FCP_NIT | Texto(30) |
| 55 | FCP_TELEFONO | Texto(50) |
| 56 | FCP_DIRECCION | Memo |
| 57 | FCP_NUMERORETENCION | Texto(15) |
| 58 | FCP_HORAEMISION | Hora |
| 59 | FCP_FECHALIBRO | Fecha y hora |
| 60 | FCP_CTOCOSTO | Texto(30) |
| 61 | FCP_SUSTRAENDO | Número (moneda) |
| 62 | FCP_REFERENCIA | Texto(20) |
| 63 | FCP_DOCUMENTOAFECTADO | Texto(30) |
| 64 | FCP_FECHAPAGO | Fecha |
| 65 | FCP_ENTERADO | Entero corto |
| 66 | FCP_VTANAPAGO | Lógico |
| 67 | FCP_FACTORREFERENCIA | Número |
| 68 | FCP_FACTORREFERENCIA2 | Número |

## Sproveedor

2.8 MB · 53 campos · índices: FP_KEYDESCRIPCION, FP_KEYMONEDA, FP_KEYINCREMENTAL

| # | Campo | Tipo |
|---|---|---|
| 1 | FP_CODIGO | Texto(30) |
| 2 | FP_DESCRIPCION | Texto(50) |
| 3 | FP_CLASIFICACION | Texto(25) |
| 4 | FP_MONEDA | Texto(30) |
| 5 | FP_STATUS | Entero corto |
| 6 | FP_DESCRIPCIONDETALLADA | Memo |
| 7 | FP_DIRECCION1 | Memo |
| 8 | FP_DIRECCION2 | Memo |
| 9 | FP_DIRECCION3 | Memo |
| 10 | FP_TELEFONO | Texto(40) |
| 11 | FP_TELEFAX | Texto(40) |
| 12 | FP_EMAIL | Texto(40) |
| 13 | FP_CONTACTO | Texto(40) |
| 14 | FP_WEBSITE | Texto(40) |
| 15 | FP_FORMAENVIO | Texto(40) |
| 16 | FP_NIT | Texto(40) |
| 17 | FP_RIF | Texto(40) |
| 18 | FP_LOGO | Gráfico |
| 19 | FP_IMAGE | Gráfico |
| 20 | FP_LIMITECREDITO | Decimal (BCD) |
| 21 | FP_DIASCREDITO | Entero |
| 22 | FP_FECHAINICIO | Fecha y hora |
| 23 | FP_TIPOCARGO | Entero |
| 24 | FP_FECHACARGO | Fecha y hora |
| 25 | FP_ULTIMOCARGO | Fecha y hora |
| 26 | FP_SALDO | Decimal (BCD) |
| 27 | FP_PAGOSADELANTADOS | Decimal (BCD) |
| 28 | FP_SALDOMONEDA2 | Decimal (BCD) |
| 29 | FP_PAGOSADELMONEDA2 | Decimal (BCD) |
| 30 | FP_TOTALCOMPRAS | Decimal (BCD) |
| 31 | FP_MAXIMOCREDITO | Decimal (BCD) |
| 32 | FP_PROMEDIOPAGODIAS | Entero |
| 33 | FP_DESCTOPRONTOPAGO | Entero corto |
| 34 | FP_TOTALIVAPAGADO | Decimal (BCD) |
| 35 | FP_PORCRETENCION | Decimal (BCD) |
| 36 | FP_DESCUENTOPRONTOPAGO | Blob |
| 37 | FP_FECHANACIMIENTO | Fecha |
| 38 | BASE_AUTOINCREMENT | Autoincremento |
| 39 | FP_FORMATOORDEN | Texto(250) |
| 40 | FP_FORMATOCOMPRA | Texto(250) |
| 41 | FP_FORMATODEVOLUCION | Texto(250) |
| 42 | FP_FORMATONOTAENTREGA | Texto(250) |
| 43 | FP_ESPECIAL | Entero corto |
| 44 | FC_CTOCOSTO | Texto(30) |
| 45 | FP_RETENCIONIVA | Número (moneda) |
| 46 | FP_CTOCOSTO | Texto(30) |
| 47 | FP_MSGTEXTO1 | Texto(20) |
| 48 | FP_MSGTEXTO2 | Texto(20) |
| 49 | FP_MSGTEXTO3 | Texto(20) |
| 50 | FP_MSGTEXTO4 | Texto(20) |
| 51 | FP_MSGTEXTO5 | Texto(20) |
| 52 | FP_TIPORETENCION | Texto(10) |
| 53 | FP_CODERETENCION | Texto(10) |

## Sseriales

2.2 MB · 24 campos · índices: FS_KEYOPERACION, FS_KEYLOAD, FS_KEYSERIAL

| # | Campo | Tipo |
|---|---|---|
| 1 | FS_TIPO | Lógico |
| 2 | FS_CODIGOP | Texto(30) |
| 3 | FS_SERIAL | Texto(50) |
| 4 | FS_AUTOINCREMENT | Autoincremento |
| 5 | FS_DEPOSITO | Texto(30) |
| 6 | FS_LOTE | Texto(30) |
| 7 | FS_DOCUMENTO | Texto(15) |
| 8 | FS_PUESTO | Texto(30) |
| 9 | FS_VISIBLE | Entero corto |
| 10 | FS_TIPOOPERACION | Entero |
| 11 | FS_STATUS | Entero |
| 12 | FS_RANDOMITEM | Entero |
| 13 | FS_OPERACIONAUTOINCREMENT | Entero |
| 14 | FS_CODIGOPARTE | Texto(30) |
| 15 | FS_PROVEEDOR | Texto(50) |
| 16 | FS_DOCUMENTOCOMPRA | Texto(25) |
| 17 | FS_FECHACOMPRA | Fecha |
| 18 | FS_GARANTIA | Entero |
| 19 | FS_FECHAVENTA | Fecha |
| 20 | FS_DOCUMENTOVENTA | Texto(25) |
| 21 | FS_CLIENTE | Texto(50) |
| 22 | BASE_AUTOINCREMENT | Autoincremento |
| 23 | FS_COSTOCOMPRA | Número (moneda) |
| 24 | FS_PRECIOVENTA | Número (moneda) |

## SFixed

1.9 MB · 31 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FX_TIPO | Texto(10) |
| 2 | FX_CODIGO | Texto(50) |
| 3 | FX_VISIBLE | Entero corto |
| 4 | FX_ESTADISTICA | Blob |
| 5 | FX_COSTOS | Blob |
| 6 | FX_EXISTENCIAPEDIDO | Número (moneda) |
| 7 | FX_EXISTENCIAORDENCOMPRA | Número (moneda) |
| 8 | FX_EXISTENCIAAPARTADA | Número (moneda) |
| 9 | FX_EXISTENCIA | Número (moneda) |
| 10 | FX_EXISTENCIAINICIAL | Número (moneda) |
| 11 | FX_EXISTENCIAINICIALDETALLADA | Número (moneda) |
| 12 | FX_COSTOINICIALINV | Número (moneda) |
| 13 | FX_EXISTENCIADETALLADA | Número (moneda) |
| 14 | FX_COSTODETALLADO | Número (moneda) |
| 15 | FX_HASOPERATIONS | Entero corto |
| 16 | FX_LASTOPERATION | Blob |
| 17 | FX_SALDO | Número (moneda) |
| 18 | FX_SALDOMONEDAEXT | Número (moneda) |
| 19 | FX_SALDOADELANTO | Número (moneda) |
| 20 | FX_SALDOADELANTOEXT | Número (moneda) |
| 21 | FX_ULTIMOCORTE | Fecha |
| 22 | FX_EXISTENCIAMAXIMA | Número (moneda) |
| 23 | FX_EXISTENCIAMINIMA | Número (moneda) |
| 24 | FX_DIASENTREGA | Número |
| 25 | FX_COMPRASANO | Número |
| 26 | FX_COSTOAJUSTADO | Número (moneda) |
| 27 | FX_COSTOAJUSTADOINICIAL | Número (moneda) |
| 28 | FX_EXISTINICIALAJUSTE | Número (moneda) |
| 29 | BASE_AUTOINCREMENT | Autoincremento |
| 30 | FX_ULTIMAVENTA | Fecha |
| 31 | FX_ULTIMACOMPRA | Fecha |

## Scargosfijos

1.2 MB · 16 campos · índices: FCF_KEYPRODUCTO, FCF_KEYDESCRIPCION, FCF_KEYLOAD

| # | Campo | Tipo |
|---|---|---|
| 1 | FCF_TIPO | Lógico |
| 2 | FCF_CLIENTE | Texto(30) |
| 3 | FCF_CODIGOPRODUCTO | Texto(30) |
| 4 | FCF_STATUS | Entero corto |
| 5 | FCF_CANTIDAD | Decimal (BCD) |
| 6 | FCF_DESCRIPCION | Texto(40) |
| 7 | FCF_CUOTAS | Entero |
| 8 | FCF_PRECIO | Entero |
| 9 | FCF_VISIBLE | Entero corto |
| 10 | FCF_CUOTASAPLICADAS | Entero |
| 11 | FCF_EDITPRECIO | Entero corto |
| 12 | FCF_LINEA | Entero |
| 13 | BASE_AUTOINCREMENT | Autoincremento |
| 14 | FCF_AUTORIZADO | Texto(30) |
| 15 | FCF_DESCUENTO | Número |
| 16 | FCF_PRECIOFIJO | Número |

## SFixedORG

1.2 MB · 29 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FX_TIPO | Texto(10) |
| 2 | FX_CODIGO | Texto(50) |
| 3 | FX_VISIBLE | Entero corto |
| 4 | FX_ESTADISTICA | Blob |
| 5 | FX_COSTOS | Blob |
| 6 | FX_EXISTENCIAPEDIDO | Número (moneda) |
| 7 | FX_EXISTENCIAORDENCOMPRA | Número (moneda) |
| 8 | FX_EXISTENCIAAPARTADA | Número (moneda) |
| 9 | FX_EXISTENCIA | Número (moneda) |
| 10 | FX_EXISTENCIAINICIAL | Número (moneda) |
| 11 | FX_EXISTENCIAINICIALDETALLADA | Número (moneda) |
| 12 | FX_COSTOINICIALINV | Número (moneda) |
| 13 | FX_EXISTENCIADETALLADA | Número (moneda) |
| 14 | FX_COSTODETALLADO | Número (moneda) |
| 15 | FX_HASOPERATION | Entero corto |
| 16 | FX_LASTOPERATION | Blob |
| 17 | FX_SALDO | Número (moneda) |
| 18 | FX_SALDOMONEDAEXT | Número (moneda) |
| 19 | FX_SALDOADELANTO | Número (moneda) |
| 20 | FX_SALDOADELANTOEXT | Número (moneda) |
| 21 | FX_ULTIMOCORTE | Fecha |
| 22 | FX_EXISTENCIAMAXIMA | Número (moneda) |
| 23 | FX_EXISTENCIAMINIMA | Número (moneda) |
| 24 | FX_DIASENTREGA | Número |
| 25 | FX_COMPRASANO | Número |
| 26 | FX_COSTOAJUSTADO | Número (moneda) |
| 27 | FX_COSTOAJUSTADOINICIAL | Número (moneda) |
| 28 | FX_EXISTINICIALAJUSTE | Número (moneda) |
| 29 | BASE_AUTOINCREMENT | Autoincremento |

## Sinventario

1.2 MB · 76 campos · índices: FI_KEYDESCRIPCION, FI_KEYREFERENCIA, FI_KEYCAT_CODIGO, FI_KEYCAT_DESCRIPCION, FI_KEYCAT_REFERENCIA, FI_KEYMONEDA, FI_KEYINCREMENTAL

| # | Campo | Tipo |
|---|---|---|
| 1 | FI_CODIGO | Texto(30) |
| 2 | FI_DESCRIPCION | Texto(100) |
| 3 | FI_CATEGORIA | Texto(30) |
| 4 | FI_DESCRIPCIONDETALLADA | Memo |
| 5 | FI_VENDEDOR | Texto(30) |
| 6 | FI_STATUS | Entero corto |
| 7 | FI_UNIDAD | Texto(30) |
| 8 | FI_TIPOCODIGOBARRA | Lógico |
| 9 | FI_IMAGEN | Gráfico |
| 10 | FI_SUSTITUTO1 | Texto(30) |
| 11 | FI_SUSTITUTO2 | Texto(30) |
| 12 | FI_SUSTITUTO3 | Texto(30) |
| 13 | FI_REFERENCIA | Texto(30) |
| 14 | FI_MARCA | Texto(30) |
| 15 | FI_MONEDA | Texto(30) |
| 16 | FI_FACTORCONVERSION | Número (moneda) |
| 17 | FI_UNDEXISTENCIA2 | Texto(30) |
| 18 | FI_PUESTO | Texto(30) |
| 19 | FI_SUJETOACOMISION | Entero corto |
| 20 | FI_MONTOCOMISION | Número (moneda) |
| 21 | FI_CUENTASCONTABLES | Lógico |
| 22 | FI_PESOPRODUCTO | Número (moneda) |
| 23 | FI_DIASDEREPOSICION | Lógico |
| 24 | FI_PRESENTACION | Lógico |
| 25 | FI_GARANTIA | Entero |
| 26 | FI_SUSTITUTO4 | Texto(30) |
| 27 | FI_SUSTITUTO5 | Texto(30) |
| 28 | FI_MONTOCOMISIONP | Entero corto |
| 29 | FI_DEPOSITOS | Entero corto |
| 30 | FI_OFERTAS | Entero corto |
| 31 | FI_VENCIMIENTOS | Entero corto |
| 32 | FI_CLASIFICACION | Entero |
| 33 | FI_MANEJOINVENTARIO | Entero |
| 34 | FI_SERIALES | Entero corto |
| 35 | FI_CREACION | Fecha |
| 36 | FI_INVENTARIOINICIALUNIDADES | Número (moneda) |
| 37 | FI_INVENTARIOINICIALCOSTO | Número (moneda) |
| 38 | FI_CAPACIDAD | Número (moneda) |
| 39 | FI_EXISTDECIMAL | Entero corto |
| 40 | FI_COMPUESTOSERIALES | Entero corto |
| 41 | FI_VENDEDORFIJO | Texto(30) |
| 42 | FI_VENDEDORFIJOACTIVO | Entero corto |
| 43 | FI_MODELO | Texto(50) |
| 44 | FI_SUBCATEGORIA | Texto(50) |
| 45 | FI_PESOAFECTACOSTO | Entero corto |
| 46 | FI_IMPRESORA | Texto(50) |
| 47 | BASE_AUTOINCREMENT | Autoincremento |
| 48 | FI_ZEXTRA1 | Número (moneda) |
| 49 | FI_ZEXTRA2 | Número (moneda) |
| 50 | FI_ZEXTRA3 | Número (moneda) |
| 51 | FI_ZEXTRA4 | Número (moneda) |
| 52 | FI_ZEXTRA5 | Número (moneda) |
| 53 | FI_ZEXTRA6 | Número (moneda) |
| 54 | FI_ZEXTRA1VENTA | Entero corto |
| 55 | FI_ZEXTRA2VENTA | Entero corto |
| 56 | FI_ZEXTRA3VENTA | Entero corto |
| 57 | FI_ZEXTRA4VENTA | Entero corto |
| 58 | FI_ZEXTRA5VENTA | Entero corto |
| 59 | FI_ZEXTRA6VENTA | Entero corto |
| 60 | FI_ZEXTRA1VENTAMOD | Entero corto |
| 61 | FI_ZEXTRA2VENTAMOD | Entero corto |
| 62 | FI_ZEXTRA3VENTAMOD | Entero corto |
| 63 | FI_ZEXTRA4VENTAMOD | Entero corto |
| 64 | FI_ZEXTRA5VENTAMOD | Entero corto |
| 65 | FI_ZEXTRA6VENTAMOD | Entero corto |
| 66 | FI_INTERNET | Entero corto |
| 67 | FI_BALANZA | Entero corto |
| 68 | FI_CODIGOBARRA | Entero corto |
| 69 | FI_PRECIOLISTA | Entero corto |
| 70 | ZZCAMPO_001 | Texto(60) |
| 71 | FI_APROVECHAPORC | Número (moneda) |
| 72 | CONATEL | Entero corto |
| 73 | ZZCAMPO_002 | Entero corto |
| 74 | FI_ARANCEL | Texto(30) |
| 75 | FI_POSENTREGA | Entero corto |
| 76 | FI_CARGOSEXTRAS | Texto(250) |

## GoodSinventario

1 MB · 75 campos · índices: FI_KEYDESCRIPCION, FI_KEYREFERENCIA, FI_KEYCAT_CODIGO, FI_KEYCAT_DESCRIPCION, FI_KEYCAT_REFERENCIA, FI_KEYMONEDA, FI_KEYINCREMENTAL

| # | Campo | Tipo |
|---|---|---|
| 1 | FI_CODIGO | Texto(30) |
| 2 | FI_DESCRIPCION | Texto(100) |
| 3 | FI_CATEGORIA | Texto(30) |
| 4 | FI_DESCRIPCIONDETALLADA | Memo |
| 5 | FI_VENDEDOR | Texto(30) |
| 6 | FI_STATUS | Entero corto |
| 7 | FI_UNIDAD | Texto(30) |
| 8 | FI_TIPOCODIGOBARRA | Lógico |
| 9 | FI_IMAGEN | Gráfico |
| 10 | FI_SUSTITUTO1 | Texto(30) |
| 11 | FI_SUSTITUTO2 | Texto(30) |
| 12 | FI_SUSTITUTO3 | Texto(30) |
| 13 | FI_REFERENCIA | Texto(30) |
| 14 | FI_MARCA | Texto(30) |
| 15 | FI_MONEDA | Texto(30) |
| 16 | FI_FACTORCONVERSION | Número (moneda) |
| 17 | FI_UNDEXISTENCIA2 | Texto(30) |
| 18 | FI_PUESTO | Texto(30) |
| 19 | FI_SUJETOACOMISION | Entero corto |
| 20 | FI_MONTOCOMISION | Número (moneda) |
| 21 | FI_CUENTASCONTABLES | Lógico |
| 22 | FI_PESOPRODUCTO | Número (moneda) |
| 23 | FI_DIASDEREPOSICION | Lógico |
| 24 | FI_PRESENTACION | Lógico |
| 25 | FI_GARANTIA | Entero |
| 26 | FI_SUSTITUTO4 | Texto(30) |
| 27 | FI_SUSTITUTO5 | Texto(30) |
| 28 | FI_MONTOCOMISIONP | Entero corto |
| 29 | FI_DEPOSITOS | Entero corto |
| 30 | FI_OFERTAS | Entero corto |
| 31 | FI_VENCIMIENTOS | Entero corto |
| 32 | FI_CLASIFICACION | Entero |
| 33 | FI_MANEJOINVENTARIO | Entero |
| 34 | FI_SERIALES | Entero corto |
| 35 | FI_CREACION | Fecha |
| 36 | FI_INVENTARIOINICIALUNIDADES | Número (moneda) |
| 37 | FI_INVENTARIOINICIALCOSTO | Número (moneda) |
| 38 | FI_CAPACIDAD | Número (moneda) |
| 39 | FI_EXISTDECIMAL | Entero corto |
| 40 | FI_COMPUESTOSERIALES | Entero corto |
| 41 | FI_VENDEDORFIJO | Texto(30) |
| 42 | FI_VENDEDORFIJOACTIVO | Entero corto |
| 43 | FI_MODELO | Texto(50) |
| 44 | FI_SUBCATEGORIA | Texto(50) |
| 45 | FI_PESOAFECTACOSTO | Entero corto |
| 46 | FI_IMPRESORA | Texto(50) |
| 47 | BASE_AUTOINCREMENT | Autoincremento |
| 48 | FI_ZEXTRA1 | Número (moneda) |
| 49 | FI_ZEXTRA2 | Número (moneda) |
| 50 | FI_ZEXTRA3 | Número (moneda) |
| 51 | FI_ZEXTRA4 | Número (moneda) |
| 52 | FI_ZEXTRA5 | Número (moneda) |
| 53 | FI_ZEXTRA6 | Número (moneda) |
| 54 | FI_ZEXTRA1VENTA | Entero corto |
| 55 | FI_ZEXTRA2VENTA | Entero corto |
| 56 | FI_ZEXTRA3VENTA | Entero corto |
| 57 | FI_ZEXTRA4VENTA | Entero corto |
| 58 | FI_ZEXTRA5VENTA | Entero corto |
| 59 | FI_ZEXTRA6VENTA | Entero corto |
| 60 | FI_ZEXTRA1VENTAMOD | Entero corto |
| 61 | FI_ZEXTRA2VENTAMOD | Entero corto |
| 62 | FI_ZEXTRA3VENTAMOD | Entero corto |
| 63 | FI_ZEXTRA4VENTAMOD | Entero corto |
| 64 | FI_ZEXTRA5VENTAMOD | Entero corto |
| 65 | FI_ZEXTRA6VENTAMOD | Entero corto |
| 66 | FI_INTERNET | Entero corto |
| 67 | FI_BALANZA | Entero corto |
| 68 | FI_CODIGOBARRA | Entero corto |
| 69 | FI_PRECIOLISTA | Entero corto |
| 70 | ZZCAMPO_001 | Texto(60) |
| 71 | FI_APROVECHAPORC | Número (moneda) |
| 72 | CONATEL | Entero corto |
| 73 | ZZCAMPO_002 | Entero corto |
| 74 | FI_ARANCEL | Texto(30) |
| 75 | FI_POSENTREGA | Entero corto |

## SDetalleCompra

1 MB · 83 campos · índices: FDI_KEYLOAD, FDI_KEYINFO, FDI_KEYDELETE, FDI_KEYPLANILLA, FDI_KEYFECHA, FDI_KEYREPMOV, FDI_KEYCOMPUESTO, FDI_KEYVENDEDOR, FDI_KEYLOADFECHA

| # | Campo | Tipo |
|---|---|---|
| 1 | FDI_TIPOOPERACION | Entero |
| 2 | FDI_CODIGO | Texto(40) |
| 3 | FDI_LINEA | Entero |
| 4 | FDI_DOCUMENTO | Texto(20) |
| 5 | FDI_AUTOINCREMENT | Autoincremento |
| 6 | FDI_CLIENTEPROVEEDOR | Texto(40) |
| 7 | FDI_DOCUMENTOORIGEN | Texto(20) |
| 8 | FDI_LINEAORIGEN | Entero |
| 9 | FDI_CLASIFICACION | Entero |
| 10 | FDI_STATUS | Entero |
| 11 | FDI_VISIBLE | Entero corto |
| 12 | FDI_COSTO | Número (moneda) |
| 13 | FDI_CANTIDAD | Número |
| 14 | FDI_CANTIDADPENDIENTE | Número |
| 15 | FDI_LOTE | Texto(100) |
| 16 | FDI_LOTERANDOM | Entero |
| 17 | FDI_NEWLOTE | Entero corto |
| 18 | FDI_DEPOSITOSOURCE | Entero |
| 19 | FDI_DEPOSITOTARGET | Entero |
| 20 | FDI_OPERACION_AUTOINCREMENT | Entero |
| 21 | FDI_DECIMALES | Entero corto |
| 22 | FDI_DECIMALESPEN | Entero corto |
| 23 | FDI_SERIALNUMBER | Entero |
| 24 | FDI_USASERIALES | Entero corto |
| 25 | FDI_USADEPOSITOS | Entero corto |
| 26 | FDI_COSTOOPERACION | Número (moneda) |
| 27 | FDI_MEMODETALLE | Memo |
| 28 | FDI_MONEDA | Entero |
| 29 | FDI_FACTORCAMBIO | Número |
| 30 | FDI_DETALLECOSTOSIMPORTACION | Blob |
| 31 | FDI_DETALLEPLANILLAIMPORTACION | Blob |
| 32 | FDI_EXISTEDETALLEIMPORTACION | Entero corto |
| 33 | FDI_EXISTEDETALLEDECOSTOS | Entero corto |
| 34 | FDI_ALICUOTAFLETEOTROS | Número (moneda) |
| 35 | FDI_IMPUESTO1 | Número (moneda) |
| 36 | FDI_PORCENTIMPUESTO1 | Entero corto |
| 37 | FDI_MONTOIMPUESTO1 | Número (moneda) |
| 38 | FDI_IMPUESTO2 | Número (moneda) |
| 39 | FDI_PORCENTIMPUESTO2 | Entero corto |
| 40 | FDI_MONTOIMPUESTO2 | Número (moneda) |
| 41 | FDI_ORIGENPRICE | Entero |
| 42 | FDI_PORCENTDESCPARCIAL | Número (moneda) |
| 43 | FDI_DESCUENTOPARCIAL | Número (moneda) |
| 44 | FDI_PRECIOSINDESCUENTO | Número (moneda) |
| 45 | FDI_PRECIOCONDESCUENTO | Número (moneda) |
| 46 | FDI_PRECIODEVENTA | Número (moneda) |
| 47 | FDI_ROUNDDESCTPARCIAL | Entero |
| 48 | FDI_COMISIONFIJA | Número (moneda) |
| 49 | FDI_COMISIONFIJAP | Entero corto |
| 50 | FDI_UNDDESCARGA | Número (moneda) |
| 51 | FDI_UNDCAPACIDAD | Número (moneda) |
| 52 | FDI_UNDDETALLADA | Entero corto |
| 53 | FDI_INDEXPRICES | Entero |
| 54 | FDI_PARTESUSANSERIALES | Entero corto |
| 55 | FDI_COSTODEVENTAS | Número (moneda) |
| 56 | FDI_DESCRIPCIONOFERTA | Texto(100) |
| 57 | FDI_VENDEDORASIGNADO | Texto(50) |
| 58 | FDI_MONTOCOMISION | Número (moneda) |
| 59 | FDI_PRECIOBASECOMISION | Número (moneda) |
| 60 | FDI_COMISIONBLOQUEADA | Entero corto |
| 61 | FDI_COMISIONYAPAGADA | Entero corto |
| 62 | FDI_DOCUMENTOLIBERACION | Texto(20) |
| 63 | FDI_TIPODECOMISION | Entero |
| 64 | FDI_PRICEFORCOMISION | Entero |
| 65 | FDI_FECHAOPERACION | Fecha |
| 66 | FDI_USER | Entero |
| 67 | FDI_PORCENTDESCUENTO1 | Número (moneda) |
| 68 | FDI_PORCENTDESCUENTO2 | Número (moneda) |
| 69 | FDI_COSTOSUPDATE | Entero corto |
| 70 | BASE_AUTOINCREMENT | Autoincremento |
| 71 | FDI_TOTALPESO | Número (moneda) |
| 72 | FDI_CTOCOSTO | Entero |
| 73 | FDI_AUTORIZADO | Texto(10) |
| 74 | FDI_MARKPERIODO | Entero corto |
| 75 | FDI_CTOCOSTOSTR | Texto(30) |
| 76 | FDI_COSTOACTUALNACIONAL | Número (moneda) |
| 77 | FDI_COSTOACTUALEXT | Número (moneda) |
| 78 | FDI_PREFIXINVENTARIO | Texto(10) |
| 79 | FDI_COSTOAJUSTADO | Número (moneda) |
| 80 | FDI_FECHALIBRO | Fecha |
| 81 | FDI_TIPODOCUMENTOORIGEN | Lógico |
| 82 | FDI_STATUSDOCUMENTOORIGEN | Lógico |
| 83 | FDI_CTDDEVUELTA | Número |

## SFixedOrigen0001

0.9 MB · 29 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FX_TIPO | Texto(10) |
| 2 | FX_CODIGO | Texto(50) |
| 3 | FX_VISIBLE | Entero corto |
| 4 | FX_ESTADISTICA | Blob |
| 5 | FX_COSTOS | Blob |
| 6 | FX_EXISTENCIAPEDIDO | Número (moneda) |
| 7 | FX_EXISTENCIAORDENCOMPRA | Número (moneda) |
| 8 | FX_EXISTENCIAAPARTADA | Número (moneda) |
| 9 | FX_EXISTENCIA | Número (moneda) |
| 10 | FX_EXISTENCIAINICIAL | Número (moneda) |
| 11 | FX_EXISTENCIAINICIALDETALLADA | Número (moneda) |
| 12 | FX_COSTOINICIALINV | Número (moneda) |
| 13 | FX_EXISTENCIADETALLADA | Número (moneda) |
| 14 | FX_COSTODETALLADO | Número (moneda) |
| 15 | FX_HASOPERATION | Entero corto |
| 16 | FX_LASTOPERATION | Blob |
| 17 | FX_SALDO | Número (moneda) |
| 18 | FX_SALDOMONEDAEXT | Número (moneda) |
| 19 | FX_SALDOADELANTO | Número (moneda) |
| 20 | FX_SALDOADELANTOEXT | Número (moneda) |
| 21 | FX_ULTIMOCORTE | Fecha |
| 22 | FX_EXISTENCIAMAXIMA | Número (moneda) |
| 23 | FX_EXISTENCIAMINIMA | Número (moneda) |
| 24 | FX_DIASENTREGA | Número |
| 25 | FX_COMPRASANO | Número |
| 26 | BASE_AUTOINCREMENT | Autoincremento |
| 27 | FX_COSTOAJUSTADO | Número (moneda) |
| 28 | FX_COSTOAJUSTADOINICIAL | Número (moneda) |
| 29 | FX_EXISTINICIALAJUSTE | Número (moneda) |

## SConciliacion

0.8 MB · 21 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FAC_BANCO | Texto(30) |
| 2 | FAC_AUTO | Autoincremento |
| 3 | FAC_FECHA | Fecha |
| 4 | FAC_DESCRIPCION | Texto(100) |
| 5 | FAC_SALDOANTERIOR | Número (moneda) |
| 6 | FAC_SALDOFINAL | Número (moneda) |
| 7 | FAC_CHEQUESEMITIDOS | Entero |
| 8 | FAC_CHEQUESEMITIDOSMONTO | Número (moneda) |
| 9 | FAC_NDEBITO | Entero |
| 10 | FAC_NDEBITOMONTO | Número (moneda) |
| 11 | FAC_NCREDITO | Entero |
| 12 | FAC_NCREDITOMONTO | Número (moneda) |
| 13 | FAC_DEPOSITOS | Entero |
| 14 | FAC_DEPOSITOSMONTO | Número (moneda) |
| 15 | FAC_DEBITOSTRANSITO | Número (moneda) |
| 16 | FAC_CREDITOSTRANSITO | Número (moneda) |
| 17 | FAC_USER | Texto(30) |
| 18 | FAC_ESTACION | Texto(100) |
| 19 | FAC_HORA | Hora |
| 20 | FAC_DIRDATOS | Texto(250) |
| 21 | FAC_NOOPERACION | Entero |

## SOtrasRetenciones

0.7 MB · 11 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FOR_RIF | Texto(25) |
| 2 | FOR_NAME | Texto(100) |
| 3 | FOR_NORETENCION | Texto(25) |
| 4 | FOR_NOFACTURA | Texto(25) |
| 5 | FOR_NOCONTROL | Texto(25) |
| 6 | FOR_FECHARETENCION | Fecha |
| 7 | FOR_REFERENCIA | Texto(10) |
| 8 | FOR_BASERETENCION | Número (moneda) |
| 9 | FOR_PORCRETENCION | Número (moneda) |
| 10 | FOR_MONTORETENCION | Número (moneda) |
| 11 | FOR_CLASIFICACION | Entero |

## a2InvCostosPrecios

0.6 MB · 77 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FIC_CODEITEM | Texto(50) |
| 2 | FIC_PERCIBIDO | Entero corto |
| 3 | FIC_IMP01ACTIVO | Entero corto |
| 4 | FIC_IMP01PORCENT | Entero corto |
| 5 | FIC_IMP01EXENTO | Entero corto |
| 6 | FIC_IMP01MONTO | Número |
| 7 | FIC_IMP02ACTIVO | Entero corto |
| 8 | FIC_IMP02PORCENT | Entero corto |
| 9 | FIC_IMP02EXENTO | Entero corto |
| 10 | FIC_IMP02MONTO | Número |
| 11 | FIC_COSTOANTBOLIVARES | Número |
| 12 | FIC_COSTOACTBOLIVARES | Número |
| 13 | FIC_COSTOPROMEDIO | Número |
| 14 | FIC_COSTOANTEXTRANJERO | Número |
| 15 | FIC_COSTOACTEXTRANJERO | Número |
| 16 | FIC_COSTOPROMEDIOEXTRANJERO | Número |
| 17 | FIC_COSTOREFERENCIA | Número |
| 18 | FIC_P01PORCENTUTILIDAD | Entero corto |
| 19 | FIC_P01UTILIDAD | Número |
| 20 | FIC_P01PRECIOSINIMPUESTO | Número |
| 21 | FIC_P01IMTOIMPUESTO01 | Número |
| 22 | FIC_P01IMTOIMPUESTO02 | Número |
| 23 | FIC_P01IPRECIOTOTAL | Número |
| 24 | FIC_P01PORCENTUTILIDADEXT | Entero corto |
| 25 | FIC_P01UTILIDADEXT | Número |
| 26 | FIC_P01PRECIOTOTALEXT | Número |
| 27 | FIC_P01TIPOROUND | Lógico |
| 28 | FIC_P02PORCENTUTILIDAD | Entero corto |
| 29 | FIC_P02UTILIDAD | Número |
| 30 | FIC_P02PRECIOSINIMPUESTO | Número |
| 31 | FIC_P02IMTOIMPUESTO01 | Número |
| 32 | FIC_P02IMTOIMPUESTO02 | Número |
| 33 | FIC_P02IPRECIOTOTAL | Número |
| 34 | FIC_P02PORCENTUTILIDADEXT | Entero corto |
| 35 | FIC_P02UTILIDADEXT | Número |
| 36 | FIC_P02PRECIOTOTALEXT | Número |
| 37 | FIC_P02TIPOROUND | Lógico |
| 38 | FIC_P03PORCENTUTILIDAD | Entero corto |
| 39 | FIC_P03UTILIDAD | Número |
| 40 | FIC_P03PRECIOSINIMPUESTO | Número |
| 41 | FIC_P03IMTOIMPUESTO01 | Número |
| 42 | FIC_P03IMTOIMPUESTO02 | Número |
| 43 | FIC_P03IPRECIOTOTAL | Número |
| 44 | FIC_P03PORCENTUTILIDADEXT | Entero corto |
| 45 | FIC_P03UTILIDADEXT | Número |
| 46 | FIC_P03PRECIOTOTALEXT | Número |
| 47 | FIC_P03TIPOROUND | Lógico |
| 48 | FIC_P04PORCENTUTILIDAD | Entero corto |
| 49 | FIC_P04UTILIDAD | Número |
| 50 | FIC_P04PRECIOSINIMPUESTO | Número |
| 51 | FIC_P04IMTOIMPUESTO01 | Número |
| 52 | FIC_P04IMTOIMPUESTO02 | Número |
| 53 | FIC_P04IPRECIOTOTAL | Número |
| 54 | FIC_P04PORCENTUTILIDADEXT | Entero corto |
| 55 | FIC_P04UTILIDADEXT | Número |
| 56 | FIC_P04PRECIOTOTALEXT | Número |
| 57 | FIC_P04TIPOROUND | Lógico |
| 58 | FIC_P05PORCENTUTILIDAD | Entero corto |
| 59 | FIC_P05UTILIDAD | Número |
| 60 | FIC_P05PRECIOSINIMPUESTO | Número |
| 61 | FIC_P05IMTOIMPUESTO01 | Número |
| 62 | FIC_P05IMTOIMPUESTO02 | Número |
| 63 | FIC_P05IPRECIOTOTAL | Número |
| 64 | FIC_P05PORCENTUTILIDADEXT | Entero corto |
| 65 | FIC_P05UTILIDADEXT | Número |
| 66 | FIC_P05PRECIOTOTALEXT | Número |
| 67 | FIC_P05TIPOROUND | Lógico |
| 68 | FIC_P06PORCENTUTILIDAD | Entero corto |
| 69 | FIC_P06UTILIDAD | Número |
| 70 | FIC_P06PRECIOSINIMPUESTO | Número |
| 71 | FIC_P06IMTOIMPUESTO01 | Número |
| 72 | FIC_P06IMTOIMPUESTO02 | Número |
| 73 | FIC_P06IPRECIOTOTAL | Número |
| 74 | FIC_P06PORCENTUTILIDADEXT | Entero corto |
| 75 | FIC_P06UTILIDADEXT | Número |
| 76 | FIC_P06PRECIOTOTALEXT | Número |
| 77 | FIC_P06TIPOROUND | Lógico |

## Sdepositos

0.6 MB · 15 campos · índices: FDP_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FDP_CODIGO | Autoincremento |
| 2 | FDP_DESCRIPCION | Texto(200) |
| 3 | FDP_STATUS | Entero corto |
| 4 | FDP_DESCRIPCIONDETALLADA | Memo |
| 5 | FDP_RESPONSABLE | Texto(80) |
| 6 | BASE_AUTOINCREMENT | Autoincremento |
| 7 | FDP_CODE | Texto(30) |
| 8 | FDP_SERIE | Texto(20) |
| 9 | ZZCAMPO_001 | Memo |
| 10 | ZZCAMPO_002 | Memo |
| 11 | ZZCAMPO_003 | Texto(60) |
| 12 | ZZCAMPO_004 | Texto(60) |
| 13 | ZZCAMPO_005 | Entero corto |
| 14 | ZZCAMPO_006 | Fecha y hora |
| 15 | ZZCAMPO_007 | Texto(100) |

## SFixed2

0.6 MB · 29 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FX_TIPO | Texto(10) |
| 2 | FX_CODIGO | Texto(50) |
| 3 | FX_VISIBLE | Entero corto |
| 4 | FX_ESTADISTICA | Blob |
| 5 | FX_COSTOS | Blob |
| 6 | FX_EXISTENCIAPEDIDO | Número (moneda) |
| 7 | FX_EXISTENCIAORDENCOMPRA | Número (moneda) |
| 8 | FX_EXISTENCIAAPARTADA | Número (moneda) |
| 9 | FX_EXISTENCIA | Número (moneda) |
| 10 | FX_EXISTENCIAINICIAL | Número (moneda) |
| 11 | FX_EXISTENCIAINICIALDETALLADA | Número (moneda) |
| 12 | FX_COSTOINICIALINV | Número (moneda) |
| 13 | FX_EXISTENCIADETALLADA | Número (moneda) |
| 14 | FX_COSTODETALLADO | Número (moneda) |
| 15 | FX_HASOPERATION | Entero corto |
| 16 | FX_LASTOPERATION | Blob |
| 17 | FX_SALDO | Número (moneda) |
| 18 | FX_SALDOMONEDAEXT | Número (moneda) |
| 19 | FX_SALDOADELANTO | Número (moneda) |
| 20 | FX_SALDOADELANTOEXT | Número (moneda) |
| 21 | FX_ULTIMOCORTE | Fecha |
| 22 | FX_EXISTENCIAMAXIMA | Número (moneda) |
| 23 | FX_EXISTENCIAMINIMA | Número (moneda) |
| 24 | FX_DIASENTREGA | Número |
| 25 | FX_COMPRASANO | Número |
| 26 | BASE_AUTOINCREMENT | Autoincremento |
| 27 | FX_COSTOAJUSTADO | Número (moneda) |
| 28 | FX_COSTOAJUSTADOINICIAL | Número (moneda) |
| 29 | FX_EXISTINICIALAJUSTE | Número (moneda) |

## a2UbicacionGeo03

0.5 MB · 3 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | ID | Autoincremento |
| 2 | UBICACION | Texto(100) |
| 3 | PADRE | Entero |

## SinvDep

0.5 MB · 23 campos · índices: FT_KEYPRODUCTOLINEA, FT_KEYDEPOSITOPRD, FT_KEYCODIGOLOTE, FT_KEYLOAD, FT_KEYPUESTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FT_TIPO | Lógico |
| 2 | FT_CODIGOPRODUCTO | Texto(30) |
| 3 | FT_CODIGODEPOSITO | Entero |
| 4 | FT_LOTE | Texto(100) |
| 5 | FT_LOTEAUTOINCREMENT | Entero |
| 6 | FT_NOLINEA | Entero |
| 7 | FT_STATUS | Lógico |
| 8 | FT_PUESTO | Texto(30) |
| 9 | FT_EXISTENCIA | Número (moneda) |
| 10 | FT_EXISTENCIADETALLADA | Número (moneda) |
| 11 | FT_EXISTENCIAAPARTADA | Número (moneda) |
| 12 | FT_EXISTENCIAORDENCOMPRA | Número (moneda) |
| 13 | FT_EXISTENCIAPEDIDO | Número (moneda) |
| 14 | FT_INVENTARIOINICIALBS | Número (moneda) |
| 15 | FT_INVENTARIOINICIALUND | Número (moneda) |
| 16 | FT_CTDTRANSITO | Número (moneda) |
| 17 | FT_VISIBLE | Entero corto |
| 18 | FT_CODEBARRA | Autoincremento |
| 19 | FT_EXISTENCIAAJUSTE | Número |
| 20 | BASE_AUTOINCREMENT | Autoincremento |
| 21 | FT_CODE | Texto(30) |
| 22 | FT_INVENTARIOINICIALCIERRE | Número (moneda) |
| 23 | FT_INVENTARIOINICIALBSCIERRE | Número (moneda) |

## Sprovinvent

0.4 MB · 12 campos · índices: FTP_KEYREFERENCIA, FTP_KEYLOAD, FTP_KEYPRODUCTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FTP_Tipo | Lógico |
| 2 | FTP_CODEPRODUCTO | Texto(30) |
| 3 | FTP_CODPROVEEDOR | Texto(30) |
| 4 | FTP_FECHACOMPRA | Fecha y hora |
| 5 | FTP_DOCUMENTO | Texto(15) |
| 6 | FTP_ULTCANTIDAD | Número (moneda) |
| 7 | FTP_ULTCOSTO | Número (moneda) |
| 8 | FTP_REFERENCIA | Texto(30) |
| 9 | FTP_MONEDAOP | Entero |
| 10 | FTP_FACTORCAMBIO | Número |
| 11 | BASE_AUTOINCREMENT | Autoincremento |
| 12 | FTP_PREFIXINVENTARIO | Texto(30) |

## a2UbicacionGeo02

0.2 MB · 3 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | ID | Autoincremento |
| 2 | UBICACION | Texto(100) |
| 3 | PADRE | Entero |

## SClientesDetalle

0.2 MB · 14 campos · índices: FCH_KEYNOTA

| # | Campo | Tipo |
|---|---|---|
| 1 | FCH_CLIENTE | Texto(30) |
| 2 | FCH_TIPO | Lógico |
| 3 | FCH_AUTOINCREMENT | Autoincremento |
| 4 | FCH_ORIGEN | Lógico |
| 5 | FCH_DOCUMENTO | Texto(15) |
| 6 | FCH_NOTADEBITO | Texto(15) |
| 7 | FCH_MONTOS | Número (moneda) |
| 8 | FCH_FECHA | Fecha y hora |
| 9 | FCH_FECHAPAGO | Fecha y hora |
| 10 | FCH_DETALLE | Memo |
| 11 | FCH_MAXVENTA | Número (moneda) |
| 12 | FCH_MAXCREDITO | Número (moneda) |
| 13 | FCH_MONTOPAGO | Número (moneda) |
| 14 | FCH_DOCPAGO | Texto(15) |

## SSistema

0.2 MB · 219 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | DUMMYKEY | Texto(20) |
| 2 | NO_APARTADO | Entero |
| 3 | NO_FACTURA | Entero |
| 4 | NO_FACTURALOTE | Entero |
| 5 | NO_PRESUPUESTO | Entero |
| 6 | NO_NOTAENTREGA | Entero |
| 7 | NO_PEDIDO | Entero |
| 8 | NO_DEVOLUCION | Entero |
| 9 | NO_TRANSFERENCIAS | Entero |
| 10 | NO_CARGOS | Entero |
| 11 | NO_DESCARGOS | Entero |
| 12 | NO_AJUSTESINV | Entero |
| 13 | NO_RECIBOCAJA | Entero |
| 14 | NO_PLANILLA | Entero |
| 15 | NO_NOTASCREDITO | Entero |
| 16 | NO_NOTASDEBITO | Entero |
| 17 | NO_NOTASCREDITOPROV | Entero |
| 18 | NO_NOTASDEBITOPROV | Entero |
| 19 | NO_CONSTANCIARETENCION | Entero |
| 20 | NO_REQUISICION | Entero |
| 21 | NO_ORDENCOMPRA | Entero |
| 22 | NO_COMPRAS | Entero |
| 23 | NO_DEVOLUCIONCOMPRA | Entero |
| 24 | NO_NOTAENTREGAPROV | Entero |
| 25 | NO_PRXSERIALIZACION | Entero |
| 26 | MESES_PRESUPUESTOS | Entero |
| 27 | MESES_PEDIDOS | Entero |
| 28 | MESES_ORDENESCOMPRA | Entero |
| 29 | IMPUESTO1 | Texto(10) |
| 30 | IMPUESTO2 | Texto(10) |
| 31 | MTO_IMPUESTO1 | Número (moneda) |
| 32 | MTO_IMPUESTO2 | Número (moneda) |
| 33 | ACTIVAR_IMPUESTO1 | Entero corto |
| 34 | ACTIVAR_IMPUESTO2 | Entero corto |
| 35 | SERIALES_POSTVENTA | Entero corto |
| 36 | SUMARFLETEIMP1VENTAS | Entero corto |
| 37 | SUMARFLETEIMP2VENTAS | Entero corto |
| 38 | SUMARFLETEIMP1COMPRAS | Entero corto |
| 39 | SUMARFLETEIMP2COMPRAS | Entero corto |
| 40 | UTILIZARCTMOSVENTAS | Entero corto |
| 41 | TIEMPOCHEQUEUSUARIOS | Entero |
| 42 | TIEMPOINACTIVOAPLICACION | Entero |
| 43 | BLOQUEODEUSUARIOS | Entero |
| 44 | APARIENCIA3D | Entero corto |
| 45 | LONGITUDPASSWORD | Entero |
| 46 | PORCPRONTOPAGO | Número (moneda) |
| 47 | DIASPRONTOPAGO | Entero |
| 48 | DECIMALESXDEFECTO | Entero |
| 49 | SERIALES_POSTCOMPRA | Entero corto |
| 50 | UTILIZARCTMOSCOMPRAS | Entero corto |
| 51 | REDONDEOVENTAS | Texto(4) |
| 52 | REDONDEOCOMPRAS | Texto(4) |
| 53 | MONEDA_DEFECTO | Texto(30) |
| 54 | ACTIVAR_SOMBRA | Entero corto |
| 55 | NOMBRE_PRECIO1 | Texto(20) |
| 56 | NOMBRE_PRECIO2 | Texto(20) |
| 57 | NOMBRE_PRECIO3 | Texto(20) |
| 58 | NOMBRE_PRECIO4 | Texto(20) |
| 59 | NOMBRE_PRECIO5 | Texto(20) |
| 60 | NOMBRE_PRECIO6 | Texto(20) |
| 61 | MTO_IMPUESTO1P | Entero corto |
| 62 | MTO_IMPUESTO2P | Entero corto |
| 63 | PORCPRONTOPAGOP | Entero corto |
| 64 | AUTOCODECATEGORIA | Entero corto |
| 65 | FILLCODECATEGORIA | Entero corto |
| 66 | AUTOCODEINVENTARIO | Entero corto |
| 67 | FILLCODEINVENTARIO | Entero corto |
| 68 | AUTOCODEZONA | Entero corto |
| 69 | FILLCODEZONA | Entero corto |
| 70 | AUTOCODECLIENTE | Entero corto |
| 71 | FILLCODECLIENTE | Entero corto |
| 72 | AUTOCODEVENDEDOR | Entero corto |
| 73 | FILLCODEVENDEDOR | Entero corto |
| 74 | AUTOCODEPROVEEDOR | Entero corto |
| 75 | FILLCODEPROVEEDOR | Entero corto |
| 76 | AUTOCODECONCEPTO | Entero corto |
| 77 | FILLCODECONCEPTO | Entero corto |
| 78 | AUTOCODEBENEFICIARIO | Entero corto |
| 79 | FILLCODEBENEFICIARIO | Entero corto |
| 80 | PRXCODECATEGORIA | Número |
| 81 | PRXCODEINVENTARIO | Número |
| 82 | PRXCODEZONAS | Número |
| 83 | PRXCODECLIENTE | Número |
| 84 | PRXCODEVENDEDOR | Número |
| 85 | PRXCODEPROVEEDOR | Número |
| 86 | PRXCODECONCEPTO | Número |
| 87 | PRXCODEBENEFICIARIO | Número |
| 88 | DESCUENTOPRONTOPAGO | Blob |
| 89 | INTERESMORA | Número |
| 90 | KEYAPARTADO | Texto(50) |
| 91 | IDENTIDADFISCAL1 | Texto(50) |
| 92 | IDENTIDADFISCAL2 | Texto(50) |
| 93 | COMISIONVENTASAFTERCANCEL | Entero corto |
| 94 | FECHA_INICIOPERIODO | Fecha |
| 95 | FECHA_FINALPERIODO | Fecha |
| 96 | NAMEPERIODO | Texto(30) |
| 97 | DESCRIPCIONPERIODOS | Blob |
| 98 | ESTADANO2000 | Texto(30) |
| 99 | ESTADANO1999 | Texto(30) |
| 100 | ESTADANO1998 | Texto(30) |
| 101 | FECHA_ULTIMAFACTURA | Fecha |
| 102 | MONTO_ULTIMAFACTURA | Número (moneda) |
| 103 | CANTIDAD_ULTIMAFACTURA | Número (moneda) |
| 104 | AJUSTEDETALLADO | Entero corto |
| 105 | IMP_DEBITOBANCARIO | Número |
| 106 | UTILIDADENPORCENTAJE | Entero corto |
| 107 | CERRARCUENTASXCOBRAR | Entero corto |
| 108 | CERRARCUENTASXPAGAR | Entero corto |
| 109 | MESES_HISTORICO | Entero |
| 110 | NAMEAUTORIZADOS | Texto(50) |
| 111 | NAMEMATRICES | Texto(50) |
| 112 | NO_COMPROBANTEEGRESO | Entero |
| 113 | NO_COMPROBANTEDEBITO | Entero |
| 114 | NO_COMPROBANTEDEPOSITO | Entero |
| 115 | NO_COMPROBANTECREDITO | Entero |
| 116 | DIASDIF_MISMOBANCO | Entero |
| 117 | DIASDIF_OTROSBANCOS | Entero |
| 118 | DIASDIF_FUERAPLAZA | Entero |
| 119 | VERSION_UPDATE | Número |
| 120 | NAMEFLETEVENTA | Texto(20) |
| 121 | NAMEFLETECOMPRA | Texto(20) |
| 122 | NAMEGIROS | Texto(20) |
| 123 | NAMECOMISION | Texto(20) |
| 124 | NAMECLASIFICACION | Texto(20) |
| 125 | NAMEPESO | Texto(20) |
| 126 | NAMEEXISTENCIA | Texto(20) |
| 127 | MONTOFLETEDEFECTO | Número |
| 128 | SERIECREADAPOR | Texto(20) |
| 129 | TIPOSERIE | Entero |
| 130 | NO_ORDENSERVICIO | Entero |
| 131 | NO_GUIADESPACHO | Entero |
| 132 | SERIALESUNICOS | Entero corto |
| 133 | SERIALESXDEPOSITO | Entero corto |
| 134 | NO_PEDIDOPENDIENTE | Entero |
| 135 | NO_LOCKRECORD | Entero corto |
| 136 | NO_USEESTADISTICAS | Entero corto |
| 137 | MAXTRANSBANCO | Entero |
| 138 | NO_GRUPOGASTO | Texto(10) |
| 139 | ULTFECHACONTABINIT | Fecha |
| 140 | ULTFECHACONTABFIN | Fecha |
| 141 | FORMATOFECHA | Lógico |
| 142 | NO_RETENCIONPROVEEDOR | Entero |
| 143 | NO_RETENCIONESPECIAL | Entero |
| 144 | CONTRIBUYENTE_ESPECIAL | Entero corto |
| 145 | CLASIFICACION_RETENCION | Texto(10) |
| 146 | PORCENT_ESPECIAL | Número (moneda) |
| 147 | NO_CONTROL | Entero |
| 148 | UNASOLARETENCION | Entero corto |
| 149 | NO_CONSECUTIVO | Entero |
| 150 | MODO_IVA | Texto(5) |
| 151 | DECIMALES_CANTIDAD | Entero |
| 152 | CLASIFICACION_RETENCION_CLIENT | Texto(10) |
| 153 | ACTIVAR_CODIGOUNICO | Entero corto |
| 154 | NAMENDCLIENTE | Texto(20) |
| 155 | NAMENDPROVEEDOR | Texto(20) |
| 156 | NAMENCCLIENTE | Texto(20) |
| 157 | NAMENCPROVEEDOR | Texto(20) |
| 158 | ABRENDCLIENTE | Texto(20) |
| 159 | ABRENDPROVEEDOR | Texto(20) |
| 160 | ABRENCCLIENTE | Texto(20) |
| 161 | ABRENCPROVEEDOR | Texto(20) |
| 162 | CIERRE_DONE | Entero corto |
| 163 | TIPOCOSTO | Texto(10) |
| 164 | VIGENCIA_CARNET | Entero |
| 165 | ACTIVE_CUENTASC | Entero corto |
| 166 | ACTIVE_CUENTASP | Entero corto |
| 167 | MONEDA_REFERENCIA | Texto(30) |
| 168 | REDONDEOIVA_VENTAS | Entero corto |
| 169 | REDONDEOIVA_COMPRAS | Entero corto |
| 170 | BLOCKAUTODROP | Entero corto |
| 171 | NAME_DETALLE | Texto(50) |
| 172 | NO_RECIBOCAJACHICA | Entero |
| 173 | NO_ORDENPAGO | Entero |
| 174 | CLASIFICACION_CARGOS | Texto(10) |
| 175 | CLASIFICACION_DESCARGOS | Texto(10) |
| 176 | IGUALARCORRELATIVO | Entero corto |
| 177 | MODORETENCIONVENTA | Entero corto |
| 178 | MODORETENCIONCOMPRA | Entero corto |
| 179 | NO_ORDENENSAMBLE | Entero |
| 180 | DEPOSITO_ENSAMBLE | Texto(10) |
| 181 | DEPOSITO_ENSAMBLETRANSITO | Texto(10) |
| 182 | CLASIFICA_ENSAMBLECARGO | Texto(10) |
| 183 | CLASIFICA_ENSAMBLEDESCARGO | Texto(10) |
| 184 | CLASIFICA_ENSAMBLETRASLADO | Texto(10) |
| 185 | IGUALARCORRELATIVOCOMPRA | Entero corto |
| 186 | MOSTRARALLDEPOSITOS | Entero corto |
| 187 | NO_SOLCOTIZA | Entero |
| 188 | UNIDAD_TRIBUTARIA | Número (moneda) |
| 189 | ESTADO_NAME | Texto(50) |
| 190 | ESTADO_VALUE | Texto(10) |
| 191 | CIUDAD_NAME | Texto(50) |
| 192 | CIUDAD_VALUE | Texto(10) |
| 193 | MUNICIPIO_NAME | Texto(50) |
| 194 | MUNICIPIO_VALUE | Texto(10) |
| 195 | TIPO_PERSONAJURIDICA | Texto(10) |
| 196 | NO_CAUSACION | Entero |
| 197 | NO_CAJACHICA | Entero |
| 198 | TIPO_CONVENIOVALIDA | Lógico |
| 199 | TIPO_CALCULOUTILIDAD | Lógico |
| 200 | NO_NOTAXRETENCIONCXP | Entero |
| 201 | BUSQUEDA_ASTERISCO | Entero corto |
| 202 | DEPOSITO_ENSAMBLEDESTINO | Texto(10) |
| 203 | MTO_DCTOIVA | Número |
| 204 | MTO_TOPEDCTOIVA | Número |
| 205 | ULTIMA_RECONVERSION | Número |
| 206 | DIAS_RECONVERSION | Entero |
| 207 | UTILIZA_FACTOR | Texto(10) |
| 208 | UTILIZA_FACTOR2 | Texto(10) |
| 209 | UTILIZA_FACTOR3 | Texto(10) |
| 210 | UTILIZA_FACTOR4 | Texto(10) |
| 211 | UTILIZA_FACTOR5 | Texto(10) |
| 212 | ACTIVAR_LIMITEDIVISAS | Entero corto |
| 213 | IGTF_BASE | Lógico |
| 214 | IGTF_CXC | Entero corto |
| 215 | IGTF_CXP | Entero corto |
| 216 | CARGOSPRONTOPAGO | Lógico |
| 217 | PRECIOMORA | Lógico |
| 218 | IGTF_COMPRAS | Entero corto |
| 219 | IGTF_VENTAS | Entero corto |

## Susuarios

0.2 MB · 4 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | Nombre | Texto(40) |
| 2 | Code | Autoincremento |
| 3 | Descripcion | Texto(40) |
| 4 | Ubicacion | Texto(40) |

## ORGSDetalleInv

0.1 MB · 79 campos · índices: FDI_KEYLOAD, FDI_KEYINFO, FDI_KEYDELETE, FDI_KEYPLANILLA, FDI_KEYFECHA, FDI_KEYREPMOV, FDI_KEYCOMPUESTO, FDI_KEYVENDEDOR, FDI_KEYLOADFECHA

| # | Campo | Tipo |
|---|---|---|
| 1 | FDI_TIPOOPERACION | Entero |
| 2 | FDI_CODIGO | Texto(40) |
| 3 | FDI_LINEA | Entero |
| 4 | FDI_DOCUMENTO | Texto(20) |
| 5 | FDI_AUTOINCREMENT | Autoincremento |
| 6 | FDI_CLIENTEPROVEEDOR | Texto(40) |
| 7 | FDI_DOCUMENTOORIGEN | Texto(20) |
| 8 | FDI_LINEAORIGEN | Entero |
| 9 | FDI_CLASIFICACION | Entero |
| 10 | FDI_STATUS | Entero |
| 11 | FDI_VISIBLE | Entero corto |
| 12 | FDI_COSTO | Número (moneda) |
| 13 | FDI_CANTIDAD | Número |
| 14 | FDI_CANTIDADPENDIENTE | Número |
| 15 | FDI_LOTE | Texto(100) |
| 16 | FDI_LOTERANDOM | Entero |
| 17 | FDI_NEWLOTE | Entero corto |
| 18 | FDI_DEPOSITOSOURCE | Entero |
| 19 | FDI_DEPOSITOTARGET | Entero |
| 20 | FDI_OPERACION_AUTOINCREMENT | Entero |
| 21 | FDI_DECIMALES | Entero corto |
| 22 | FDI_DECIMALESPEN | Entero corto |
| 23 | FDI_SERIALNUMBER | Entero |
| 24 | FDI_USASERIALES | Entero corto |
| 25 | FDI_USADEPOSITOS | Entero corto |
| 26 | FDI_COSTOOPERACION | Número (moneda) |
| 27 | FDI_MEMODETALLE | Memo |
| 28 | FDI_MONEDA | Entero |
| 29 | FDI_FACTORCAMBIO | Número (moneda) |
| 30 | FDI_DETALLECOSTOSIMPORTACION | Blob |
| 31 | FDI_DETALLEPLANILLAIMPORTACION | Blob |
| 32 | FDI_EXISTEDETALLEIMPORTACION | Entero corto |
| 33 | FDI_EXISTEDETALLEDECOSTOS | Entero corto |
| 34 | FDI_ALICUOTAFLETEOTROS | Número (moneda) |
| 35 | FDI_IMPUESTO1 | Número (moneda) |
| 36 | FDI_PORCENTIMPUESTO1 | Entero corto |
| 37 | FDI_MONTOIMPUESTO1 | Número (moneda) |
| 38 | FDI_IMPUESTO2 | Número (moneda) |
| 39 | FDI_PORCENTIMPUESTO2 | Entero corto |
| 40 | FDI_MONTOIMPUESTO2 | Número (moneda) |
| 41 | FDI_ORIGENPRICE | Entero |
| 42 | FDI_PORCENTDESCPARCIAL | Número (moneda) |
| 43 | FDI_DESCUENTOPARCIAL | Número (moneda) |
| 44 | FDI_PRECIOSINDESCUENTO | Número (moneda) |
| 45 | FDI_PRECIOCONDESCUENTO | Número (moneda) |
| 46 | FDI_PRECIODEVENTA | Número (moneda) |
| 47 | FDI_ROUNDDESCTPARCIAL | Entero |
| 48 | FDI_COMISIONFIJA | Número (moneda) |
| 49 | FDI_COMISIONFIJAP | Entero corto |
| 50 | FDI_UNDDESCARGA | Número (moneda) |
| 51 | FDI_UNDCAPACIDAD | Número (moneda) |
| 52 | FDI_UNDDETALLADA | Entero corto |
| 53 | FDI_INDEXPRICES | Entero |
| 54 | FDI_PARTESUSANSERIALES | Entero corto |
| 55 | FDI_COSTODEVENTAS | Número (moneda) |
| 56 | FDI_DESCRIPCIONOFERTA | Texto(100) |
| 57 | FDI_VENDEDORASIGNADO | Texto(50) |
| 58 | FDI_MONTOCOMISION | Número (moneda) |
| 59 | FDI_PRECIOBASECOMISION | Número (moneda) |
| 60 | FDI_COMISIONBLOQUEADA | Entero corto |
| 61 | FDI_COMISIONYAPAGADA | Entero corto |
| 62 | FDI_DOCUMENTOLIBERACION | Texto(20) |
| 63 | FDI_TIPODECOMISION | Entero |
| 64 | FDI_PRICEFORCOMISION | Entero |
| 65 | FDI_FECHAOPERACION | Fecha |
| 66 | FDI_USER | Entero |
| 67 | FDI_PORCENTDESCUENTO1 | Número (moneda) |
| 68 | FDI_PORCENTDESCUENTO2 | Número (moneda) |
| 69 | FDI_COSTOSUPDATE | Entero corto |
| 70 | BASE_AUTOINCREMENT | Autoincremento |
| 71 | FDI_TOTALPESO | Número (moneda) |
| 72 | FDI_CTOCOSTO | Entero |
| 73 | FDI_AUTORIZADO | Texto(10) |
| 74 | FDI_MARKPERIODO | Entero corto |
| 75 | FDI_CTOCOSTOSTR | Texto(30) |
| 76 | FDI_COSTOACTUALNACIONAL | Número (moneda) |
| 77 | FDI_COSTOACTUALEXT | Número (moneda) |
| 78 | FDI_PREFIXINVENTARIO | Texto(10) |
| 79 | FDI_COSTOAJUSTADO | Número (moneda) |

## Sbancos

0.1 MB · 50 campos · índices: FB_KEYNOMBRE, FB_KEYTIPO

| # | Campo | Tipo |
|---|---|---|
| 1 | FB_NOCUENTA | Texto(40) |
| 2 | FB_DESCRIPCION | Texto(40) |
| 3 | FB_TIPO | Lógico |
| 4 | FB_CODIGO | Texto(20) |
| 5 | FB_STATUS | Entero corto |
| 6 | FB_TIPOCUENTA | Lógico |
| 7 | FB_DESCRIPCIONDETALLADA | Memo |
| 8 | FB_SUCURSAL | Texto(40) |
| 9 | FB_CONTACTO | Texto(20) |
| 10 | FB_DIRECCION | Texto(40) |
| 11 | FB_TELEFONOS | Texto(40) |
| 12 | FB_FAX | Texto(20) |
| 13 | FB_EMAIL | Texto(20) |
| 14 | FB_WEBSITE | Texto(40) |
| 15 | FB_IMPRIMIRLOTE | Entero corto |
| 16 | FB_FORMATOCHEQUES | Texto(40) |
| 17 | FB_FORMATODEPOSITOS | Texto(40) |
| 18 | FB_FORMATOSNDEBITOS | Texto(40) |
| 19 | FB_FORMATOSNCREDITO | Texto(40) |
| 20 | FB_IMPUESTO | Entero corto |
| 21 | FB_TIPOENDOSO | Entero corto |
| 22 | FB_IMPRIMIRCOMP | Entero corto |
| 23 | FB_MONEDA | Texto(40) |
| 24 | BASE_AUTOINCREMENT | Autoincremento |
| 25 | FB_CUENTABANCO | Texto(30) |
| 26 | FB_CUENTADEBITO | Texto(30) |
| 27 | FB_CUENTACOMISION1 | Texto(30) |
| 28 | FB_CUENTACOMISION2 | Texto(30) |
| 29 | FB_CUENTACOMISION3 | Texto(30) |
| 30 | FB_CONCEPTOBANCO | Texto(30) |
| 31 | FB_CONCEPTOCOMISION1 | Texto(30) |
| 32 | FB_CONCEPTOCOMISION2 | Texto(30) |
| 33 | FB_CONCEPTOCOMISION3 | Texto(30) |
| 34 | FB_CONCEPTODEBITO | Texto(30) |
| 35 | FB_HIDECAJA | Entero corto |
| 36 | FB_CUENTACAJA | Texto(30) |
| 37 | FB_CONCEPTOCAJA | Texto(30) |
| 38 | FB_CUENTAVENTAS | Texto(30) |
| 39 | FB_CONCEPTOVENTAS | Texto(30) |
| 40 | FB_CUENTACOMPRAS | Texto(30) |
| 41 | FB_CONCEPTOCOMPRAS | Texto(30) |
| 42 | FB_CUENTAADELANTOCLT | Texto(30) |
| 43 | FB_CONCEPTOADELANTOCLT | Texto(30) |
| 44 | FB_CUENTAPAGOCLT | Texto(30) |
| 45 | FB_CONCEPTOPAGOCLT | Texto(30) |
| 46 | FB_CUENTAADELANTOPRV | Texto(30) |
| 47 | FB_CONCEPTOADELANTOPRV | Texto(30) |
| 48 | FB_CONCEPTOPAGOPRV | Texto(30) |
| 49 | FB_CUENTAPAGOPRV | Texto(30) |
| 50 | FB_MTOIMPUESTO | Número |

## Scategoria

0.1 MB · 52 campos · índices: FD_KeyDescripcion

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODIGO | Texto(30) |
| 2 | FD_DESCRIPCION | Texto(40) |
| 3 | FD_DESCRIPCIONDETALLADA | Memo |
| 4 | FD_STATUS | Entero corto |
| 5 | FD_PORCENTAJEUTILIDAD1 | Decimal (BCD) |
| 6 | FD_PORCENTAJEUTILIDAD2 | Decimal (BCD) |
| 7 | FD_PORCENTAJEUTILIDAD3 | Decimal (BCD) |
| 8 | FD_PORCENTAJEUTILIDAD4 | Decimal (BCD) |
| 9 | FD_PORCENTAJEUTILIDAD5 | Decimal (BCD) |
| 10 | FD_PORCENTAJEUTILIDAD6 | Decimal (BCD) |
| 11 | FD_COMVTAPRODUCTOS | Entero corto |
| 12 | FD_COMCOBROPRODUCTOS | Entero corto |
| 13 | FD_CLASIFICACION | Lógico |
| 14 | FD_MANEJOINVENTARIO | Lógico |
| 15 | FD_SERIALES | Entero corto |
| 16 | FD_VENCIMIENTO | Entero corto |
| 17 | FD_OFERTAS | Entero corto |
| 18 | FD_TALLAS_EJEX | Entero |
| 19 | FD_TALLAS_EJEY | Entero |
| 20 | FD_NROPRODUCTOS | Entero |
| 21 | FD_DEPOSITOS | Entero corto |
| 22 | FD_PORCENTAJEDESCUENTO1 | Decimal (BCD) |
| 23 | FD_PORCENTAJEDESCUENTO2 | Decimal (BCD) |
| 24 | FD_PORCENTAJEDESCUENTO3 | Decimal (BCD) |
| 25 | FD_PORCENTAJEDESCUENTO4 | Decimal (BCD) |
| 26 | FD_PORCENTAJEDESCUENTO5 | Decimal (BCD) |
| 27 | FD_PORCENTAJEDESCUENTO6 | Decimal (BCD) |
| 28 | FD_TALLAS_DESCRX | Texto(40) |
| 29 | FD_TALLAS_DESCRY | Texto(40) |
| 30 | FD_INDEXPORCENT | Entero |
| 31 | FD_COMISIONVTA1 | Decimal (BCD) |
| 32 | FD_COMISIONVTA2 | Decimal (BCD) |
| 33 | FD_COMISIONVTA3 | Decimal (BCD) |
| 34 | FD_COMISIONVTA4 | Decimal (BCD) |
| 35 | FD_COMISIONVTA5 | Decimal (BCD) |
| 36 | FD_COMISIONVTA6 | Decimal (BCD) |
| 37 | FD_COMISIONCOB1 | Decimal (BCD) |
| 38 | FD_COMISIONCOB2 | Decimal (BCD) |
| 39 | FD_COMISIONCOB3 | Decimal (BCD) |
| 40 | FD_COMISIONCOB4 | Decimal (BCD) |
| 41 | FD_COMISIONCOB5 | Decimal (BCD) |
| 42 | FD_COMISIONCOB6 | Decimal (BCD) |
| 43 | FD_COMISIONVTAMIN | Decimal (BCD) |
| 44 | FD_COMISIONCOBMIN | Decimal (BCD) |
| 45 | FD_TOLERANCIA | Blob |
| 46 | FD_DETALLE_EJEX | Blob |
| 47 | FD_DETALLE_EJEY | Blob |
| 48 | FD_PREFIJO | Texto(50) |
| 49 | BASE_AUTOINCREMENT | Autoincremento |
| 50 | FD_PSICOTROPICO | Entero corto |
| 51 | FD_ARANCEL | Texto(30) |
| 52 | FD_IMPRESORA | Texto(250) |

## SDetalleInv

0.1 MB · 83 campos · índices: FDI_KEYLOAD, FDI_KEYINFO, FDI_KEYDELETE, FDI_KEYPLANILLA, FDI_KEYFECHA, FDI_KEYREPMOV, FDI_KEYCOMPUESTO, FDI_KEYVENDEDOR, FDI_KEYLOADFECHA

| # | Campo | Tipo |
|---|---|---|
| 1 | FDI_TIPOOPERACION | Entero |
| 2 | FDI_CODIGO | Texto(40) |
| 3 | FDI_LINEA | Entero |
| 4 | FDI_DOCUMENTO | Texto(20) |
| 5 | FDI_AUTOINCREMENT | Autoincremento |
| 6 | FDI_CLIENTEPROVEEDOR | Texto(40) |
| 7 | FDI_DOCUMENTOORIGEN | Texto(20) |
| 8 | FDI_LINEAORIGEN | Entero |
| 9 | FDI_CLASIFICACION | Entero |
| 10 | FDI_STATUS | Entero |
| 11 | FDI_VISIBLE | Entero corto |
| 12 | FDI_COSTO | Número (moneda) |
| 13 | FDI_CANTIDAD | Número |
| 14 | FDI_CANTIDADPENDIENTE | Número |
| 15 | FDI_LOTE | Texto(100) |
| 16 | FDI_LOTERANDOM | Entero |
| 17 | FDI_NEWLOTE | Entero corto |
| 18 | FDI_DEPOSITOSOURCE | Entero |
| 19 | FDI_DEPOSITOTARGET | Entero |
| 20 | FDI_OPERACION_AUTOINCREMENT | Entero |
| 21 | FDI_DECIMALES | Entero corto |
| 22 | FDI_DECIMALESPEN | Entero corto |
| 23 | FDI_SERIALNUMBER | Entero |
| 24 | FDI_USASERIALES | Entero corto |
| 25 | FDI_USADEPOSITOS | Entero corto |
| 26 | FDI_COSTOOPERACION | Número (moneda) |
| 27 | FDI_MEMODETALLE | Memo |
| 28 | FDI_MONEDA | Entero |
| 29 | FDI_FACTORCAMBIO | Número |
| 30 | FDI_DETALLECOSTOSIMPORTACION | Blob |
| 31 | FDI_DETALLEPLANILLAIMPORTACION | Blob |
| 32 | FDI_EXISTEDETALLEIMPORTACION | Entero corto |
| 33 | FDI_EXISTEDETALLEDECOSTOS | Entero corto |
| 34 | FDI_ALICUOTAFLETEOTROS | Número (moneda) |
| 35 | FDI_IMPUESTO1 | Número (moneda) |
| 36 | FDI_PORCENTIMPUESTO1 | Entero corto |
| 37 | FDI_MONTOIMPUESTO1 | Número (moneda) |
| 38 | FDI_IMPUESTO2 | Número (moneda) |
| 39 | FDI_PORCENTIMPUESTO2 | Entero corto |
| 40 | FDI_MONTOIMPUESTO2 | Número (moneda) |
| 41 | FDI_ORIGENPRICE | Entero |
| 42 | FDI_PORCENTDESCPARCIAL | Número (moneda) |
| 43 | FDI_DESCUENTOPARCIAL | Número (moneda) |
| 44 | FDI_PRECIOSINDESCUENTO | Número (moneda) |
| 45 | FDI_PRECIOCONDESCUENTO | Número (moneda) |
| 46 | FDI_PRECIODEVENTA | Número (moneda) |
| 47 | FDI_ROUNDDESCTPARCIAL | Entero |
| 48 | FDI_COMISIONFIJA | Número (moneda) |
| 49 | FDI_COMISIONFIJAP | Entero corto |
| 50 | FDI_UNDDESCARGA | Número (moneda) |
| 51 | FDI_UNDCAPACIDAD | Número (moneda) |
| 52 | FDI_UNDDETALLADA | Entero corto |
| 53 | FDI_INDEXPRICES | Entero |
| 54 | FDI_PARTESUSANSERIALES | Entero corto |
| 55 | FDI_COSTODEVENTAS | Número (moneda) |
| 56 | FDI_DESCRIPCIONOFERTA | Texto(100) |
| 57 | FDI_VENDEDORASIGNADO | Texto(50) |
| 58 | FDI_MONTOCOMISION | Número (moneda) |
| 59 | FDI_PRECIOBASECOMISION | Número (moneda) |
| 60 | FDI_COMISIONBLOQUEADA | Entero corto |
| 61 | FDI_COMISIONYAPAGADA | Entero corto |
| 62 | FDI_DOCUMENTOLIBERACION | Texto(20) |
| 63 | FDI_TIPODECOMISION | Entero |
| 64 | FDI_PRICEFORCOMISION | Entero |
| 65 | FDI_FECHAOPERACION | Fecha |
| 66 | FDI_USER | Entero |
| 67 | FDI_PORCENTDESCUENTO1 | Número (moneda) |
| 68 | FDI_PORCENTDESCUENTO2 | Número (moneda) |
| 69 | FDI_COSTOSUPDATE | Entero corto |
| 70 | BASE_AUTOINCREMENT | Autoincremento |
| 71 | FDI_TOTALPESO | Número (moneda) |
| 72 | FDI_CTOCOSTO | Entero |
| 73 | FDI_AUTORIZADO | Texto(10) |
| 74 | FDI_MARKPERIODO | Entero corto |
| 75 | FDI_CTOCOSTOSTR | Texto(30) |
| 76 | FDI_COSTOACTUALNACIONAL | Número (moneda) |
| 77 | FDI_COSTOACTUALEXT | Número (moneda) |
| 78 | FDI_PREFIXINVENTARIO | Texto(10) |
| 79 | FDI_COSTOAJUSTADO | Número (moneda) |
| 80 | FDI_FECHALIBRO | Fecha |
| 81 | FDI_TIPODOCUMENTOORIGEN | Lógico |
| 82 | FDI_STATUSDOCUMENTOORIGEN | Lógico |
| 83 | FDI_CTDDEVUELTA | Número |

## SDetalleLote

0.1 MB · 86 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FDI_TIPOOPERACION | Entero |
| 2 | FDI_CODIGO | Texto(40) |
| 3 | FDI_LINEA | Entero |
| 4 | FDI_DOCUMENTO | Texto(20) |
| 5 | FDI_AUTOINCREMENT | Autoincremento |
| 6 | FDI_CLIENTEPROVEEDOR | Texto(40) |
| 7 | FDI_DOCUMENTOORIGEN | Texto(20) |
| 8 | FDI_LINEAORIGEN | Entero |
| 9 | FDI_CLASIFICACION | Entero |
| 10 | FDI_STATUS | Entero |
| 11 | FDI_VISIBLE | Entero corto |
| 12 | FDI_COSTO | Número (moneda) |
| 13 | FDI_CANTIDAD | Número |
| 14 | FDI_CANTIDADPENDIENTE | Número |
| 15 | FDI_LOTE | Texto(100) |
| 16 | FDI_LOTERANDOM | Entero |
| 17 | FDI_NEWLOTE | Entero corto |
| 18 | FDI_DEPOSITOSOURCE | Entero |
| 19 | FDI_DEPOSITOTARGET | Entero |
| 20 | FDI_OPERACION_AUTOINCREMENT | Entero |
| 21 | FDI_DECIMALES | Entero corto |
| 22 | FDI_DECIMALESPEN | Entero corto |
| 23 | FDI_SERIALNUMBER | Entero |
| 24 | FDI_USASERIALES | Entero corto |
| 25 | FDI_USADEPOSITOS | Entero corto |
| 26 | FDI_COSTOOPERACION | Número (moneda) |
| 27 | FDI_MEMODETALLE | Memo |
| 28 | FDI_MONEDA | Entero |
| 29 | FDI_FACTORCAMBIO | Número (moneda) |
| 30 | FDI_DETALLECOSTOSIMPORTACION | Blob |
| 31 | FDI_DETALLEPLANILLAIMPORTACION | Blob |
| 32 | FDI_EXISTEDETALLEIMPORTACION | Entero corto |
| 33 | FDI_EXISTEDETALLEDECOSTOS | Entero corto |
| 34 | FDI_ALICUOTAFLETEOTROS | Número (moneda) |
| 35 | FDI_IMPUESTO1 | Número (moneda) |
| 36 | FDI_PORCENTIMPUESTO1 | Entero corto |
| 37 | FDI_MONTOIMPUESTO1 | Número (moneda) |
| 38 | FDI_IMPUESTO2 | Número (moneda) |
| 39 | FDI_PORCENTIMPUESTO2 | Entero corto |
| 40 | FDI_MONTOIMPUESTO2 | Número (moneda) |
| 41 | FDI_ORIGENPRICE | Entero |
| 42 | FDI_PORCENTDESCPARCIAL | Número (moneda) |
| 43 | FDI_DESCUENTOPARCIAL | Número (moneda) |
| 44 | FDI_PRECIOSINDESCUENTO | Número (moneda) |
| 45 | FDI_PRECIOCONDESCUENTO | Número (moneda) |
| 46 | FDI_PRECIODEVENTA | Número (moneda) |
| 47 | FDI_ROUNDDESCTPARCIAL | Entero |
| 48 | FDI_COMISIONFIJA | Número (moneda) |
| 49 | FDI_COMISIONFIJAP | Entero corto |
| 50 | FDI_UNDDESCARGA | Número (moneda) |
| 51 | FDI_UNDCAPACIDAD | Número (moneda) |
| 52 | FDI_UNDDETALLADA | Entero corto |
| 53 | FDI_INDEXPRICES | Entero |
| 54 | FDI_PARTESUSANSERIALES | Entero corto |
| 55 | FDI_COSTODEVENTAS | Número (moneda) |
| 56 | FDI_DESCRIPCIONOFERTA | Texto(100) |
| 57 | FDI_VENDEDORASIGNADO | Texto(50) |
| 58 | FDI_MONTOCOMISION | Número (moneda) |
| 59 | FDI_PRECIOBASECOMISION | Número (moneda) |
| 60 | FDI_COMISIONBLOQUEADA | Entero corto |
| 61 | FDI_COMISIONYAPAGADA | Entero corto |
| 62 | FDI_DOCUMENTOLIBERACION | Texto(20) |
| 63 | FDI_TIPODECOMISION | Entero |
| 64 | FDI_PRICEFORCOMISION | Entero |
| 65 | FDI_FECHAOPERACION | Fecha |
| 66 | FDI_USER | Entero |
| 67 | FDI_PORCENTDESCUENTO1 | Número (moneda) |
| 68 | FDI_PORCENTDESCUENTO2 | Número (moneda) |
| 69 | FDI_COSTOSUPDATE | Entero corto |
| 70 | BASE_AUTOINCREMENT | Autoincremento |
| 71 | FDI_TOTALPESO | Número (moneda) |
| 72 | FDI_CTOCOSTO | Entero |
| 73 | FDI_AUTORIZADO | Texto(10) |
| 74 | FDI_MARKPERIODO | Entero corto |
| 75 | FDI_COSTOACTUALNACIONAL | Número (moneda) |
| 76 | FDI_COSTOACTUALEXT | Número (moneda) |
| 77 | FDI_CTOCOSTOSTR | Texto(30) |
| 78 | FDI_PREFIXINVENTARIO | Texto(10) |
| 79 | FDI_FECHALIBRO | Fecha |
| 80 | FDI_COSTOAJUSTADO | Número (moneda) |
| 81 | FDI_MONTOLIQUIDADO | Número (moneda) |
| 82 | FDI_TIPODOCUMENTOORIGEN | Lógico |
| 83 | FDI_STATUSDOCUMENTOORIGEN | Lógico |
| 84 | FDI_MONTOIMPUESTO1DCTO | Número (moneda) |
| 85 | FDI_PRECIODEVENTADCTO | Número (moneda) |
| 86 | FDI_DCTOIVA | Número |

## SFactLote

0.1 MB · 119 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FTI_AUTOINCREMENT | Autoincremento |
| 2 | FTI_DOCUMENTO | Texto(15) |
| 3 | FTI_TIPO | Entero |
| 4 | FTI_STATUS | Entero |
| 5 | FTI_VISIBLE | Entero corto |
| 6 | FTI_FECHAEMISION | Fecha y hora |
| 7 | FTI_DEPOSITOSOURCE | Entero |
| 8 | FTI_DEPOSITODESTINO | Entero |
| 9 | FTI_TOTALITEMS | Entero |
| 10 | FTI_TOTALITEMSINICIAL | Entero |
| 11 | FTI_MONEDA | Entero |
| 12 | FTI_FACTORCAMBIO | Número |
| 13 | FTI_TOTALCOSTO | Número (moneda) |
| 14 | FTI_TOTALCOSTOREAL | Número (moneda) |
| 15 | FTI_CLASIFICACION | Entero |
| 16 | FTI_DESCRIPCLASIFY | Texto(80) |
| 17 | FTI_USER | Entero |
| 18 | FTI_AUTORIZADOPOR | Texto(100) |
| 19 | FTI_PROPOSITO | Texto(50) |
| 20 | FTI_RESPONSABLE | Texto(100) |
| 21 | FTI_DETALLE | Memo |
| 22 | FTI_TIENELOTES | Entero corto |
| 23 | FTI_UPDATEITEMS | Entero corto |
| 24 | FTI_TOTALBRUTO | Número (moneda) |
| 25 | FTI_DESCUENTO1PORCENT | Número (moneda) |
| 26 | FTI_DESCUENTO1MONTO | Número (moneda) |
| 27 | FTI_DESCUENTO1ORIGEN | Lógico |
| 28 | FTI_DESCUENTO2PORCENT | Número (moneda) |
| 29 | FTI_DESCUENTO2MONTO | Número (moneda) |
| 30 | FTI_DESCUENTO2ORIGEN | Lógico |
| 31 | FTI_DESCUENTOPARCIAL | Número (moneda) |
| 32 | FTI_FLETEPORCENT | Número (moneda) |
| 33 | FTI_FLETEMONEDA | Número (moneda) |
| 34 | FTI_FLETEORIGEN | Lógico |
| 35 | FTI_BASEIMPONIBLE | Número (moneda) |
| 36 | FTI_BASEIMPONIBLE2 | Número (moneda) |
| 37 | FTI_IMPUESTO1PORCENT | Número (moneda) |
| 38 | FTI_IMPUESTO1MONTO | Número (moneda) |
| 39 | FTI_IMPUESTO2PORCENT | Número (moneda) |
| 40 | FTI_IMPUESTO2MONTO | Número (moneda) |
| 41 | FTI_DESCUENTOCUADRE | Número (moneda) |
| 42 | FTI_TOTALNETO | Número (moneda) |
| 43 | FTI_FECHAVENCIDO | Fecha |
| 44 | FTI_DIASVENCIMIENTO | Entero |
| 45 | FTI_RIFCLIENTE | Texto(50) |
| 46 | FTI_NITCLIENTE | Texto(50) |
| 47 | FTI_PERSONACONTACTO | Texto(50) |
| 48 | FTI_TELEFONOCONTACTO | Texto(100) |
| 49 | FTI_DIRECCIONDESPACHO | Memo |
| 50 | FTI_DETALLECOMENTARIO | Memo |
| 51 | FTI_ORDENCOMPRA | Texto(50) |
| 52 | FTI_PLANILLAIMPORTACION | Blob |
| 53 | FTI_EXISTEPLANILLAIMPORTACION | Entero corto |
| 54 | FTI_PORCENTFLETESINASIGNAR | Número (moneda) |
| 55 | FTI_SALDOOPERACION | Número (moneda) |
| 56 | FTI_MONEDAPAGO | Entero |
| 57 | FTI_FORMADEPAGO | Blob |
| 58 | FTI_TOTALPRECIO | Número (moneda) |
| 59 | FTI_VUELTO | Número (moneda) |
| 60 | FTI_AUTORIZADOS | Entero |
| 61 | FTI_EXCENTO | Entero corto |
| 62 | FTI_COSTODEVENTA | Número (moneda) |
| 63 | FTI_TIPOOPERACIONORIGEN | Entero |
| 64 | FTI_DOCUMENTOORIGEN | Texto(30) |
| 65 | FTI_FROMCOMPUESTOS | Entero corto |
| 66 | FTI_VENDEDORASIGNADO | Texto(50) |
| 67 | FTI_ZONAVENTA | Texto(25) |
| 68 | FTI_PENDINGFORPRINT | Entero corto |
| 69 | FTI_COBRADORASIGNADO | Texto(50) |
| 70 | FTI_COMISIONCOBROS | Número (moneda) |
| 71 | FTI_COMISIONCOBROSBLOQUEADA | Entero corto |
| 72 | FTI_FACTURASLOTERANDOM | Texto(20) |
| 73 | FTI_MULTIPLEVENDEDOR | Entero corto |
| 74 | FTI_MULTIPLEDEPOSITO | Entero corto |
| 75 | FTI_TIMESAVED | Entero |
| 76 | FTI_TIPOPRECIO | Entero |
| 77 | BASE_AUTOINCREMENT | Autoincremento |
| 78 | FTI_SERIE | Texto(20) |
| 79 | FTI_NAMEFORMATO | Texto(50) |
| 80 | FTI_MACHINENAME | Texto(50) |
| 81 | FTI_COMISIONVENTA | Número (moneda) |
| 82 | FTI_MONTOPAGADO | Número (moneda) |
| 83 | FTI_MONTOPERIODO | Número (moneda) |
| 84 | FTI_PORCENTPERIODO | Número (moneda) |
| 85 | FTI_HORA | Hora |
| 86 | FTI_GUIADESPACHO | Texto(10) |
| 87 | FTI_NORECIBOCAJA | Texto(10) |
| 88 | FTI_FACTURAUPDAE | Texto(10) |
| 89 | FTI_FACTURAUPDATE | Entero corto |
| 90 | FTI_CTOCOSTO | Texto(30) |
| 91 | FTI_COSTOACTUALNACIONAL | Número (moneda) |
| 92 | FTI_COSTOACTUALEX | Número (moneda) |
| 93 | FTI_NUMEROCONTROL | Texto(10) |
| 94 | FTI_PREFIXINVENTARIO | Texto(10) |
| 95 | FTI_FECHALIBRO | Fecha y hora |
| 96 | FTI_MAQUINAFISCAL | Texto(30) |
| 97 | FTI_COSTOAJUSTADO | Número (moneda) |
| 98 | FTI_FACTORREFERENCIA | Número |
| 99 | FTI_FINICIAL | Número (moneda) |
| 100 | FTI_FINTERESES | Número (moneda) |
| 101 | FTI_FINTERESESP | Número (moneda) |
| 102 | FTI_FMANEJO | Número (moneda) |
| 103 | FTI_FMANEJOP | Número (moneda) |
| 104 | FTI_FEXTRAORDINARIA | Número (moneda) |
| 105 | FTI_FCTDEXTRAORDINARIA | Entero |
| 106 | FTI_FINTEXTRAORDINARIA | Número (moneda) |
| 107 | FTI_FMTOCUOTA | Número (moneda) |
| 108 | FTI_FCTDCUOTA | Entero |
| 109 | FTI_FCOBRANZA | Número (moneda) |
| 110 | FTI_TOTALFINANCIADO | Número (moneda) |
| 111 | FTI_DETALLEGIROS | Blob |
| 112 | FTI_SALDOFINANCIAR | Número (moneda) |
| 113 | FTI_PRIMERACUOTA | Fecha |
| 114 | FTI_CAPITALCUOTAEXTRA | Número (moneda) |
| 115 | FTI_CREDICARD | Memo |
| 116 | FTI_TOTALPAGINAS | Entero |
| 117 | FTI_SUCURSALORIGEN | Lógico |
| 118 | FTI_IVAINTERESES | Número (moneda) |
| 119 | FTI_REIMPRESAFISCAL | Entero corto |

## a2ContabDiario

0 MB · 27 campos · índices: KEY_NUMERO, KEY_DESCRIPCION, KEY_FECHA

| # | Campo | Tipo |
|---|---|---|
| 1 | NUMERO | Texto(30) |
| 2 | FECHA | Fecha |
| 3 | TIPO | Lógico |
| 4 | ESTATUS | Lógico |
| 5 | DESCRIPCION | Texto(100) |
| 6 | DETALLADA | Memo |
| 7 | PROCEDENCIA | Lógico |
| 8 | NUMERO_INTEG | Lógico |
| 9 | MONTO_DEBE | Número (moneda) |
| 10 | MONTO_HABER | Número (moneda) |
| 11 | MANEJA_EFECTIVO | Entero corto |
| 12 | CMONEDA | Texto(30) |
| 13 | FACTOR | Número (moneda) |
| 14 | USER_PREPARADO | Entero corto |
| 15 | USER_REVISADO | Entero corto |
| 16 | USER_APROBADO | Entero corto |
| 17 | USER_CONTROLADO | Entero corto |
| 18 | USER_FECHA_CONTROL | Fecha |
| 19 | USER_FECHA_CUENTA | Fecha |
| 20 | USERCODE | Texto(30) |
| 21 | FLAG | Texto(1) |
| 22 | BASE_AUTOINCREMENT | Autoincremento |
| 23 | NO_MOVIMIENTOS | Entero |
| 24 | CLASIFICACIONDOC | Texto(20) |
| 25 | COMPROBANTE_NIIF | Entero corto |
| 26 | FACTOR_REFERENCIA01 | Número |
| 27 | FACTOR_REFERENCIA02 | Número |

## a2ContabDiarioMov

0 MB · 39 campos · índices: KEY_FECHA, KEY_CCOSTO_CTA_FECHA, KEY_CTA_TIPO_FECHA_NUMERO, KEY_AUX, KEY_LINEA

| # | Campo | Tipo |
|---|---|---|
| 1 | NUMERO | Texto(30) |
| 2 | BASE_AUTOINCREMENT | Autoincremento |
| 3 | FECHA | Fecha |
| 4 | LINEA | Entero |
| 5 | TIPO | Lógico |
| 6 | ESTATUS | Lógico |
| 7 | ASIENTO | Entero |
| 8 | CUENTA | Texto(30) |
| 9 | CAUXILIAR | Texto(30) |
| 10 | CCOSTO | Texto(30) |
| 11 | CTA_GASTO | Texto(30) |
| 12 | CACTIVO | Texto(30) |
| 13 | DESCRIPCION | Texto(50) |
| 14 | DETALLADA | Memo |
| 15 | MONTO_DEBE | Número (moneda) |
| 16 | MONTO_HABER | Número (moneda) |
| 17 | MONTO_BASE | Número (moneda) |
| 18 | MONTO_BASE_DEBE | Número (moneda) |
| 19 | MONTO_BASE_HABER | Número (moneda) |
| 20 | MONTO_EFECTIVO | Número (moneda) |
| 21 | MONTO_EFECTIVO_DEBE | Número (moneda) |
| 22 | MONTO_EFECTIVO_HABER | Número (moneda) |
| 23 | DOC_TIPO | Lógico |
| 24 | DOC_REF | Texto(20) |
| 25 | DOC_FECHA | Fecha |
| 26 | CMONEDA | Texto(30) |
| 27 | FACTOR | Número (moneda) |
| 28 | FECHA_INICIO_DEP | Fecha |
| 29 | REVISADO | Entero corto |
| 30 | TRANSFERIDO | Entero corto |
| 31 | FLAG | Texto(1) |
| 32 | USERCODE | Texto(10) |
| 33 | CTA_ORIGEN | Texto(30) |
| 34 | DOCUMENTO | Entero |
| 35 | CODIGO_PLANTILLA | Entero |
| 36 | LINEA_PLANTILLA | Texto(10) |
| 37 | CODIGO_NIIF | Texto(30) |
| 38 | FACTOR_REFERENCIA01 | Número |
| 39 | FACTOR_REFERENCIA02 | Número |

## a2EsquemasPunto

0 MB · 17 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FPE_CODIGO | Autoincremento |
| 2 | FPE_DESCRIPCION | Texto(250) |
| 3 | FPE_STATUS | Entero corto |
| 4 | FPE_TIPOESQUEMA | Lógico |
| 5 | FPE_FECHAINIT | Fecha |
| 6 | FPE_FECHAFIN | Fecha |
| 7 | FPE_MONEDA | Texto(10) |
| 8 | FPE_DETALLE | Memo |
| 9 | FPE_AGRUPADOPOR | Lógico |
| 10 | FPE_INCPRESENTACIONES | Entero corto |
| 11 | FPE_ESQUEXPRODUCTO | Entero corto |
| 12 | FPE_ARRAYVALORES | Blob |
| 13 | FPE_FILTRODPTO | Texto(30) |
| 14 | FPE_FILTROCATEGORIA | Texto(30) |
| 15 | FPE_FILTROMODELO | Texto(250) |
| 16 | FPE_FILTROMARCA | Texto(250) |
| 17 | FPE_FILTROUNIDAD | Texto(250) |

## a2EsquemasPuntoDet

0 MB · 3 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FED_CODIGOESQUEMA | Entero |
| 2 | FED_CODIGOITEM | Texto(50) |
| 3 | FED_DETALLEESQUEMA | Blob |

## a2GirosPendientes

0 MB · 10 campos · índices: FGP_KEYTRANSACCION2, FGP_KEYTRANSACCIONGIRO

| # | Campo | Tipo |
|---|---|---|
| 1 | FGP_AUTOINCKEY | Autoincremento |
| 2 | FGP_KEYTRANSACCION | Entero |
| 3 | FGP_GIRO | Entero |
| 4 | FGP_TIPOTRANS | Lógico |
| 5 | FGP_MONTOGIRO | Número (moneda) |
| 6 | FGP_FECHAGIRO | Fecha |
| 7 | FGP_HORAGIRO | Hora |
| 8 | FGP_STATUS | Entero corto |
| 9 | FGP_PERIODOFIJO | Lógico |
| 10 | FGP_FECHAPAGADO | Fecha |

## a2PtosConfig

0 MB · 5 campos · índices: KEY_SERIAL

| # | Campo | Tipo |
|---|---|---|
| 1 | AP_AUTO | Autoincremento |
| 2 | AP_MACHINENAME | Texto(250) |
| 3 | AP_SERIALPUNTO | Texto(100) |
| 4 | AP_LASTPINGDATE | Fecha |
| 5 | AP_LASTPINGTIME | Hora |

## a2SistemaCargos

0 MB · 21 campos · índices: FI_KEYREFERENCIA

| # | Campo | Tipo |
|---|---|---|
| 1 | FI_CODE | Autoincremento |
| 2 | FI_DETALLE | Texto(250) |
| 3 | FI_REFERENCIA | Texto(10) |
| 4 | FI_STATUS | Entero corto |
| 5 | FI_RETIENE | Entero corto |
| 6 | FI_TIPOALICUOTA | Lógico |
| 7 | FI_TIPOCALCULO | Lógico |
| 8 | FI_APLICAEN | Lógico |
| 9 | FI_SIGLAS | Texto(25) |
| 10 | FI_DESCRIPCION | Texto(80) |
| 11 | FI_CODERETENCION | Texto(25) |
| 12 | FI_VARRETENCIONCOMPRA | Texto(50) |
| 13 | FI_RETENCIONCOMPRA | Número |
| 14 | FI_VARRETENCIONVENTA | Texto(50) |
| 15 | FI_RETENCIONVENTA | Número |
| 16 | FI_MODIFICA | Entero corto |
| 17 | FI_BASEMAYORTR | Entero corto |
| 18 | FI_EXCLUYENTE | Entero corto |
| 19 | FI_CTACOMPRAS | Texto(35) |
| 20 | FI_CTAVENTAS | Texto(35) |
| 21 | FI_ESIVA | Entero corto |

## a2SistemaCargosAlicuotas

0 MB · 8 campos · índices: FA_KEYALICUOTA

| # | Campo | Tipo |
|---|---|---|
| 1 | FA_CODE | Autoincremento |
| 2 | FA_IMPUESTO | Entero |
| 3 | FA_MONTO | Número |
| 4 | FA_DESCRIPCION | Texto(80) |
| 5 | FA_INDEXFISCAL | Lógico |
| 6 | FA_CTACOMPRAS | Texto(35) |
| 7 | FA_CTAVENTAS | Texto(35) |
| 8 | FA_REFERENCIA | Texto(25) |

## a2TransPendientes

0 MB · 7 campos · índices: FTP_KEYNROCUENTA

| # | Campo | Tipo |
|---|---|---|
| 1 | FTP_AUTOINCKEY | Autoincremento |
| 2 | FTP_NROCUENTA | Texto(40) |
| 3 | FTP_BANCO | Texto(40) |
| 4 | FTP_BENEFICIARIO | Texto(40) |
| 5 | FTP_DESCRIPCION | Texto(40) |
| 6 | FTP_MONTO | Número (moneda) |
| 7 | FTP_NROGIROS | Entero |

## a2UbicacionGeo01

0 MB · 2 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | ID | Autoincremento |
| 2 | UBICACION | Texto(100) |

## SAdmCuentas

0 MB · 22 campos · índices: FEP_KEYDELETE, FEP_KEYCUENTAS, FEP_KEYPROVEEDOR

| # | Campo | Tipo |
|---|---|---|
| 1 | FEP_CODE | Autoincremento |
| 2 | FEP_ORIGEN | Lógico |
| 3 | FEP_TIPOMOVIMIENTO | Lógico |
| 4 | FEP_DOCUMENTO | Texto(20) |
| 5 | FEP_AUTOINCORIGEN | Entero |
| 6 | FEP_REFERENCIA | Texto(30) |
| 7 | FEP_PROVEEDOR | Texto(20) |
| 8 | FEP_CODECUENTA | Texto(40) |
| 9 | FEP_MONTODEBITOS | Número (moneda) |
| 10 | FEP_MONTOCREDITOS | Número (moneda) |
| 11 | FEP_MTOBASE | Número (moneda) |
| 12 | FEP_MTOEFECTIVO | Número (moneda) |
| 13 | FEP_NOLINEA | Entero |
| 14 | FEP_AUXILIAR | Texto(30) |
| 15 | FEP_CTOCOSTO | Texto(30) |
| 16 | FEP_DESCRIPCIONCOMPROBANTE | Memo |
| 17 | FEP_TIPOOPERACION | Texto(10) |
| 18 | FEP_USUARIO | Entero |
| 19 | FEP_FECHA | Fecha |
| 20 | FEP_FECHALIBRO | Fecha |
| 21 | FEP_FACTORREFERENCIA01 | Número |
| 22 | FEP_FACTORREFERENCIA02 | Número |

## SAjustesTmp

0 MB · 26 campos · índices: FA_KEYDESCRIPCION, FA_KEYREFERENCIA, FA_KEYPUESTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FA_CODIGO | Texto(50) |
| 2 | FA_AUTOINCREMENT | Autoincremento |
| 3 | FA_MANEJOINVENTARIO | Lógico |
| 4 | FA_DEPOSITOSOURCE | Entero |
| 5 | FA_LOTE | Texto(100) |
| 6 | FA_LOTERANDOM | Entero |
| 7 | FA_DESCRIPCION | Texto(100) |
| 8 | FA_EXISTENCIADETALLADA | Número |
| 9 | FA_MANAGEDETALLADO | Entero corto |
| 10 | FA_EXISTENCIADECIMAL | Entero corto |
| 11 | FA_EXISTENCIATEORICA | Número |
| 12 | FA_EXISTENCIAFISICA | Número |
| 13 | FA_EXISTENCIAFISICADETALLADA | Número |
| 14 | FA_EXISTENCIAMINIMA | Número |
| 15 | FA_EXISTENCIAMAXIMA | Número |
| 16 | FA_PRECIOS | Blob |
| 17 | FA_HASUPDATE | Entero corto |
| 18 | FA_DIASENTREGA | Número |
| 19 | FA_COMPRASANO | Número |
| 20 | FA_DEMANDA | Número |
| 21 | FA_PUESTO | Texto(50) |
| 22 | FA_DEPOSITOS | Entero corto |
| 23 | BASE_AUTOINCREMENT | Autoincremento |
| 24 | FA_REFERENCIA | Texto(50) |
| 25 | FA_PRESENTACION | Entero corto |
| 26 | FA_CARGOSEXTRAS | Texto(250) |

## SAuto

0 MB · 15 campos · índices: FCA_KEYCLIENTE, FCA_KEYDESCR

| # | Campo | Tipo |
|---|---|---|
| 1 | FCA_CODIGOAUTORIZADO | Autoincremento |
| 2 | FCA_DESCRIPCION | Texto(40) |
| 3 | FCA_STATUS | Entero corto |
| 4 | FCA_TIPO | Lógico |
| 5 | FCA_IMAGEN | Blob |
| 6 | FCA_FOTOAUTORIZADOS | Gráfico |
| 7 | FCA_ESTADAUTORIZADOS | Blob |
| 8 | FCA_FECHANACIMIENTO | Fecha y hora |
| 9 | FCA_DIRECCION | Texto(80) |
| 10 | FCA_CEDULA | Texto(50) |
| 11 | FCA_TELEFONO | Texto(50) |
| 12 | FCA_CODIGOCLIENTE | Texto(30) |
| 13 | BASE_AUTOINCREMENT | Autoincremento |
| 14 | FCA_LIMITECREDITO | Número (moneda) |
| 15 | FCA_EMISION | Fecha |

## Sautorizados

0 MB · 15 campos · índices: FCA_KEYCLIENTE, FCA_KEYDESCR, FCA_KEYCEDULA

| # | Campo | Tipo |
|---|---|---|
| 1 | FCA_CODIGOAUTORIZADO | Autoincremento |
| 2 | FCA_DESCRIPCION | Texto(40) |
| 3 | FCA_STATUS | Entero corto |
| 4 | FCA_TIPO | Lógico |
| 5 | FCA_IMAGEN | Blob |
| 6 | FCA_FOTOAUTORIZADOS | Gráfico |
| 7 | FCA_ESTADAUTORIZADOS | Blob |
| 8 | FCA_FECHANACIMIENTO | Fecha y hora |
| 9 | FCA_DIRECCION | Texto(80) |
| 10 | FCA_CEDULA | Texto(50) |
| 11 | FCA_TELEFONO | Texto(50) |
| 12 | FCA_CODIGOCLIENTE | Texto(30) |
| 13 | BASE_AUTOINCREMENT | Autoincremento |
| 14 | FCA_LIMITECREDITO | Número (moneda) |
| 15 | FCA_EMISION | Fecha |

## Sbeneficiario

0 MB · 12 campos · índices: FBB_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FBB_CODIGO | Texto(20) |
| 2 | FBB_DESCRIPCION | Texto(40) |
| 3 | FBB_STATUS | Entero corto |
| 4 | FBB_TIPO | Lógico |
| 5 | FBB_DIRECCION | Memo |
| 6 | FBB_TELEFONO | Texto(40) |
| 7 | FBB_EMAIL | Texto(40) |
| 8 | FBB_CONCEPTO | Texto(80) |
| 9 | FBB_MONTO | Número (moneda) |
| 10 | FBB_DESCRIPCIONDETALLADA | Memo |
| 11 | BASE_AUTOINCREMENT | Autoincremento |
| 12 | FBB_CUENTA | Texto(80) |

## SCajaDetalle

0 MB · 9 campos · índices: FD_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODE | Autoincremento |
| 2 | FD_DOCUMENTOORIGEN | Texto(30) |
| 3 | FD_BANCOORIGEN | Texto(30) |
| 4 | FD_BANCODOCUMENTO | Texto(30) |
| 5 | FD_BANCOFECHA | Fecha |
| 6 | FD_BANCOLIBERACION | Fecha |
| 7 | FD_BANCOMONTO | Número (moneda) |
| 8 | FD_TIPOOPERACION | Lógico |
| 9 | FD_COMISIONFLAT | Número (moneda) |

## SCajaDetalle1

0 MB · 9 campos · índices: FD_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODE | Autoincremento |
| 2 | FD_DOCUMENTOORIGEN | Texto(30) |
| 3 | FD_BANCOORIGEN | Texto(30) |
| 4 | FD_BANCODOCUMENTO | Texto(30) |
| 5 | FD_BANCOFECHA | Fecha |
| 6 | FD_BANCOLIBERACION | Fecha |
| 7 | FD_BANCOMONTO | Número (moneda) |
| 8 | FD_TIPOOPERACION | Lógico |
| 9 | FD_COMISIONFLAT | Número (moneda) |

## SCajaDetalle2

0 MB · 9 campos · índices: FD_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODE | Autoincremento |
| 2 | FD_DOCUMENTOORIGEN | Texto(30) |
| 3 | FD_BANCOORIGEN | Texto(30) |
| 4 | FD_BANCODOCUMENTO | Texto(30) |
| 5 | FD_BANCOFECHA | Fecha |
| 6 | FD_BANCOLIBERACION | Fecha |
| 7 | FD_BANCOMONTO | Número (moneda) |
| 8 | FD_TIPOOPERACION | Lógico |
| 9 | FD_COMISIONFLAT | Número (moneda) |

## SCajaDetalle3

0 MB · 9 campos · índices: FD_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODE | Autoincremento |
| 2 | FD_DOCUMENTOORIGEN | Texto(30) |
| 3 | FD_BANCOORIGEN | Texto(30) |
| 4 | FD_BANCODOCUMENTO | Texto(30) |
| 5 | FD_BANCOFECHA | Fecha |
| 6 | FD_BANCOLIBERACION | Fecha |
| 7 | FD_BANCOMONTO | Número (moneda) |
| 8 | FD_TIPOOPERACION | Lógico |
| 9 | FD_COMISIONFLAT | Número (moneda) |

## SCajaDetalle4

0 MB · 9 campos · índices: FD_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODE | Autoincremento |
| 2 | FD_DOCUMENTOORIGEN | Texto(30) |
| 3 | FD_BANCOORIGEN | Texto(30) |
| 4 | FD_BANCODOCUMENTO | Texto(30) |
| 5 | FD_BANCOFECHA | Fecha |
| 6 | FD_BANCOLIBERACION | Fecha |
| 7 | FD_BANCOMONTO | Número (moneda) |
| 8 | FD_TIPOOPERACION | Lógico |
| 9 | FD_COMISIONFLAT | Número (moneda) |

## SCajaDetalle5

0 MB · 9 campos · índices: FD_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FD_CODE | Autoincremento |
| 2 | FD_DOCUMENTOORIGEN | Texto(30) |
| 3 | FD_BANCOORIGEN | Texto(30) |
| 4 | FD_BANCODOCUMENTO | Texto(30) |
| 5 | FD_BANCOFECHA | Fecha |
| 6 | FD_BANCOLIBERACION | Fecha |
| 7 | FD_BANCOMONTO | Número (moneda) |
| 8 | FD_TIPOOPERACION | Lógico |
| 9 | FD_COMISIONFLAT | Número (moneda) |

## SCajaMaestro

0 MB · 3 campos · índices: FMC_KEYNAME

| # | Campo | Tipo |
|---|---|---|
| 1 | FMC_CODE | Autoincremento |
| 2 | FMC_DESCRIPCION | Texto(100) |
| 3 | FMC_CORRELATIVO | Entero |

## SCajaMayor

0 MB · 22 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_DOCUMENTO | Texto(10) |
| 2 | FC_TIPO | Entero |
| 3 | FC_MEMO | Memo |
| 4 | FC_MONTOEFECTIVO | Número (moneda) |
| 5 | FC_MONTOBOLIVARES | Número (moneda) |
| 6 | FC_MONTOCHEQUE | Número (moneda) |
| 7 | FC_MONTOTDEBITO | Número (moneda) |
| 8 | FC_MONTOTCREDITO | Número (moneda) |
| 9 | FC_MONTOCESTA1 | Número (moneda) |
| 10 | FC_MONTOCESTA2 | Número (moneda) |
| 11 | FC_MONTOCESTA3 | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Entero |
| 13 | FC_MONTOTOTAL | Número (moneda) |
| 14 | FC_FECHAOPERACION | Fecha |
| 15 | FC_STATUS | Entero |
| 16 | FC_ESTACION | Texto(100) |
| 17 | FC_BANCOORIGEN | Texto(30) |
| 18 | FC_DOCUMENTOORIGEN | Texto(50) |
| 19 | FC_FECHALIBERACION | Fecha |
| 20 | FC_AFECTALIBRO | Entero corto |
| 21 | FC_OPERACIONAUTO | Entero |
| 22 | FC_DOCUMENTOCOMPRA | Texto(30) |

## SCajaMayor1

0 MB · 22 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_DOCUMENTO | Texto(10) |
| 2 | FC_TIPO | Entero |
| 3 | FC_MEMO | Memo |
| 4 | FC_MONTOEFECTIVO | Número (moneda) |
| 5 | FC_MONTOBOLIVARES | Número (moneda) |
| 6 | FC_MONTOCHEQUE | Número (moneda) |
| 7 | FC_MONTOTDEBITO | Número (moneda) |
| 8 | FC_MONTOTCREDITO | Número (moneda) |
| 9 | FC_MONTOCESTA1 | Número (moneda) |
| 10 | FC_MONTOCESTA2 | Número (moneda) |
| 11 | FC_MONTOCESTA3 | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Entero |
| 13 | FC_MONTOTOTAL | Número (moneda) |
| 14 | FC_FECHAOPERACION | Fecha |
| 15 | FC_STATUS | Entero |
| 16 | FC_ESTACION | Texto(100) |
| 17 | FC_BANCOORIGEN | Texto(30) |
| 18 | FC_DOCUMENTOORIGEN | Texto(50) |
| 19 | FC_FECHALIBERACION | Fecha |
| 20 | FC_AFECTALIBRO | Entero corto |
| 21 | FC_OPERACIONAUTO | Entero |
| 22 | FC_DOCUMENTOCOMPRA | Texto(30) |

## SCajaMayor2

0 MB · 22 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_DOCUMENTO | Texto(10) |
| 2 | FC_TIPO | Entero |
| 3 | FC_MEMO | Memo |
| 4 | FC_MONTOEFECTIVO | Número (moneda) |
| 5 | FC_MONTOBOLIVARES | Número (moneda) |
| 6 | FC_MONTOCHEQUE | Número (moneda) |
| 7 | FC_MONTOTDEBITO | Número (moneda) |
| 8 | FC_MONTOTCREDITO | Número (moneda) |
| 9 | FC_MONTOCESTA1 | Número (moneda) |
| 10 | FC_MONTOCESTA2 | Número (moneda) |
| 11 | FC_MONTOCESTA3 | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Entero |
| 13 | FC_MONTOTOTAL | Número (moneda) |
| 14 | FC_FECHAOPERACION | Fecha |
| 15 | FC_STATUS | Entero |
| 16 | FC_ESTACION | Texto(100) |
| 17 | FC_BANCOORIGEN | Texto(30) |
| 18 | FC_DOCUMENTOORIGEN | Texto(50) |
| 19 | FC_FECHALIBERACION | Fecha |
| 20 | FC_AFECTALIBRO | Entero corto |
| 21 | FC_OPERACIONAUTO | Entero |
| 22 | FC_DOCUMENTOCOMPRA | Texto(30) |

## SCajaMayor3

0 MB · 22 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_DOCUMENTO | Texto(10) |
| 2 | FC_TIPO | Entero |
| 3 | FC_MEMO | Memo |
| 4 | FC_MONTOEFECTIVO | Número (moneda) |
| 5 | FC_MONTOBOLIVARES | Número (moneda) |
| 6 | FC_MONTOCHEQUE | Número (moneda) |
| 7 | FC_MONTOTDEBITO | Número (moneda) |
| 8 | FC_MONTOTCREDITO | Número (moneda) |
| 9 | FC_MONTOCESTA1 | Número (moneda) |
| 10 | FC_MONTOCESTA2 | Número (moneda) |
| 11 | FC_MONTOCESTA3 | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Entero |
| 13 | FC_MONTOTOTAL | Número (moneda) |
| 14 | FC_FECHAOPERACION | Fecha |
| 15 | FC_STATUS | Entero |
| 16 | FC_ESTACION | Texto(100) |
| 17 | FC_BANCOORIGEN | Texto(30) |
| 18 | FC_DOCUMENTOORIGEN | Texto(50) |
| 19 | FC_FECHALIBERACION | Fecha |
| 20 | FC_AFECTALIBRO | Entero corto |
| 21 | FC_OPERACIONAUTO | Entero |
| 22 | FC_DOCUMENTOCOMPRA | Texto(30) |

## SCajaMayor4

0 MB · 22 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_DOCUMENTO | Texto(10) |
| 2 | FC_TIPO | Entero |
| 3 | FC_MEMO | Memo |
| 4 | FC_MONTOEFECTIVO | Número (moneda) |
| 5 | FC_MONTOBOLIVARES | Número (moneda) |
| 6 | FC_MONTOCHEQUE | Número (moneda) |
| 7 | FC_MONTOTDEBITO | Número (moneda) |
| 8 | FC_MONTOTCREDITO | Número (moneda) |
| 9 | FC_MONTOCESTA1 | Número (moneda) |
| 10 | FC_MONTOCESTA2 | Número (moneda) |
| 11 | FC_MONTOCESTA3 | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Entero |
| 13 | FC_MONTOTOTAL | Número (moneda) |
| 14 | FC_FECHAOPERACION | Fecha |
| 15 | FC_STATUS | Entero |
| 16 | FC_ESTACION | Texto(100) |
| 17 | FC_BANCOORIGEN | Texto(30) |
| 18 | FC_DOCUMENTOORIGEN | Texto(50) |
| 19 | FC_FECHALIBERACION | Fecha |
| 20 | FC_AFECTALIBRO | Entero corto |
| 21 | FC_OPERACIONAUTO | Entero |
| 22 | FC_DOCUMENTOCOMPRA | Texto(30) |

## SCajaMayor5

0 MB · 22 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_DOCUMENTO | Texto(10) |
| 2 | FC_TIPO | Entero |
| 3 | FC_MEMO | Memo |
| 4 | FC_MONTOEFECTIVO | Número (moneda) |
| 5 | FC_MONTOBOLIVARES | Número (moneda) |
| 6 | FC_MONTOCHEQUE | Número (moneda) |
| 7 | FC_MONTOTDEBITO | Número (moneda) |
| 8 | FC_MONTOTCREDITO | Número (moneda) |
| 9 | FC_MONTOCESTA1 | Número (moneda) |
| 10 | FC_MONTOCESTA2 | Número (moneda) |
| 11 | FC_MONTOCESTA3 | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Entero |
| 13 | FC_MONTOTOTAL | Número (moneda) |
| 14 | FC_FECHAOPERACION | Fecha |
| 15 | FC_STATUS | Entero |
| 16 | FC_ESTACION | Texto(100) |
| 17 | FC_BANCOORIGEN | Texto(30) |
| 18 | FC_DOCUMENTOORIGEN | Texto(50) |
| 19 | FC_FECHALIBERACION | Fecha |
| 20 | FC_AFECTALIBRO | Entero corto |
| 21 | FC_OPERACIONAUTO | Entero |
| 22 | FC_DOCUMENTOCOMPRA | Texto(30) |

## Scalendario

0 MB · 2 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FBA_TIPO | Lógico |
| 2 | FBA_STATUS | Entero corto |

## SCierresCaja

0 MB · 41 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FP_TIPO | Entero |
| 2 | FP_TURNO | Entero |
| 3 | FP_MACHINENAME | Texto(100) |
| 4 | FP_USERS | Texto(30) |
| 5 | FP_FECHAINICIO | Fecha |
| 6 | FP_FECHAFINAL | Fecha |
| 7 | FP_HORAINICIO | Hora |
| 8 | FP_HORAFINAL | Hora |
| 9 | FP_MONTOAPERTURA | Número (moneda) |
| 10 | FP_MONTOBRUTO | Número (moneda) |
| 11 | FP_MONTOFLETE | Número (moneda) |
| 12 | FP_MONTODESCUENTO | Número (moneda) |
| 13 | FP_MONTOGRAVABLE1 | Número (moneda) |
| 14 | FP_MONTOGRAVABLE2 | Número (moneda) |
| 15 | FP_MONTOEXENTO1 | Número (moneda) |
| 16 | FP_MONTOEXENTO2 | Número (moneda) |
| 17 | FP_MONTOIMPUESTO1 | Número (moneda) |
| 18 | FP_MONTOIMPUESTO2 | Número (moneda) |
| 19 | FP_MONTOEFECTIVO | Número (moneda) |
| 20 | FP_MONTOCHEQUE | Número (moneda) |
| 21 | FP_MONTOTDEBITO | Número (moneda) |
| 22 | FP_MONTOTCREDITO | Número (moneda) |
| 23 | FP_MONTOCESTA1 | Número (moneda) |
| 24 | FP_MONTOCESTA2 | Número (moneda) |
| 25 | FP_MONTOCESTA3 | Número (moneda) |
| 26 | FP_MONTOCESTA4 | Número (moneda) |
| 27 | FP_MONTOAPARTADOS | Número (moneda) |
| 28 | FP_NUMEROFACTURAS | Entero |
| 29 | FP_NUMDEVOLUCIONES | Entero |
| 30 | FP_NUMPRODUCTOS | Número (moneda) |
| 31 | FP_MONTOENTRADAS | Número (moneda) |
| 32 | FP_MONTOSALIDAS | Número (moneda) |
| 33 | FP_DETALLEMONEDAS | Blob |
| 34 | FP_CIERREFISCAL | Entero |
| 35 | FP_TIPOCIERRE | Lógico |
| 36 | FP_ESLOCAL | Entero corto |
| 37 | FP_NAPARTADOS | Entero |
| 38 | FP_MTOAPARTADOS | Número (moneda) |
| 39 | FP_MAQUINAFISCAL | Texto(50) |
| 40 | FP_DOCUMENTOINICIO | Entero |
| 41 | FP_DOCUMENTOFINAL | Entero |

## Sclasificacion

0 MB · 4 campos · índices: FCL_KEYNOMBRE

| # | Campo | Tipo |
|---|---|---|
| 1 | FCL_CODIGO | Autoincremento |
| 2 | FCL_NOMBRE | Texto(40) |
| 3 | FCL_DESCRIPCION | Memo |
| 4 | FCL_TIPO | Entero |

## SclientesEventuales

0 MB · 9 campos · índices: FEC_KEYTELEFONO

| # | Campo | Tipo |
|---|---|---|
| 1 | FEC_CODIGO | Texto(30) |
| 2 | FEC_DESCRIPCION | Texto(80) |
| 3 | FEC_DIRECCION | Texto(250) |
| 4 | FEC_TELEFONO | Texto(40) |
| 5 | FEC_MSGTEXTO1 | Texto(20) |
| 6 | FEC_MSGTEXTO2 | Texto(20) |
| 7 | FEC_MSGTEXTO3 | Texto(20) |
| 8 | FEC_MSGTEXTO4 | Texto(20) |
| 9 | FEC_MSGTEXTO5 | Texto(20) |

## SCodeBar

0 MB · 4 campos · índices: KEY_PRODUCTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FBARRA_CODE | Texto(50) |
| 2 | FBARRA_PRODUCTO | Texto(30) |
| 3 | FBARRA_LOTETALLA | Texto(80) |
| 4 | FBARRA_TIPO | Entero |

## SComisiones

0 MB · 10 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FVC_CODIGO | Texto(30) |
| 2 | FVC_FECHA | Fecha |
| 3 | FVC_CONSECUTIVO | Autoincremento |
| 4 | FVC_VENTAS | Número (moneda) |
| 5 | FVC_UTILIDAD | Número (moneda) |
| 6 | FVC_COMISIONVENTA | Número (moneda) |
| 7 | FVC_COMISIONCXC | Número (moneda) |
| 8 | FVC_COMISIONOTRAS | Número (moneda) |
| 9 | FVC_COMISIONGRUPO | Número (moneda) |
| 10 | FVC_METAPERIODO | Número (moneda) |

## Scompuesto

0 MB · 13 campos · índices: FI_KeyUbicado, FI_KeyParte, FI_KeyCostos

| # | Campo | Tipo |
|---|---|---|
| 1 | FC_CODIGOC | Texto(30) |
| 2 | FC_CODIGOP | Texto(30) |
| 3 | FC_NOL | Entero |
| 4 | FC_TIPOEXISTENCIA | Lógico |
| 5 | FC_CANTIDAD | Decimal (BCD) |
| 6 | FC_TIPO | Lógico |
| 7 | FC_LASTCOSTO | Número (moneda) |
| 8 | FC_VISIBLE | Entero corto |
| 9 | FC_USASERIALES | Entero corto |
| 10 | FC_USALOTES | Entero corto |
| 11 | FC_USATALLAS | Entero corto |
| 12 | FC_CLASIFICACION | Entero |
| 13 | BASE_AUTOINCREMENT | Autoincremento |

## Sconceptos

0 MB · 11 campos · índices: FBC_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FBC_CODIGO | Texto(20) |
| 2 | FBC_DESCRIPCION | Texto(40) |
| 3 | FBC_STATUS | Entero corto |
| 4 | FBC_TIPOCONCEPTO | Texto(5) |
| 5 | FBC_CATEGORIA | Texto(50) |
| 6 | FBC_TIPO | Lógico |
| 7 | FBC_PRESUPUESTO | Blob |
| 8 | FBC_DESCRIPCIONDETALLADA | Memo |
| 9 | BASE_AUTOINCREMENT | Autoincremento |
| 10 | FBC_CUENTADEBITO | Texto(30) |
| 11 | FBC_CUENTACREDITO | Texto(30) |

## Sconvenios

0 MB · 17 campos · índices: FCV_KEYPRODUCTO, FCV_KEYCODE

| # | Campo | Tipo |
|---|---|---|
| 1 | FCV_TIPO | Lógico |
| 2 | FCV_CLIENTE | Texto(30) |
| 3 | FCV_DPTOPRODUCTO | Texto(20) |
| 4 | FCV_STATUS | Entero corto |
| 5 | FCV_ESPORCENT | Entero corto |
| 6 | FCV_PRECIODESCUENTO | Entero |
| 7 | FCV_PORCPRECIO1 | Número (moneda) |
| 8 | FCV_PORCPRECIO2 | Número (moneda) |
| 9 | FCV_PORCPRECIO3 | Número (moneda) |
| 10 | FCV_PORCPRECIO4 | Número (moneda) |
| 11 | FCV_PORCPRECIO5 | Número (moneda) |
| 12 | FCV_PORCPRECIO6 | Número (moneda) |
| 13 | FCV_FECHAINICIO | Fecha |
| 14 | FCV_FECHAFIN | Fecha |
| 15 | FCV_VISIBLE | Entero corto |
| 16 | FCV_LINEA | Entero |
| 17 | BASE_AUTOINCREMENT | Autoincremento |

## SDetallePartes

0 MB · 20 campos · índices: FDC_KEYPRODUCTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FDC_AUTOINCOPERACION | Entero |
| 2 | FDC_TIPOOPERACION | Entero |
| 3 | FDC_STATUSOPERACION | Entero |
| 4 | FDC_RANDOMITEM | Entero |
| 5 | FDC_CODEPRODUCTO | Texto(30) |
| 6 | FDC_CODEPARTE | Texto(30) |
| 7 | FDC_CANTIDAD | Número |
| 8 | FDC_CANTIDADPRODUCTO | Número |
| 9 | FDC_LINEA | Entero |
| 10 | FDC_COSTOOPERACION | Número (moneda) |
| 11 | FDC_FACTOROPERACION | Número |
| 12 | FDC_NUMEROOPERACION | Texto(20) |
| 13 | BASE_AUTOINCREMENT | Entero |
| 14 | FDC_USASERIALES | Entero corto |
| 15 | FDC_DOCUMENTOORIGEN | Texto(20) |
| 16 | FDC_TIPOOPERACIONORIGEN | Entero |
| 17 | FDC_FECHAOPERACION | Fecha |
| 18 | FDC_MONEDA | Entero |
| 19 | FDC_CLASIFICACION | Entero |
| 20 | FDC_USUARIO | Texto(30) |

## SEnsambles

0 MB · 11 campos · índices: FEN_KEYLOAD, FEN_KEYPARTE

| # | Campo | Tipo |
|---|---|---|
| 1 | FEN_CODIGO | Texto(30) |
| 2 | FEN_CODE | Autoincremento |
| 3 | FEN_CTDPLANTILLA | Número |
| 4 | FEN_CODEPARTE | Texto(30) |
| 5 | FEN_CANTIDAD | Número |
| 6 | FEN_CODEPRESENTA | Texto(30) |
| 7 | FEN_ORIGENAUTO | Entero |
| 8 | FEN_FACTORPRESENTA | Número |
| 9 | FEN_DETALLE | Memo |
| 10 | FEN_OTRO1 | Número |
| 11 | FEN_TIPORECORD | Lógico |

## SEnsamblesDetalle

0 MB · 19 campos · índices: FED_KEYPRODUCTO, FED_KEYREPORTE

| # | Campo | Tipo |
|---|---|---|
| 1 | FED_DOCUMENTO | Texto(10) |
| 2 | FED_PRODUCTO | Texto(30) |
| 3 | FED_AUTO | Autoincremento |
| 4 | FED_CODEPRINCIPAL | Texto(30) |
| 5 | FED_FECHAEMISION | Fecha |
| 6 | FED_STATUS | Lógico |
| 7 | FED_CANTIDAD | Número |
| 8 | FED_CANTIDADDESCARGA | Número |
| 9 | FED_COSTOUNITARIO | Número |
| 10 | FED_CODEPRESENTA | Texto(30) |
| 11 | FED_ORIGENAUTO | Entero |
| 12 | FED_FACTORPRESENTA | Número |
| 13 | FED_CANTIDADCIERRE | Número |
| 14 | FED_ESPRESENTA | Entero corto |
| 15 | FED_TIPOOFERTA | Entero |
| 16 | FED_RANDOMOPERACION | Entero |
| 17 | FED_EXISTENCIA | Número |
| 18 | FED_EXISTENCIADETALLE | Número |
| 19 | FED_PUESTOINV | Texto(50) |

## SEnsambleSeriales

0 MB · 9 campos · índices: FES_KEYLOAD

| # | Campo | Tipo |
|---|---|---|
| 1 | FES_DOCUMENTO | Texto(10) |
| 2 | FES_TIPO | Lógico |
| 3 | FES_SERIAL | Texto(50) |
| 4 | FES_RANDOMNUMBER | Entero |
| 5 | FES_PRODUCTO | Texto(30) |
| 6 | FES_CANTIDAD | Número |
| 7 | FES_COSTOLOTE | Número |
| 8 | FES_RANDOMLOTE | Entero |
| 9 | FES_DISPONIBLE | Número |

## SEnsamblesOrden

0 MB · 36 campos · índices: FEO_KEYSTATUS, FEO_KEYPRODUCTO, FEO_KEYLOADPRODUCTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FEO_DOCUMENTO | Texto(10) |
| 2 | FEO_FECHAEMISION | Fecha |
| 3 | FEO_FECHAENTREGA | Fecha |
| 4 | FEO_HORAEMISION | Hora |
| 5 | FEO_NOORDENCOMPRA | Texto(20) |
| 6 | FEO_CANTIDADORDEN | Número |
| 7 | FEO_CODEPRODUCTO | Texto(30) |
| 8 | FEO_STATUS | Lógico |
| 9 | FEO_NOITEMSINICIO | Entero |
| 10 | FEO_COSTOINICIAL | Número |
| 11 | FEO_OTROCOSTO1 | Número |
| 12 | FEO_OTROCOSTO1PORCENT | Número |
| 13 | FEO_OTROCOSTO2 | Número |
| 14 | FEO_OTROCOSTO2PORCENT | Número |
| 15 | FEO_OTROCOSTO3 | Número |
| 16 | FEO_OTROCOSTO3PORCENT | Número |
| 17 | FEO_DETALLE | Memo |
| 18 | FEO_USUARIO | Texto(20) |
| 19 | FEO_COMPUTERNAME | Texto(30) |
| 20 | FEO_COSTOFINAL | Número (moneda) |
| 21 | FEO_FECHACIERRE | Fecha |
| 22 | FEO_RESPONSABLE | Texto(80) |
| 23 | FEO_AUTORIZADOPOR | Texto(80) |
| 24 | FEO_PROPOSITO | Texto(80) |
| 25 | FEO_USUARIOCIERRE | Texto(10) |
| 26 | FEO_COMPUTERCIERRE | Texto(30) |
| 27 | FEO_NOITEMSFINAL | Entero |
| 28 | FEO_OTROCOSTOCIERRE1 | Número |
| 29 | FEO_OTROCOSTOCIERRE1PORCENT | Número |
| 30 | FEO_OTROCOSTOCIERRE2 | Número |
| 31 | FEO_OTROCOSTOCIERRE2PORCENT | Número |
| 32 | FEO_OTROCOSTOCIERRE3 | Número |
| 33 | FEO_OTROCOSTOCIERRE3PORCENT | Número |
| 34 | FEO_CANTIDADCIERRE | Número |
| 35 | FEO_MOTIVOANULACION | Memo |
| 36 | FEO_CLASIFICACODE | Entero |

## SEscalaDctoIVA

0 MB · 24 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FES_AUTO | Autoincremento |
| 2 | FES_ESTACION | Entero |
| 3 | FES_TIPOC | Entero |
| 4 | FES_DESDE | Número (moneda) |
| 5 | FES_HASTA | Número (moneda) |
| 6 | FES_DESCUENTO | Número (moneda) |
| 7 | FES_IVA | Entero |
| 8 | FES_BASE | Número (moneda) |
| 9 | FES_FECHA | Fecha y hora |
| 10 | FES_MONTO1 | Número (moneda) |
| 11 | FES_MONTO2 | Número (moneda) |
| 12 | FES_TIPO1 | Entero |
| 13 | FES_TIPO2 | Entero |
| 14 | FES_DETALLE | Texto(255) |
| 15 | FES_DEFAULTFACTORY | Texto(30) |
| 16 | FES_INDEXFACTORY | Texto(10) |
| 17 | FES_DEFAULBEMATECH | Texto(30) |
| 18 | FES_INDEXBEMATECH | Texto(10) |
| 19 | FES_DEFAULTVMAX | Texto(30) |
| 20 | FES_INDEXVMAX | Texto(10) |
| 21 | FES_DEFAULTEPSONNEW | Texto(30) |
| 22 | FES_INDXEPSONNEW | Texto(10) |
| 23 | FES_DEFAULTBMC | Texto(30) |
| 24 | FES_INDEXBMC | Texto(10) |

## SFormasPago

0 MB · 27 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | PG_CODE | Autoincremento |
| 2 | PG_ORIGENPAGO | Lógico |
| 3 | PG_DESCRIPCION | Texto(60) |
| 4 | PG_MAXIMO | Número |
| 5 | PG_MINIMO | Número |
| 6 | PG_UNICO | Entero corto |
| 7 | PG_USUARIO | Entero corto |
| 8 | PG_PUNTOVENTA | Entero corto |
| 9 | PG_CLAVEAUTORIZA | Entero corto |
| 10 | PG_TRANSACCIONES | Entero corto |
| 11 | PG_STRINGVENTAS | Texto(60) |
| 12 | PG_STRINGCOMPRAS | Texto(60) |
| 13 | PG_STRINGCUENTAS | Texto(60) |
| 14 | PG_MONEDA | Texto(20) |
| 15 | PG_MONEDATIPO | Lógico |
| 16 | PG_MONEDAFACTOR | Número |
| 17 | PG_MONEDAMODO | Lógico |
| 18 | PG_BANCODESTINO | Texto(60) |
| 19 | PG_IMPUESTO | Número |
| 20 | PG_IMPUESTOVENTAS | Entero corto |
| 21 | PG_IMPUESTOCOMPRAS | Entero corto |
| 22 | PG_IGTF | Entero |
| 23 | PG_MEGASOFT | Entero corto |
| 24 | PG_CODEMEGASOFT | Texto(10) |
| 25 | PG_MEGASOFTZELLE | Entero corto |
| 26 | PG_CODEIMPRENTADIGITAL | Texto(10) |
| 27 | PG_INDEXFISCAL | Lógico |

## SFormasPagoFlag

0 MB · 9 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FPF_MODULOORIGEN | Lógico |
| 2 | FPF_CODE | Texto(30) |
| 3 | FPF_TIPO | Lógico |
| 4 | FPF_CODEBANCO | Texto(30) |
| 5 | FPF_REFERENCIA | Texto(50) |
| 6 | FPF_FECHA | Fecha |
| 7 | FPF_TIPODOC | Lógico |
| 8 | FPF_NODOCUMENTOORIGEN | Texto(20) |
| 9 | FPF_CODECLIENTE | Texto(20) |

## SGuiaDespacho

0 MB · 18 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FCG_DOCUMENTO | Texto(30) |
| 2 | FCG_AUTO | Autoincremento |
| 3 | FCG_EMISION | Fecha |
| 4 | FCG_CIERRE | Fecha |
| 5 | FCG_TIMEDOCUMENTO | Hora |
| 6 | FCG_STATUS | Entero |
| 7 | FCG_VENDEDOR | Texto(30) |
| 8 | FCG_ZONA | Texto(30) |
| 9 | FCG_DEPOSITO | Texto(10) |
| 10 | FCG_SERIE | Texto(20) |
| 11 | FCG_COMENTARIO | Memo |
| 12 | FCG_ELABORADO | Texto(100) |
| 13 | FCG_APROBADO | Texto(100) |
| 14 | FCG_DETALLE | Memo |
| 15 | FCG_DIRECCION | Lógico |
| 16 | FCG_USER | Texto(30) |
| 17 | FCG_MACHINENAME | Texto(250) |
| 18 | FCG_PESOGUIA | Número |

## SGuiaDespachoDetalle

0 MB · 17 campos · índices: FGD_KEYCLIENTE, FGD_KEYFACTURA, FGD_KEYAUTOINC

| # | Campo | Tipo |
|---|---|---|
| 1 | FGD_TIPO | Lógico |
| 2 | FGD_CODIGO | Texto(10) |
| 3 | FGD_AUTOINCREMENT | Autoincremento |
| 4 | FGD_NOFACTURA | Texto(10) |
| 5 | FGD_SERIEFACTURA | Texto(30) |
| 6 | FGD_AUTOOPERACION | Entero |
| 7 | FGD_CLIENTE | Texto(100) |
| 8 | FGD_CODECLIENTE | Texto(30) |
| 9 | FGD_FECHAFACTURA | Fecha |
| 10 | FGD_FECHAGUIA | Fecha |
| 11 | FGD_NOITEMS | Entero |
| 12 | FGD_MONTOFACTURA | Número (moneda) |
| 13 | FGD_FECHARECIBIDO | Fecha |
| 14 | FGD_HORARECIBIDO | Texto(20) |
| 15 | FGD_RECIBIDOPOR | Texto(250) |
| 16 | FGD_COMENTARIO | Memo |
| 17 | FGD_DIRECTORIO | Texto(250) |

## SGuiaDespachoProductos

0 MB · 14 campos · índices: FGP_KEYPRODUCTO, FGP_KEYFACTURA, FGP_KEYENTREGA, FGP_KEYAUTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FGP_NOGUIA | Texto(10) |
| 2 | FGP_NOFACTURA | Texto(10) |
| 3 | FGP_NOSERIE | Texto(30) |
| 4 | FGP_AUTOOPERACION | Autoincremento |
| 5 | FGP_PRODUCTO | Texto(30) |
| 6 | FGP_PRODUCTONAME | Texto(200) |
| 7 | FGP_PRODUCTOAUTO | Entero |
| 8 | FGP_TIPO | Lógico |
| 9 | FGP_MARCADO | Entero corto |
| 10 | FGP_CANTIDAD | Número |
| 11 | FGP_CANTIDADORDEN | Número |
| 12 | FGP_CANTIDADENTREGA | Número |
| 13 | FGP_ENTREGAUTOINCREMENT | Entero |
| 14 | FGP_PRESENTACION | Texto(50) |

## SHistoricoCliente

0 MB · 15 campos · índices: FHC_KEYLOAD, FHC_KEYPRODUCTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FHC_Tipo | Lógico |
| 2 | FHC_CODEPRODUCTO | Texto(30) |
| 3 | FHC_CODCLIENTE | Texto(30) |
| 4 | FHC_FECHAVENTA | Fecha y hora |
| 5 | FHC_DOCUMENTO | Texto(15) |
| 6 | FHC_ULTCANTIDAD | Número (moneda) |
| 7 | FHC_PRECIOSINIMPUESTO | Número (moneda) |
| 8 | FHC_PRECIOCONIMPUESTO | Número (moneda) |
| 9 | FHC_MONEDAOP | Entero |
| 10 | FHC_FACTORCAMBIO | Número (moneda) |
| 11 | BASE_AUTOINCREMENT | Autoincremento |
| 12 | FHC_PREFIXINVENTARIO | Texto(30) |
| 13 | FHC_DESCUENTO | Número (moneda) |
| 14 | FHC_OFERTADESCRIPCION | Texto(30) |
| 15 | FHC_BLOBPAGOS | Blob |

## SIGTF

0 MB · 10 campos · índices: FITF_KEYFECHA

| # | Campo | Tipo |
|---|---|---|
| 1 | FITF_AUTOCODE | Autoincremento |
| 2 | FITF_ORIGEN | Lógico |
| 3 | FITF_FECHAEMISION | Fecha |
| 4 | FITF_FECHADECLARACION | Fecha |
| 5 | FITF_DOCUMENTO | Texto(30) |
| 6 | FITF_TIPODOCUMENTO | Lógico |
| 7 | FITF_PROVEEDOR | Texto(30) |
| 8 | FITF_BASEIMPONIBLE | Número (moneda) |
| 9 | FITF_CONCEPTO | Texto(250) |
| 10 | FITF_CAJAORIGEN | Texto(10) |

## SInstitucion

0 MB · 10 campos · índices: FIF_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FIF_CODIGO | Autoincremento |
| 2 | FIF_DESCRIPCION | Texto(50) |
| 3 | FIF_BANCOEQUIVALENTE | Texto(50) |
| 4 | FIF_COMISION | Número (moneda) |
| 5 | FIF_TELEFONOS | Texto(60) |
| 6 | FIF_TELEFONOSCONFORMACION | Texto(100) |
| 7 | FIF_DIRECCION | Memo |
| 8 | FIF_WEBSITE | Texto(60) |
| 9 | FIF_EMAIL | Texto(60) |
| 10 | FIF_LOGO | Gráfico |

## Sinvlote

0 MB · 30 campos · índices: FL_KEYLOAD

| # | Campo | Tipo |
|---|---|---|
| 1 | FL_CODIGO | Texto(30) |
| 2 | FL_LOTE | Texto(50) |
| 3 | FL_RANDOM | Entero |
| 4 | FL_CORRELATIVO | Autoincremento |
| 5 | FL_FECHA | Fecha |
| 6 | FL_VENCIMIENTO | Fecha |
| 7 | FL_COSTO | Número (moneda) |
| 8 | FL_PRECIO | Número (moneda) |
| 9 | FL_OFERTA | Número (moneda) |
| 10 | FL_INICIOOFERTA | Fecha |
| 11 | FL_FINOFERTA | Fecha |
| 12 | FL_NAMEOFERTA | Texto(20) |
| 13 | FL_EXISTENCIA | Decimal (BCD) |
| 14 | FL_PUESTO | Texto(30) |
| 15 | FL_TIPO | Entero |
| 16 | FL_COSTOIMPORTADO | Número (moneda) |
| 17 | FL_UTILIDADIMPORTADO | Número (moneda) |
| 18 | FL_PRECIOIMPORTADO | Número (moneda) |
| 19 | FL_PORCENTUTILIDADIMP | Entero corto |
| 20 | FL_PORCENTUTILIDAD | Entero corto |
| 21 | FL_MONTOIMPUESTO1 | Número (moneda) |
| 22 | FL_MONTOIMPUESTO2 | Número (moneda) |
| 23 | FL_PRECIOSINIMPUESTO | Número (moneda) |
| 24 | FL_UTILIDAD | Número (moneda) |
| 25 | FL_TIPOROUND | Entero |
| 26 | FL_VISIBLE | Entero corto |
| 27 | FL_IMPUESTO1VISIBLE | Entero corto |
| 28 | FL_IMPUESTO2VISIBLE | Entero corto |
| 29 | FL_STATUS | Entero corto |
| 30 | BASE_AUTOINCREMENT | Autoincremento |

## SInvOferta

0 MB · 36 campos · índices: FO_KEYLOAD, FO_KEYTIPO

| # | Campo | Tipo |
|---|---|---|
| 1 | FO_CODE | Autoincremento |
| 2 | FO_PRODUCTO | Texto(50) |
| 3 | FO_DESCRIPCION | Texto(50) |
| 4 | FO_PRECIODESC | Número (moneda) |
| 5 | FO_MTOIMPUESTO1 | Número (moneda) |
| 6 | FO_MTOIMPUESTO2 | Número (moneda) |
| 7 | FO_MTOTOTAL | Número (moneda) |
| 8 | FO_TIPOOFERTA | Entero |
| 9 | FO_TIPOROUND | Entero |
| 10 | FO_UNDDESCARGA | Número (moneda) |
| 11 | FO_FECHAINICIO | Fecha |
| 12 | FO_FECHAFINAL | Fecha |
| 13 | FO_HORAINICIO | Hora |
| 14 | FO_INICIOPM | Entero |
| 15 | FO_HORAFINAL | Hora |
| 16 | FO_FINALPM | Entero |
| 17 | FO_DIASSEMANAOFERTA | Entero |
| 18 | FO_TIPO | Entero |
| 19 | FO_VISIBLE | Entero corto |
| 20 | FO_PORCENTCHAR | Entero corto |
| 21 | FO_TIPOPRECIO | Entero |
| 22 | FO_UNICAOFERTAPRESENTACION | Entero corto |
| 23 | FO_SOURCEIMP1 | Texto(20) |
| 24 | FO_SOURCEIMP1VISIBLE | Entero corto |
| 25 | FO_SOURCEIMP2 | Texto(20) |
| 26 | FO_SOURCEIMP2VISIBLE | Entero corto |
| 27 | FO_STATUS | Entero corto |
| 28 | FO_COMISION | Número (moneda) |
| 29 | FO_COMISIONPORCENT | Entero corto |
| 30 | FO_LINEA | Entero |
| 31 | FO_CANTIDADLIMITADA | Número |
| 32 | FO_CANTIDADVENDIDA | Número |
| 33 | BASE_AUTOINCREMENT | Autoincremento |
| 34 | FO_CODIGOUNICO | Texto(40) |
| 35 | FO_UNICOPUNTOVENTA | Entero corto |
| 36 | FO_FACTORPRECIO | Número |

## SMensajeria

0 MB · 19 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FMSG_CODE | Autoincremento |
| 2 | FMSG_DESCRIPCION | Texto(60) |
| 3 | FMSG_TEXT | Memo |
| 4 | FMSG_TIPO | Lógico |
| 5 | FMSG_DESTINOS | Texto(10) |
| 6 | FMSG_FILTRODESDE | Texto(30) |
| 7 | FMSG_FILTROHASTA | Texto(30) |
| 8 | FMSG_FILTROSTATUS | Lógico |
| 9 | FMSG_FILTROVENDEDOR | Texto(30) |
| 10 | FMSG_FILTROCOBRADOR | Texto(30) |
| 11 | FMSG_FILTROZONA | Texto(30) |
| 12 | FMSG_FILTROANIVERSARIO | Entero corto |
| 13 | FMSG_FILTROTIPOOPERACION | Texto(10) |
| 14 | FMSG_FILTROINCLUDECUENTAS | Entero corto |
| 15 | FMSG_FILTROTIPOCUENTAS | Lógico |
| 16 | FMSG_ENCABEZADOMSG | Texto(60) |
| 17 | FMSG_PIEPAGINAMSG | Texto(60) |
| 18 | FMSG_DIASENVIO | Entero |
| 19 | FMSG_DIASVENCIMIENTO | Entero |

## SMensajeriaDet

0 MB · 3 campos · índices: FGD_KEYMENSAJE

| # | Campo | Tipo |
|---|---|---|
| 1 | FGD_CODE | Autoincremento |
| 2 | FGD_CODEMSG | Entero |
| 3 | FGD_TELEFONO | Texto(20) |

## SMensajeriaMov

0 MB · 12 campos · índices: FSMS_KEYBENEFICIARIO, FSMS_KEYSTATUS, FSMS_KEYDELETE, FSMS_KEYMENSAJE

| # | Campo | Tipo |
|---|---|---|
| 1 | FSMS_ORIGENMENSAJE | Lógico |
| 2 | FSMS_STATUSMENSAJE | Lógico |
| 3 | FSMS_CODEAUTO | Autoincremento |
| 4 | FSMS_CODEMENSAJE | Entero |
| 5 | FSMS_FECHAMENSAJE | Fecha |
| 6 | FSMS_HORAMENSAJE | Hora |
| 7 | FSMS_FECHAENVIO | Fecha |
| 8 | FSMS_TEXTOMENSAJE | Memo |
| 9 | FSMS_CODEBENEFICIARIO | Texto(30) |
| 10 | FSMS_TELEFONODESTINO | Texto(15) |
| 11 | FSMS_USUARIOMSG | Texto(40) |
| 12 | FSMS_EQUIPO | Texto(40) |

## Smoneda

0 MB · 13 campos · índices: FM_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FM_CODE | Autoincremento |
| 2 | FM_DESCRIPCION | Texto(50) |
| 3 | FM_STATUS | Entero corto |
| 4 | FM_TIPO | Lógico |
| 5 | FM_SIMBOLO | Texto(20) |
| 6 | FM_FACTOR | Número |
| 7 | FM_LASTUPDATE | Fecha y hora |
| 8 | FM_TIPOUPDATE | Entero |
| 9 | FM_MAYORCOTIZACION | Número (moneda) |
| 10 | FM_MENORCOTIZACION | Número (moneda) |
| 11 | FM_LASTFACTOR | Número (moneda) |
| 12 | BASE_AUTOINCREMENT | Autoincremento |
| 13 | FM_CODEISO | Texto(20) |

## SOperacionInvCargos

0 MB · 8 campos · índices: FTII_KEYDOCUMENTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FTII_AUTO | Autoincremento |
| 2 | FTII_OPERACIONAUTO | Entero |
| 3 | FTII_CODEIMPUESTO | Entero |
| 4 | FTII_CODEALICUOTA | Entero |
| 5 | FTII_CTDITEMSCARGO | Entero |
| 6 | FTII_BASECARGO | Número |
| 7 | FTII_ALICUOTACARGO | Número |
| 8 | FTII_MONTOCARGO | Número |

## SOrdenesPago

0 MB · 17 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FOP_DOCUMENTO | Texto(30) |
| 2 | FOP_FECHA | Fecha |
| 3 | FOP_HORA | Hora |
| 4 | FOP_STATUS | Lógico |
| 5 | FOP_PROVEEDOR | Texto(30) |
| 6 | FOP_DESCRIPCION | Texto(250) |
| 7 | FOP_DETALLE | Memo |
| 8 | FOP_MONTO | Número (moneda) |
| 9 | FOP_CHEQUE | Fecha |
| 10 | FOP_ELABORADO | Texto(250) |
| 11 | FOP_APROBADO | Texto(250) |
| 12 | FOP_USUARIO | Texto(30) |
| 13 | FOP_MACHINENAME | Texto(250) |
| 14 | FOP_MONEDAORDEN | Entero |
| 15 | BASE_AUTOINCREMENT | Autoincremento |
| 16 | FOP_CLASIFICACION | Entero |
| 17 | FOP_CTOCOSTO | Texto(30) |

## SOrdenPagoCuentas

0 MB · 27 campos · índices: FE_KEYFECHA, FE_KEYDIFERIDO, FE_KEYDELETE, FE_KEYLOAD, FE_KEYREPORT

| # | Campo | Tipo |
|---|---|---|
| 1 | FE_CODE | Autoincremento |
| 2 | FE_CODECUENTA | Texto(30) |
| 3 | FE_BANCOORIGEN | Texto(30) |
| 4 | FE_TIPOOPERACION | Lógico |
| 5 | FE_TIPOTRANSACCION | Lógico |
| 6 | FE_VISIBLE | Entero corto |
| 7 | FE_OPERACIONAUTOINC | Entero |
| 8 | FE_VENTAAUTOINCREMENT | Entero |
| 9 | FE_POSARRAYVENTA | Entero |
| 10 | FE_DOCUMENTO | Texto(20) |
| 11 | FE_MONTO | Número (moneda) |
| 12 | FE_MONTOIMPUESTO | Número (moneda) |
| 13 | FE_MONTOCOMISION | Número (moneda) |
| 14 | FE_FECHA | Fecha |
| 15 | FE_FECHAMOVIMIENTO | Fecha |
| 16 | FE_STATUS | Lógico |
| 17 | FE_DIFERIDO | Entero corto |
| 18 | FE_CODECLIENTE | Texto(30) |
| 19 | FE_NOLINEA | Entero |
| 20 | BASE_AUTOINCREMENT | Autoincremento |
| 21 | FE_AUXILIAR | Texto(30) |
| 22 | FE_CTOCOSTO | Texto(30) |
| 23 | FE_MTOBASE | Número (moneda) |
| 24 | FE_DESCRIPCIONCOMPROBANTE | Memo |
| 25 | FE_ESNOTA | Entero corto |
| 26 | FE_ESDEBITOBANCARIO | Entero corto |
| 27 | FE_MTOEFECTIVO | Número (moneda) |

## SOrdenPagoDetalle

0 MB · 17 campos · índices: FDO_KEYDELETE

| # | Campo | Tipo |
|---|---|---|
| 1 | FDO_CODIGO | Texto(30) |
| 2 | FDO_AUTOINC | Autoincremento |
| 3 | FDO_TIPODOCUMENTO | Entero |
| 4 | FDO_NUMERODOC | Texto(30) |
| 5 | FDO_DETALLEDOC | Texto(250) |
| 6 | FDO_MONTOORIGINAL | Número (moneda) |
| 7 | FDO_SALDOORIGINAL | Número (moneda) |
| 8 | FDO_OPERACIONAUTO | Entero |
| 9 | FDO_MONTOPAGO | Número (moneda) |
| 10 | FDO_DESCUENTOMONTO | Número (moneda) |
| 11 | FDO_DESCUENTODETALLE | Texto(250) |
| 12 | FDO_DESCUENTOCLASIFICA | Entero |
| 13 | FDO_INTMORAMONTO | Número (moneda) |
| 14 | FDO_INTMORADETALLE | Texto(250) |
| 15 | FDO_INTMORACLASIFICA | Entero |
| 16 | FDO_EMISION | Fecha |
| 17 | FDO_VENCIMIENTO | Fecha |

## SOrdenPagoRetencion

0 MB · 13 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FCR_CODIGO | Texto(10) |
| 2 | FCR_OPERACIONAUTO | Entero |
| 3 | FCR_LINEA | Entero |
| 4 | FCR_CLASIFICACION | Entero |
| 5 | FCR_DETALLE | Memo |
| 6 | FCR_PORCENTRETENCION | Entero corto |
| 7 | FCR_RETENCIONBASE | Número (moneda) |
| 8 | FCR_RETENCIONMONTO | Número (moneda) |
| 9 | FCR_RETENCIONPORCENT | Número (moneda) |
| 10 | FCR_ESRETENCION | Entero corto |
| 11 | FCR_RETENCIONSUSTRAENDO | Número (moneda) |
| 12 | FCR_REFERENCIA | Texto(20) |
| 13 | FCR_CODERETENCION | Texto(10) |

## Spagosfijos

0 MB · 9 campos · índices: FBF_KEYBENEFICIARIO

| # | Campo | Tipo |
|---|---|---|
| 1 | FBF_TIPO | Lógico |
| 2 | FBF_PROXIMOPAGO | Fecha y hora |
| 3 | FBF_STATUS | Entero corto |
| 4 | FBF_BENEFICIARIO | Texto(80) |
| 5 | FBF_CONCEPTO | Texto(20) |
| 6 | FBF_MONTO | Número (moneda) |
| 7 | FBF_BANCO | Texto(20) |
| 8 | FBF_ULTIMAFECHAPAGO | Fecha y hora |
| 9 | FBF_FRECUENCIADEPAGO | Lógico |

## SPERFILES

0 MB · 4 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | Nombre | Texto(40) |
| 2 | Code | Autoincremento |
| 3 | Descripcion | Texto(40) |
| 4 | Ubicacion | Texto(40) |

## SPlanillaCobro

0 MB · 12 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FOP_DOCUMENTO | Texto(30) |
| 2 | FOP_FECHA | Fecha |
| 3 | FOP_FECHAHASTA | Fecha |
| 4 | FOP_HORA | Hora |
| 5 | FOP_STATUS | Lógico |
| 6 | FOP_ZONA | Texto(30) |
| 7 | FOP_VENDEDOR | Texto(30) |
| 8 | FOP_COBRADOR | Texto(30) |
| 9 | FOP_APROBADO | Texto(250) |
| 10 | FOP_USUARIO | Texto(30) |
| 11 | FOP_MACHINENAME | Texto(250) |
| 12 | BASE_AUTOINCREMENT | Autoincremento |

## SPlanillaCobroDetalle

0 MB · 12 campos · índices: FPC_KEYDELETE

| # | Campo | Tipo |
|---|---|---|
| 1 | FPC_CODIGO | Texto(30) |
| 2 | FPC_OPERACIONAUTO | Entero |
| 3 | FPC_AUTOINC | Autoincremento |
| 4 | FPC_DETALLEAUTO | Entero |
| 5 | FPC_TIPODOCUMENTO | Entero |
| 6 | FPC_NUMERODOC | Texto(30) |
| 7 | FPC_DETALLEDOC | Texto(250) |
| 8 | FPC_MONTOORIGINAL | Número (moneda) |
| 9 | FPC_SALDOORIGINAL | Número (moneda) |
| 10 | FPC_CLIENTECODE | Texto(30) |
| 11 | FPC_CLIENTENAME | Texto(100) |
| 12 | FPC_VENCIMIENTO | Fecha |

## SPlantillaVentas

0 MB · 10 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FPV_CODIGO | Texto(30) |
| 2 | FPV_DESCRIPCION | Texto(80) |
| 3 | FPV_STATUS | Entero corto |
| 4 | FPV_DESCRIPCIONDETALLADA | Memo |
| 5 | FPV_FECHAINICIO | Fecha |
| 6 | FPV_FECHAFINAL | Fecha |
| 7 | FPV_COMISION | Número (moneda) |
| 8 | FPV_COMISIONPORCENT | Entero corto |
| 9 | FPV_COSTOS | Blob |
| 10 | FPV_TIPOUPDATE | Lógico |

## SPlantillaVentasDetalle

0 MB · 8 campos · índices: FDP_KEYPRODUCTO

| # | Campo | Tipo |
|---|---|---|
| 1 | FPD_CODIGO | Texto(30) |
| 2 | FPD_AUTO | Autoincremento |
| 3 | FDP_CODEPRODUCTO | Texto(30) |
| 4 | FDP_CANTIDAD | Número (moneda) |
| 5 | FDP_COSTOS | Blob |
| 6 | FDP_CODEPRESENTA | Texto(30) |
| 7 | FDP_ORIGENAUTO | Entero |
| 8 | FDP_FACTORPRESENTA | Número |

## Starjetas

0 MB · 12 campos · índices: FTJ_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FTJ_CODIGO | Autoincremento |
| 2 | FTJ_TIPO | Lógico |
| 3 | FTJ_DESCRIPCION | Texto(40) |
| 4 | FTJ_STATUS | Entero corto |
| 5 | FTJ_IMAGEN | Gráfico |
| 6 | FTJ_RETENCION | Decimal (BCD) |
| 7 | FTJ_TABLADEIMPUESTO | Blob |
| 8 | FTJ_DIFERIMIENTO | Entero |
| 9 | FTJ_FLAGULTOPERACION | Entero corto |
| 10 | FTJ_USADO | Entero corto |
| 11 | FTJ_MONEDA | Texto(30) |
| 12 | BASE_AUTOINCREMENT | Autoincremento |

## STipoRetencion

0 MB · 11 campos · índices: FRET_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FRET_CODIGO | Autoincremento |
| 2 | FRET_DESCRIPCION | Texto(100) |
| 3 | FRET_CORRELATIVO | Entero |
| 4 | FRET_ACTIVARCORRELATIVO | Entero corto |
| 5 | FRET_FORMATOIMPRESION | Texto(255) |
| 6 | FRET_CTACOMPRAS | Texto(50) |
| 7 | FRET_CTAVTAS | Texto(50) |
| 8 | FRET_READONLY | Entero corto |
| 9 | FRET_CORRELATIVOCXP | Entero |
| 10 | FRET_ACTIVARCORRELATIVOCXP | Entero corto |
| 11 | FRET_FORMATOIMPRESIONCXP | Texto(255) |

## STipoRetencionDetalle

0 MB · 10 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FRETD_CODIGO | Entero |
| 2 | FRETD_PERSONA | Entero |
| 3 | FRETD_PORCENTAJE | Número |
| 4 | FRETD_BASE | Número |
| 5 | FRETD_MAYORQUE | Número |
| 6 | FRETD_SUSTRAENDO | Número |
| 7 | FRETD_TIPOSUSTRAENDO | Lógico |
| 8 | FRETD_CODECLASIFICA | Entero |
| 9 | FRETD_REFERENCIA | Texto(25) |
| 10 | FRETD_TABLARETENCION | Blob |

## Stransclieprov

0 MB · 6 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FTC_TIPO | Lógico |
| 2 | FTC_CODIGO | Texto(30) |
| 3 | FTC_NUMERO | Texto(20) |
| 4 | FTC_FECHA | Fecha y hora |
| 5 | FTC_MONTO | Número (moneda) |
| 6 | BASE_AUTOINCREMENT | Autoincremento |

## SUsersFlag

0 MB · 3 campos

| # | Campo | Tipo |
|---|---|---|
| 1 | FU_CODEUSER | Texto(50) |
| 2 | FU_TIPO | Texto(10) |
| 3 | FU_CODE | Texto(10) |

## Svendedores

0 MB · 66 campos · índices: FV_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FV_CODIGO | Texto(30) |
| 2 | FV_DESCRIPCION | Texto(50) |
| 3 | FV_STATUS | Entero corto |
| 4 | FV_CLASIFICACION | Entero corto |
| 5 | FV_CLAVE | Texto(20) |
| 6 | FV_TIPO | Lógico |
| 7 | FV_DESCRIPCIONDETALLADA | Memo |
| 8 | FV_DIRECCION | Memo |
| 9 | FV_TELEFONOS | Texto(40) |
| 10 | FV_EMAIL | Texto(40) |
| 11 | FV_TIENEPRECIO | Entero corto |
| 12 | FV_TIENEVENTA | Entero corto |
| 13 | FV_TIENECOBRO | Entero corto |
| 14 | FV_TIENETABLAUTILIDAD | Entero corto |
| 15 | FV_TIENECATEGORIA | Entero corto |
| 16 | FV_FLAGTABLAUTILIDAD | Entero corto |
| 17 | FV_TIENETOLERANCIA | Entero corto |
| 18 | FV_FLAGTOLERANCIA | Entero corto |
| 19 | FV_INDEXPORCENT | Entero |
| 20 | FV_COMISIONVTA1 | Número (moneda) |
| 21 | FV_COMISIONVTA2 | Número (moneda) |
| 22 | FV_COMISIONVTA3 | Número (moneda) |
| 23 | FV_COMISIONVTA4 | Número (moneda) |
| 24 | FV_COMISIONVTA5 | Número (moneda) |
| 25 | FV_COMISIONVTA6 | Número (moneda) |
| 26 | FV_COMISIONVTAMIN | Número (moneda) |
| 27 | FV_COMISIONCOB1 | Número (moneda) |
| 28 | FV_COMISIONCOB2 | Número (moneda) |
| 29 | FV_COMISIONCOB3 | Número (moneda) |
| 30 | FV_COMISIONCOB4 | Número (moneda) |
| 31 | FV_COMISIONCOB5 | Número (moneda) |
| 32 | FV_COMISIONCOB6 | Número (moneda) |
| 33 | FV_COMISIONCOBMIN | Número (moneda) |
| 34 | FV_TOLERANCIA | Blob |
| 35 | FV_TABLACOMVOLUMEN | Blob |
| 36 | FV_TABLATOLERANCIA | Blob |
| 37 | FV_TABLAUTILIDAD | Blob |
| 38 | FV_ZONAVENTA | Texto(50) |
| 39 | FV_SUPERVISOR | Entero corto |
| 40 | FV_GRUPO | Texto(50) |
| 41 | BASE_AUTOINCREMENT | Autoincremento |
| 42 | FV_SERIE | Texto(20) |
| 43 | FV_MSGTEXTO1 | Texto(20) |
| 44 | FV_MSGTEXTO2 | Texto(20) |
| 45 | FV_MSGTEXTO3 | Texto(20) |
| 46 | FV_MSGTEXTO4 | Texto(20) |
| 47 | FV_MSGTEXTO5 | Texto(20) |
| 48 | FV_CODENOMINA | Texto(30) |
| 49 | FV_PATHNOMINA | Texto(250) |
| 50 | FV_INTEGRANTE | Texto(30) |
| 51 | FV_CONSTANTECOM | Texto(30) |
| 52 | FV_PORCENTMETAUP | Número (moneda) |
| 53 | FV_PORCENTMETADOWN | Número (moneda) |
| 54 | FV_METAVENTAS1 | Número (moneda) |
| 55 | FV_METAVENTAS2 | Número (moneda) |
| 56 | FV_METAVENTAS3 | Número (moneda) |
| 57 | FV_METAVENTAS4 | Número (moneda) |
| 58 | FV_METAVENTAS5 | Número (moneda) |
| 59 | FV_METAVENTAS6 | Número (moneda) |
| 60 | FV_METAVENTAS7 | Número (moneda) |
| 61 | FV_METAVENTAS8 | Número (moneda) |
| 62 | FV_METAVENTAS9 | Número (moneda) |
| 63 | FV_METAVENTAS10 | Número (moneda) |
| 64 | FV_METAVENTAS11 | Número (moneda) |
| 65 | FV_METAVENTAS12 | Número (moneda) |
| 66 | FV_PORCENTSVENTA | Número (moneda) |

## Szonas

0 MB · 7 campos · índices: FZ_KEYDESCRIPCION

| # | Campo | Tipo |
|---|---|---|
| 1 | FZ_CODIGO | Texto(20) |
| 2 | FZ_DESCRIPCION | Texto(40) |
| 3 | FZ_STATUS | Entero corto |
| 4 | FZ_TIPO | Lógico |
| 5 | FZ_DESCRIPCIONDETALLADA | Memo |
| 6 | FZ_NROCLIENTES | Entero |
| 7 | BASE_AUTOINCREMENT | Autoincremento |


export enum tipoDocumentoSerieFolioEnum {
    Factura,
    NotaCredito,
    NotaCargo,
    Cotizacion
}

export const TIPOS_DOCUMENTO_SERIE_FOLIO = [
    { etiqueta: 'Factura', valor: tipoDocumentoSerieFolioEnum.Factura },
    { etiqueta: 'Nota de crédito', valor: tipoDocumentoSerieFolioEnum.NotaCredito },
    { etiqueta: 'Nota de cargo', valor: tipoDocumentoSerieFolioEnum.NotaCargo },
    { etiqueta: 'Cotización', valor: tipoDocumentoSerieFolioEnum.Cotizacion }
];
export interface IDocumentoRelacionadoCfdi {
    id: string;
    idDocumentoOrigen: string;
    idDocumentoRelacionado: string;
    idTipoRelacionCfdiSat: string;
}

export interface IDocumentoRelacionadoCfdiDetalle extends IDocumentoRelacionadoCfdi {
    folioRelacionado: string;
    serieRelacionado: string;
    uuidRelacionado: string | null;
    tipoRelacionCfdiSat: string;
    descripcionTipoRelacionSat?: string | null;
}

export interface ICrearRelacionDocumentoCfdi {
    idDocumentoRelacionado: string;
    idTipoRelacionCfdiSat: string;
}

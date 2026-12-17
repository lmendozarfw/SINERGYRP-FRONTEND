export interface IDocumentoRelacionadoCxc {
    id: string;
    idDocumentoOrigen: string;
    idDocumentoRelacionado: string;
    tipoRelacion: string;
    importeRelacionado?: number | null;
    observaciones?: string | null;
    creadoEn: Date;
}

export interface IDocumentoRelacionadoCxcDetalle extends IDocumentoRelacionadoCxc {
    folioRelacionado: string;
    serieRelacionado: string;
    tipoDocumentoRelacionado: string;
    fechaDocumentoRelacionado: Date | null;
    importeDocumentoRelacionado: number | null;
    estadoDocumentoRelacionado: string;
}

export interface ICrearRelacionDocumentoCxc {
    idDocumentoRelacionado: string;
    tipoRelacion: string;
    importeRelacionado?: number | null;
    observaciones?: string | null;
}

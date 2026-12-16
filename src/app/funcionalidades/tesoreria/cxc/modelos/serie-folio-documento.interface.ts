import { tipoDocumentoSerieFolioEnum } from "../enums";

/** Respuesta del API para una serie/folio. */
export interface ISerieFolio {
    id: number;
    idOrganizacion: number;
    idUnidadNegocio: number;
    tipoDocumento: tipoDocumentoSerieFolioEnum;
    serie: string;
    siguienteFolio: number;
    activo: boolean;
}

/** Modelo del formulario en UI. */
export interface ISerieFolioRegistro {
    idUnidadNegocio: number | null;
    tipoDocumento: tipoDocumentoSerieFolioEnum | null;
    serie: string;
    siguienteFolio: number | null;
    activo: boolean;
}

/** Opción para selector de series/folios. */
export interface ISerieFolioSelector {
    id: number;
    etiqueta: string;
}

export const SERIE_FOLIO_VACIO: ISerieFolioRegistro = {
    idUnidadNegocio: null,
    tipoDocumento: null,
    serie: '',
    siguienteFolio: 1,
    activo: true
};

/** Payload para crear una serie/folio. */
export interface ICrearSerieFolio {
    idUnidadNegocio: number;
    tipoDocumento: tipoDocumentoSerieFolioEnum;
    serie: string;
    siguienteFolio: number;
}

/** Payload para actualizar una serie/folio. */
export interface IActualizarSerieFolio {
    idUnidadNegocio: number;
    tipoDocumento: tipoDocumentoSerieFolioEnum;
    serie: string;
    siguienteFolio: number;
}

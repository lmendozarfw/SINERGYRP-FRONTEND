import { FieldTree } from "@angular/forms/signals";
import { tipoDocumentoSerieFolioEnum } from "../enums";

export interface ISerieFolio {
    idUnidadNegocio: number | null;
    tipoDocumento: tipoDocumentoSerieFolioEnum | null;
    serie: string;
    siguienteFolio: number | null;
    activo: boolean;
}

export interface ISerieFolioRegistro extends ISerieFolio{
    id: number;
    idOrganizacion: number;
}

export interface ISerieFolioSelector {
    id: number;
    etiqueta: string;
}

export const SERIE_FOLIO_VACIO: ISerieFolio = {
    idUnidadNegocio: null,
    tipoDocumento: null,
    serie: '',
    siguienteFolio: 1,
    activo: true
};

export interface IFilaSerieFolio extends ISerieFolio {
    id: number;
    formulario: FieldTree<ISerieFolio>;
}

export interface IFilaVistaSerieFolio extends IFilaSerieFolio {
    esNueva: boolean;
}

export interface ICrearSerieFolio {
    idUnidadNegocio: number;
    tipoDocumento: tipoDocumentoSerieFolioEnum;
    serie: string;
    siguienteFolio: number;
}

export interface IActualizarSerieFolio {
    idUnidadNegocio: number;
    tipoDocumento: tipoDocumentoSerieFolioEnum;
    serie: string;
    siguienteFolio: number;
}
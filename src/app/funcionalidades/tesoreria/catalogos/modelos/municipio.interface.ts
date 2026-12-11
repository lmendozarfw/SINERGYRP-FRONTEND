import { FieldTree } from "@angular/forms/signals";

export interface IMunicipio {
    id?: number;
    idEstado: number | null;
    codigo: string;
    nombre: string;
}

export const MUNICIPIO_VACIO: IMunicipio = {
    idEstado: null,
    codigo: '',
    nombre: '',
};

export interface IMunicipioRegistro extends IMunicipio {
    id: number;
}

export interface IMunicipioSelector {
    id: number;
    nombre: string;
}

export interface ICrearMunicipio {
    idEstado: number | null;
    codigo: string;
    nombre: string;
}

export interface IActualizarMunicipio {
    idEstado: number | null;
    codigo: string;
    nombre: string;
}

export interface IFilaMunicipio extends IMunicipioRegistro {
    formulario: FieldTree<IMunicipio>;
}

export interface IFilaVistaMunicipio extends IFilaMunicipio {
    esNueva: boolean;
}
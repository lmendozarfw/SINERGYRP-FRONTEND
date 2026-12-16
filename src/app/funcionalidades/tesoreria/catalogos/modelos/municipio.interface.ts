export interface IMunicipio {
    id: number;
    idEstado: number;
    codigo: string;
    nombre: string;
}

export interface IMunicipioRegistro {
    idEstado: number | null;
    codigo: string;
    nombre: string;
}

export interface IMunicipioSelector {
    id: number;
    nombre: string;
}

export const MUNICIPIO_VACIO: IMunicipioRegistro = {
    idEstado: null,
    codigo: '',
    nombre: '',
};

export interface ICrearMunicipio {
    idEstado: number;
    codigo: string;
    nombre: string;
}

export interface IActualizarMunicipio {
    idEstado: number;
    codigo: string;
    nombre: string;
}

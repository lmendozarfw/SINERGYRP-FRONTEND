export interface IEstado {
    id: number;
    idPais: number;
    codigo: string;
    nombre: string;
}

export interface IEstadoRegistro {
    idPais: number | null;
    codigo: string;
    nombre: string;
}

export interface IEstadoSelector {
    id: number;
    nombre: string;
}

export const ESTADO_VACIO: IEstadoRegistro = {
    idPais: null,
    codigo: '',
    nombre: '',
};

export interface ICrearEstado {
    idPais: number;
    codigo: string;
    nombre: string;
}

export interface IActualizarEstado {
    idPais: number;
    codigo: string;
    nombre: string;
}

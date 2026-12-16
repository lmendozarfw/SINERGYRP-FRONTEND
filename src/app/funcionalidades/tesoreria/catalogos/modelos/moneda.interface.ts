export interface IMoneda {
    id: number;
    codigo: string;
    nombre: string;
    decimales: number;
    activo: boolean;
}

export interface IMonedaRegistro {
    codigo: string;
    nombre: string;
    decimales: number | null;
    activo: boolean;
}

export interface IMonedaSelector {
    id: number;
    codigo: string;
    nombre: string;
}

export const MONEDA_VACIA: IMonedaRegistro = {
    codigo: '',
    nombre: '',
    decimales: null,
    activo: true
};

export interface ICrearMoneda {
    codigo: string;
    nombre: string;
    decimales: number;
}

export interface IActualizarMoneda {
    codigo: string;
    nombre: string;
    decimales: number;
    activo: boolean;
}

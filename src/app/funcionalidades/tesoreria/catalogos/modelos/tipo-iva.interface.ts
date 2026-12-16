export interface ITipoIva {
    id: number;
    codigo: string;
    nombre: string;
    tasa: number;
    activo: boolean;
}

export interface ITipoIvaSelector {
    id: number;
    nombre: string;
}

export interface ITipoIvaRegistro {
    codigo: string;
    nombre: string;
    tasa: number | null;
    activo: boolean;
}

export const TIPO_IVA_VACIO: ITipoIvaRegistro = {
    codigo: '',
    nombre: '',
    tasa: null,
    activo: true
};

export interface ICrearTipoIva {
    codigo: string;
    nombre: string;
    tasa: number;
}

export interface IActualizarTipoIva {
    codigo: string;
    nombre: string;
    tasa: number;
    activo: boolean;
}

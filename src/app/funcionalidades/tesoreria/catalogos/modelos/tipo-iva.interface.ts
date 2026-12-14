export interface ITipoIva {
    id?: number;
    codigo: string;
    nombre: string;
    tasa: number | null;
    activo: boolean;
}

export const TIPO_IVA_VACIO: ITipoIva = {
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

export interface IActualizarTipoIva extends ICrearTipoIva {
    activo: boolean;
}

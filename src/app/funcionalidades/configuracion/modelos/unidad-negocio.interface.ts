/** Respuesta del API para una unidad de negocio. */
export interface IUnidadNegocio {
    id: number;
    idOrganizacion: number;
    codigo: string;
    nombre: string;
    activo: boolean;
}

/** Modelo del formulario en UI. */
export interface IUnidadNegocioRegistro {
    codigo: string;
    nombre: string;
    activo: boolean;
}

/** Opción para selector de unidades de negocio. */
export interface IUnidadNegocioSelector {
    id: number;
    nombre: string;
}

export const UNIDAD_NEGOCIO_VACIA: IUnidadNegocioRegistro = {
    codigo: '',
    nombre: '',
    activo: true
};

/** Payload para crear una unidad de negocio. */
export interface ICrearUnidadNegocio {
    codigo: string;
    nombre: string;
}

/** Payload para actualizar una unidad de negocio. */
export interface IActualizarUnidadNegocio {
    codigo: string;
    nombre: string;
    activo: boolean;
}

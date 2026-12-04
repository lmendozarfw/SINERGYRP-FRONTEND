export interface IInicioSesionRespuesta {
    tokenAcceso: string;
}

export interface IYo {
    nombre: string;
    codigo: string;
    permisos: string[];
    roles: string[];
}
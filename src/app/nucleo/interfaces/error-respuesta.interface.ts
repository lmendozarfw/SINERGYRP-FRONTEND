export interface IErrorRespuesta {
    exitoso: boolean;
    mensaje: string;
    codigo: number;
    errores: string[] | null;
    idSeguimiento: string | null;
}
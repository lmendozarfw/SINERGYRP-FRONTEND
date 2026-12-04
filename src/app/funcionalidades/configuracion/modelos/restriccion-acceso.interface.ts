import { AlcanceRestriccionAccesoEnum, EstadoRestriccionAccesoEnum } from "../enumerables/restriccion-acceso.enum";
import { IRestriccionAccesoExcepcion } from "./restriccion-acceso-excepcion.interface";
import { IRestriccionAccesoUsuario } from "./restriccion-acceso-usuario.interface";

export interface IRestriccionAcceso {
    id: number;
    idOrganizacion: number;
    nombre: string;
    mensaje: string;
    inicio: Date;
    fin: Date;
    estado: EstadoRestriccionAccesoEnum;
    alcance: AlcanceRestriccionAccesoEnum;
    creadoPorId: number | null;
    actualizadoPorId: number | null;
    creadoEn: Date | null;
    actualizadoEn: Date | null;
}

export interface IUsuarioRestringible {
    id: number;
    nombre: string;
    correo: string;
    rol: string;
}

export interface IRestriccionAccesoRegistro extends IRestriccionAcceso {
    excepciones: IRestriccionAccesoExcepcion[];
    usuarios: IRestriccionAccesoUsuario[];
}

export interface IRestriccionAccesoForm {
    nombre: string;
    mensaje: string;
    inicio: Date | null;
    fin: Date | null;
    alcance: AlcanceRestriccionAccesoEnum | null;
    usuariosSeleccionados: number[];
}

export const RESTRICCION_ACCESO_FORM_VACIO: IRestriccionAccesoForm = {
    nombre: '',
    mensaje: '',
    inicio: null,
    fin: null,
    alcance: null,
    usuariosSeleccionados: []
};

export interface IResumenRestriccionAcceso {
    etiqueta: string;
    valor: number;
    icono: string;
    claseIcono: string;
}

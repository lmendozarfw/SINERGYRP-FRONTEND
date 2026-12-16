export interface ISesionUsuario {
    id: string;
    idUsuario: number;
    nombreUsuario: string;
    correoUsuario?: string;
    rolUsuario?: string;
    idOrganizacion: number;
    nombreOrganizacion?: string;
    fechaCreacion: string;
    fechaExpiracion: string;
    fechaRevocacion: string | null;
    fechaUltimaActividad: string | null;
    direccionIp: string | null;
    nombreDispositivo: string | null;
    navegador?: string | null;
    sistemaOperativo?: string | null;
    tipoDispositivo?: 'desktop' | 'mobile' | 'tablet' | 'unknown' | string | null;
    ubicacionAproximada?: string | null;
    esSesionActual?: boolean;
}

export type EstadoSesionUsuario = 'activa' | 'expirada' | 'revocada';

export interface IResumenSesionesUsuario {
    etiqueta: string;
    valor: number;
    icono: string;
    claseIcono: string;
}

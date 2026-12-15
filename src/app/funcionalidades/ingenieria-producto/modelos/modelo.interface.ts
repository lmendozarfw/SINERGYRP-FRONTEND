import { ICombinacion } from './combinacion.interface';
import { Genero } from './genero.interface';
import { IPiezaModelo } from './pieza-modelo.interface';

export type EstadoRevisionModelo = 'en-edicion' | 'en-revision' | 'autorizado';

export type OrigenModelo = 'pdp' | 'migrado' | 'ingenieria';

export type TipoEventoModelo =
  | 'alta'
  | 'envio-revision'
  | 'autorizacion'
  | 'rechazo'
  | 'nueva-version'
  | 'liberacion-combinacion'
  | 'nueva-version-combinacion'
  | 'combinacion-obsoleta'
  | 'vigencia-modelo'
  | 'vigencia-combinacion';

export interface IDatosGeneralesModelo {
  codigo: string;
  descripcion: string;
  idCategoria: number | null;
  idMarca: number | null;
  idLinea: number | null;
  genero: Genero | null;
  idHorma: number | null;
  idMolde: number | null;
  construccion: string;
  recio: string;
  activo: boolean;
}

export const DATOS_GENERALES_VACIOS: IDatosGeneralesModelo = {
  codigo: '',
  descripcion: '',
  idCategoria: null,
  idMarca: null,
  idLinea: null,
  genero: null,
  idHorma: null,
  idMolde: null,
  construccion: '',
  recio: '',
  activo: true,
};

export interface IVersionModelo {
  numero: number;
  fecha: Date;
  usuario: string;
  cambios: string[];
  motivo?: string | null;
  foto?: IFotoModelo | null;
}

export interface ICombinacionFotoModelo {
  id: number;
  codigo: string;
}

export interface IFotoModelo {
  idCorrida: number | null;
  tallasProcesadas: string[];
  piezas: IPiezaModelo[];
  combinaciones: ICombinacionFotoModelo[];
}

export interface IEventoModelo {
  id: number;
  fecha: Date;
  usuario: string;
  tipo: TipoEventoModelo;
  comentario: string | null;
}

export interface IModelo extends IDatosGeneralesModelo {
  id: number;
  fechaAlta: Date;
  actualizadoEn: Date;
  origen: OrigenModelo;
  imagenUrl: string | null;
  idFraccionArancelaria: number | null;
  claveSat: string;
  idCorrida: number | null;
  tallasProcesadas: string[];
  piezas: IPiezaModelo[];
  combinaciones: ICombinacion[];
  estadoRevision: EstadoRevisionModelo;
  motivoRechazo: string | null;
  versionAutorizada: number | null;
  enNuevaVersion: boolean;
  versiones: IVersionModelo[];
  fotoAutorizada: IFotoModelo | null;
  historial: IEventoModelo[];
}

export type IDatosAltaModelo = IDatosGeneralesModelo & { imagenUrl: string | null };

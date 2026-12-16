import { IContextoCambiosModelo, TipoVersion } from './version.interface';
import { IModelo } from './modelo.interface';
import { IPieza } from './pieza.interface';
import { ICombinacion } from './combinacion.interface';

export interface IPeticionAutorizarModelo {
  modelo: IModelo;
  tienePermiso: boolean;
  usuario: string;
  contexto: IContextoCambiosModelo;
  motivo?: string | null;
}

export interface IPrevisualizacionAutorizacion {
  version: number;
  versionAnterior: number | null;
  cambios: string[];
  primera: boolean;
  sinCambios: boolean;
}

export interface IPeticionEliminarCombinacion {
  modelo: IModelo;
  idCombinacion: number;
}

export interface IPeticionHacerVigente {
  modelo: IModelo;
  tipo: TipoVersion;
  idCombinacion: number | null;
  numero: number;
  puedeAutorizar: boolean;
  puedeLiberar: boolean;
  contexto: IContextoCambiosModelo;
  motivo?: string;
}

export interface IPrevisualizacionVigencia {
  nombre: string;
  numero: number;
  vigenteActual: number | null;
  cambios: string[];
  avisos: string[];
}

export interface IPeticionLiberarCombinacion {
  modelo: IModelo;
  idCombinacion: number;
  catalogoPiezas: IPieza[];
  tienePermiso: boolean;
  usuario: string;
  motivo?: string | null;
}

export interface IPrevisualizacionLiberacion {
  combinacion: ICombinacion;
  version: number;
  cambios: string[];
  sinCambios: boolean;
}

export interface IPeticionMarcarObsoleta {
  modelo: IModelo;
  idCombinacion: number;
  tienePermiso: boolean;
  motivo?: string | null;
}

import { IConAuditoria } from './auditoria.interface';
import { Genero } from './genero.interface';

export type TipoHormaMolde = 'horma' | 'molde';

export interface IDatosHormaMolde {
  codigo: string;
  descripcion: string;
  idCorrida: number | null;
  activo: boolean;
  genero: Genero;
  tipo: string;
  familia: string;
  paresDia: number;
  minutosVuelta: number;
}

export interface IMolde extends IConAuditoria {
  id?: number;
  codigo: string;
  descripcion: string;
  idCorrida: number | null;
  activo: boolean;
  existencias: number[];
}

export interface IHorma extends IMolde {
  genero: Genero;
  tipo: string;
  familia: string;
  paresDia: number;
  minutosVuelta: number;
}

export interface IModeloUso {
  id: number;
  codigo: string;
  descripcion: string;
  activo: boolean;
}

export const DATOS_HORMA_MOLDE_VACIOS: IDatosHormaMolde = {
  codigo: '',
  descripcion: '',
  idCorrida: null,
  activo: true,
  genero: 'H',
  tipo: '',
  familia: '',
  paresDia: 0,
  minutosVuelta: 0,
};

export interface IOpcionCorridaHormaMolde {
  etiqueta: string;
  valor: number;
}

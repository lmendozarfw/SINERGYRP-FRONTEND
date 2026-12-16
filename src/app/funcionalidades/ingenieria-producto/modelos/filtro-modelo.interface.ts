import { ClaveCatalogoSimple, IRegistroCatalogo, IRegistroBasico } from './catalogo.interface';
import { ICorrida } from './corrida.interface';
import { IMaterial } from './material.interface';
import { IPieza } from './pieza.interface';

export type CampoFiltroModelo =
  | 'marca'
  | 'linea'
  | 'coleccion'
  | 'genero'
  | 'horma'
  | 'corrida'
  | 'construccion'
  | 'recio'
  | 'version'
  | 'anio-alta'
  | 'fecha-alta'
  | 'color'
  | 'material'
  | 'suaje'
  | 'pieza';

export interface IFiltroModelo {
  campo: CampoFiltroModelo;
  valor: string;
}

export interface ICampoFiltroDisponible {
  campo: CampoFiltroModelo;
  etiqueta: string;
  valores: string[];
}

export type FiltroEstatusModelo = 'todos' | 'activos' | 'inactivos';

export interface IContextoFiltroModelo {
  registros: Partial<Record<ClaveCatalogoSimple, IRegistroCatalogo[]>>;
  hormas: IRegistroBasico[];
  corridas: ICorrida[];
  piezas: IPieza[];
  materiales: IMaterial[];
}

export type ValoresFiltroModelo = Record<CampoFiltroModelo, string[]>;

import { ConceptoCombinacion } from './parametro-combinacion.interface';
import { IRegistroCatalogo, IRegistroBasico } from './catalogo.interface';
import { IPieza } from './pieza.interface';
import { IMolde } from './horma-molde.interface';
import { ICorrida } from './corrida.interface';
import { IDepartamento } from './departamento.interface';
import { IMaterial } from './material.interface';
import { ITipoCambioPrecosto } from './tipo-cambio.interface';

export type OpcionesConceptos = Record<ConceptoCombinacion, IRegistroCatalogo[]>;

export interface IOpcionesDatosGenerales {
  categorias: IRegistroCatalogo[];
  marcas: IRegistroCatalogo[];
  lineas: IRegistroCatalogo[];
  hormas: IMolde[];
  moldes: IMolde[];
  colecciones: IRegistroCatalogo[];
  corridas: ICorrida[];
  piezas: IPieza[];
}

export interface IOpcionesDetalleCombinacion {
  piezas: IPieza[];
  materiales: IMaterial[];
  departamentos: IDepartamento[];
  unidades: IRegistroCatalogo[];
  corridas: ICorrida[];
  centrosCostos: IRegistroCatalogo[];
  tiposCambio: ITipoCambioPrecosto[];
}

export interface IOpcionesPiezasModelo {
  piezas: IPieza[];
  unidades: IRegistroCatalogo[];
  departamentos: IRegistroBasico[];
  suajes: IRegistroCatalogo[];
  corridas: ICorrida[];
}

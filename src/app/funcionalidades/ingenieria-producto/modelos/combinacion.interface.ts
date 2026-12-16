import { IConAuditoria } from './auditoria.interface';
import { IPiezaModelo } from './pieza-modelo.interface';
import { IFotoArchivo } from './foto-archivo.interface';
import { ConceptoCombinacion } from './parametro-combinacion.interface';

export type EstadoCombinacion = 'borrador' | 'liberada' | 'obsoleta';

export type IValoresCombinacion = Record<Exclude<ConceptoCombinacion, 'accesorios'>, string | null> & {
  accesorios: string[];
};

export interface IDetallePiezaCombinacion {
  idPiezaModelo: number;
  codigoMaterial: string | null;
  toleranciaCosto: number;
  toleranciaCompra: number;
  toleranciaProgramacion: number;
  modificable: boolean;
  llevaPorcentajePunto: boolean;
}

export interface IConceptoCombinacion {
  idPieza: number;
  texto: string;
}

export type TipoEquivalenciaCombinacion = 'equivalencia' | 'tamano';

export interface IEquivalenciaCombinacion {
  tipo: TipoEquivalenciaCombinacion;
  idPiezaModelo: number | null;
  idSistemaCorrida: number | null;
  valores: Record<number, string | null>;
}

export interface IImporteCombinacion {
  idDepartamento: number;
  idCentroCosto: number;
  importe: number;
}

export interface IDetalleCombinacion {
  piezas: IDetallePiezaCombinacion[];
  conceptos: IConceptoCombinacion[];
  equivalencias: IEquivalenciaCombinacion[];
  importes: IImporteCombinacion[];
  porcentajes: Record<number, number>;
}

export const DETALLE_COMBINACION_VACIO: IDetalleCombinacion = {
  piezas: [],
  conceptos: [],
  equivalencias: [],
  importes: [],
  porcentajes: {},
};

export interface IVersionCombinacion {
  numero: number;
  estado: Exclude<EstadoCombinacion, 'borrador'>;
  fechaLiberacion: Date;
  usuario: string;
  cambios: string[];
  motivo?: string | null;
  detalle?: IDetalleCombinacion | null;
}

export interface ICombinacion extends IConAuditoria {
  id: number;
  codigo: string;
  valores: IValoresCombinacion;
  estado: EstadoCombinacion;
  version: number;
  fechaVigencia: Date | null;
  motivoObsoleta: string | null;
  detalle: IDetalleCombinacion;
  sku: Record<number, string>;
  fotos: IFotoArchivo[];
  idFraccionArancelaria: number | null;
  leyendaFacturacion: string | null;
  leyendaAdicional: string | null;
  unidadAduana: number | null;
  pesoCaja: number | null;
  versiones: IVersionCombinacion[];
  detalleLiberado: IDetalleCombinacion | null;
}

export type IDatosOtrasAreasCombinacion = Pick<ICombinacion, 'idFraccionArancelaria' | 'leyendaFacturacion' | 'leyendaAdicional' | 'unidadAduana' | 'pesoCaja'>;

export const DATOS_OTRAS_AREAS_VACIOS: IDatosOtrasAreasCombinacion = {
  idFraccionArancelaria: null,
  leyendaFacturacion: null,
  leyendaAdicional: null,
  unidadAduana: null,
  pesoCaja: null,
};

export const VALORES_COMBINACION_VACIOS: IValoresCombinacion = {
  generacion: null,
  color: null,
  casco: null,
  accesorios: [],
  marca: null,
  clasificacion: null,
  material: null,
};

export interface IPrevisualizacionCodigo {
  codigo: string;
  conGuiones: string;
  errores: string[];
}

export interface ICopiaCombinacion {
  idOrigen: number;
  valores: IValoresCombinacion;
}

export interface IAgregarFotosCombinacion {
  idCombinacion: number;
  archivos: File[];
}

export interface IFotoCombinacion {
  idCombinacion: number;
  idFoto: number;
}

export interface IGuardarDetalle {
  idCombinacion: number;
  detalle: IDetalleCombinacion;
}

export interface IGuardarSku {
  idCombinacion: number;
  sku: Record<number, string>;
  equivalencia: IEquivalenciaCombinacion | null;
}

export interface ICopiaDetalle {
  detalle: IDetalleCombinacion;
  omitidas: number;
}

export interface IOpcionMaterialDetalle {
  etiqueta: string;
  valor: string;
}

export interface IGrupoDetalle {
  clave: string;
  titulo: string;
  piezas: IPiezaModelo[];
  permitidos: IOpcionMaterialDetalle[];
  aviso: string | null;
  general: string | null;
  varios: boolean;
  asignadas: number;
}

export interface IConsumoPiezaDetalle {
  idPiezaModelo: number;
  consumo: number;
  consumos: number[];
}

export interface ITamanoPiezaDetalle {
  idPiezaModelo: number;
  valores: Record<number, string | null>;
  material: string | null;
  corrida: string | null;
  tallasMaterial: string[];
}

export type AccionDetalle =
  | { tipo: 'material-grupo'; idsPiezaModelo: number[]; codigoMaterial: string | null }
  | { tipo: 'pieza'; idPiezaModelo: number; cambios: Partial<IDetallePiezaCombinacion> }
  | { tipo: 'concepto'; idPieza: number; texto: string }
  | { tipo: 'tamano'; idPiezaModelo: number; punto: number; valor: string | null }
  | { tipo: 'porcentaje'; punto: number; valor: number | null }
  | { tipo: 'agregar-importe'; idDepartamento: number | null; idCentroCosto: number | null; importe: number | null }
  | { tipo: 'importe'; indice: number; valor: number | null }
  | { tipo: 'quitar-importe'; indice: number }
  | { tipo: 'abrir-central' }
  | { tipo: 'cerrar-central' }
  | { tipo: 'aplicar-central'; porcentaje: number | null; intervalo: number | null }
  | { tipo: 'copiar'; idOrigen: number }
  | { tipo: 'descartar' };

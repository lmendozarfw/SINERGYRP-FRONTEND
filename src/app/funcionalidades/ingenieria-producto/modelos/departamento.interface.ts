import { IConAuditoria } from './auditoria.interface';

export type TipoUtilidadDepartamento = 'porcentaje' | 'importe';

export type TipoExclusionAvance = 'linea' | 'modelo';

export interface ISubdepartamento {
  id: number;
  codigo: string;
  nombreCorto: string;
  nombre: string;
}

export interface IExclusionAvance {
  tipo: TipoExclusionAvance;
  idReferencia: number;
}

export interface ICentroTrabajoDepartamento {
  idCentroTrabajo: number;
  porcentaje: number;
  pares: number;
}

export interface IDatosDepartamento {
  codigo: string;
  descripcion: string;
  nombreCorto: string;
  diasProceso: number;
  cuentaContable: string;
  cuentaManoObra: string;
  idUnidadNegocio: number | null;
  generaUtilidad: boolean;
  tipoUtilidad: TipoUtilidadDepartamento;
  utilidad: number;
  activo: boolean;
}

export interface IDepartamento extends IDatosDepartamento, IConAuditoria {
  id?: number;
  subdepartamentos: ISubdepartamento[];
  exclusiones: IExclusionAvance[];
  centrosTrabajo: ICentroTrabajoDepartamento[];
}

export const DATOS_DEPARTAMENTO_VACIOS: IDatosDepartamento = {
  codigo: '',
  descripcion: '',
  nombreCorto: '',
  diasProceso: 0,
  cuentaContable: '',
  cuentaManoObra: '',
  idUnidadNegocio: null,
  generaUtilidad: false,
  tipoUtilidad: 'porcentaje',
  utilidad: 0,
  activo: true,
};

export const DEPARTAMENTO_VACIO: IDepartamento = {
  ...DATOS_DEPARTAMENTO_VACIOS,
  subdepartamentos: [],
  exclusiones: [],
  centrosTrabajo: [],
};

export interface IOpcionUnidadNegocio {
  etiqueta: string;
  valor: number;
}

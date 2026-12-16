import { IConAuditoria } from './auditoria.interface';

export interface IProveedorMaterial {
  id: number;
  proveedor: string;
  precio: number;
  moneda: string;
  principal: boolean;
  costosPorPunto?: Record<number, number>;
}

export interface IMaterial extends IConAuditoria {
  id?: number;
  codigo: string;
  descripcion: string;
  idFamilia: number | null;
  idUnidadCompra: number | null;
  idUnidadConsumo: number | null;
  factorEquivalencia: number | null;
  controlCorrida: boolean;
  idCorrida: number | null;
  idsCentrosTrabajo: number[];
  proveedores: IProveedorMaterial[];
  activo: boolean;
}

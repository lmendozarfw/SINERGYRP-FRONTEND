export interface IProveedorMaterial {
  id: number;
  proveedor: string;
  precio: number;
  moneda: string;
  unidadCompra: string;
  principal: boolean;
}

export interface IMaterial {
  id?: number;
  codigo: string;
  descripcion: string;
  idUnidadMedida: number | null;
  familia: string;
  idCorrida: number | null;
  idsCentrosTrabajo: number[];
  proveedores: IProveedorMaterial[];
  activo: boolean;
}

export const MATERIAL_VACIO: IMaterial = {
  codigo: '',
  descripcion: '',
  idUnidadMedida: null,
  familia: '',
  idCorrida: null,
  idsCentrosTrabajo: [],
  proveedores: [],
  activo: true,
};

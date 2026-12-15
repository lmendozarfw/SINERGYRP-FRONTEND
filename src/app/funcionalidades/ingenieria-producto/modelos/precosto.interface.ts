export type EstadoPrecioPieza = 'calculado' | 'sin-material' | 'sin-precio' | 'otra-moneda';

export interface IPiezaPrecosto {
  idPiezaModelo: number;
  codigoMaterial: string | null;
  consumo: number;
}

export interface IRenglonPrecosto {
  idPiezaModelo: number;
  estado: EstadoPrecioPieza;
  proveedor: string | null;
  precio: number | null;
  moneda: string | null;
  unidadCompra: string | null;
  costo: number | null;
}

export interface IRenglonImportePrecosto {
  idDepartamento: number;
  idCentroCosto: number;
  departamento: string;
  centroCosto: string;
  importe: number;
}

export interface IPrecostoCombinacion {
  renglones: IRenglonPrecosto[];
  totalMateriales: number | null;
  importes: IRenglonImportePrecosto[];
  totalImportes: number;
  total: number | null;
  moneda: string;
  sinMaterial: number;
  sinPrecio: number;
  otraMoneda: number;
}

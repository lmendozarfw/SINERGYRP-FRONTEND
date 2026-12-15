export type ClaveCatalogoSimple =
  | 'hormas'
  | 'moldes'
  | 'colores'
  | 'marcas'
  | 'categorias'
  | 'estatus-modelos'
  | 'generaciones'
  | 'cascos'
  | 'accesorios'
  | 'clasificaciones'
  | 'lineas'
  | 'fracciones-arancelarias'
  | 'suajes'
  | 'centros-costos'
  | 'centros-trabajo'
  | 'unidades-medida';

export type OrigenRelacionCatalogo = ClaveCatalogoSimple | 'corridas';

export interface IRegistroCatalogo {
  id?: number;
  codigo: string;
  descripcion: string;
  valorExtra: string;
  idRelacion: number | null;
  activo: boolean;
}

export type IRegistroBasico = Pick<IRegistroCatalogo, 'id' | 'codigo' | 'descripcion'>;

export const REGISTRO_CATALOGO_VACIO: IRegistroCatalogo = {
  codigo: '',
  descripcion: '',
  valorExtra: '',
  idRelacion: null,
  activo: true,
};

export interface IDefinicionCatalogo {
  clave: ClaveCatalogoSimple;
  titulo: string;
  descripcion: string;
  largoCodigo: number;
  codigoNumerico?: boolean;
  largoDescripcion: number;
  ejemploCodigo: string;
  ejemploDescripcion: string;
  extra?: { etiqueta: string; ayuda: string; largo: number; numerico?: boolean };
  relacion?: { etiqueta: string; origen: OrigenRelacionCatalogo };
}

export interface IOpcionCatalogo {
  id: number;
  codigo: string;
  etiqueta: string;
}

export interface IFamiliaMaterial {
  codigo: string;
  descripcion: string;
}

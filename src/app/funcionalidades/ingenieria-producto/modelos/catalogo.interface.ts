import { IConAuditoria } from './auditoria.interface';

export type ClaveCatalogoSimple =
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
  | 'unidades-medida'
  | 'colecciones'
  | 'recios';

export type TipoUnidadMedida = 'longitud' | 'superficie' | 'peso' | 'volumen' | 'pieza';

export type OrigenRelacionCatalogo = ClaveCatalogoSimple | 'corridas';

export interface IRegistroCatalogo extends IConAuditoria {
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
  extra?: {
    etiqueta: string;
    ayuda: string;
    largo: number;
    numerico?: boolean;
    obligatorio?: boolean;
    rango?: [number, number];
    opciones?: { etiqueta: string; valor: string }[];
  };
  relacion?: { etiqueta: string; origen: OrigenRelacionCatalogo };
}

export interface IOpcionCatalogo {
  id: number;
  codigo: string;
  etiqueta: string;
}

export interface IFamiliaMaterial {
  id: number;
  codigo: string;
  descripcion: string;
}

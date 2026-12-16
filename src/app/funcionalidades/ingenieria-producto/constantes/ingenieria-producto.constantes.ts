import { TipoExclusionAvance, TipoUtilidadDepartamento } from '../modelos/departamento.interface';
import { TipoHormaMolde } from '../modelos/horma-molde.interface';
import { Construccion, Recio } from '../modelos/construccion.interface';
import { Genero } from '../modelos/genero.interface';
import { ClaveCatalogoSimple, IDefinicionCatalogo, TipoUnidadMedida } from '../modelos/catalogo.interface';
import { EstadoCombinacion } from '../modelos/combinacion.interface';
import { EstadoRevisionModelo, TipoEventoModelo } from '../modelos/modelo.interface';
import { ConceptoCombinacion } from '../modelos/parametro-combinacion.interface';
import { CampoFiltroModelo } from '../modelos/filtro-modelo.interface';

export const LARGO_MAXIMO_SKU = 4;
export const LARGO_MAXIMO_EQUIVALENCIA = 4;
export const IMPORTE_MAXIMO_COMBINACION = 999999.99;
export const LARGO_MAXIMO_CODIGO_MODELO = 15;
export const LARGO_MAXIMO_NUMERO_PIEZA = 5;
export const FORMATOS_FOTO = 'image/png,image/jpeg,image/webp';
export const TAMANIO_MAXIMO_FOTO_MB = 5;
export const FORMATOS_VIDEO = 'video/mp4,video/webm,video/quicktime';
export const MAXIMO_FILTROS_MODELO = 4;
export const MAXIMO_CARACTERES_ACCESORIOS = 20;
export const LARGO_MAXIMO_CODIGO_COMBINACION = 60;
export const PUNTOS_MAXIMOS_CORRIDA = 30;
export const LARGO_MAXIMO_TALLA = 4;
export const PORCENTAJE_PUNTO_MINIMO = 0;
export const PORCENTAJE_PUNTO_MAXIMO = 300;
export const PORCENTAJE_CENTRAL_MAXIMO = 50;
export const INTERVALO_CENTRAL_MAXIMO = 30;
export const MONEDA_PRECOSTO = 'MXN';

export const PERMISOS_INGENIERIA = {
  autorizarModelo: 'autorizar-modelo',
  liberarCombinacion: 'liberar-combinacion',
} as const;

export const ORDEN_CONCEPTOS_COMBINACION: ConceptoCombinacion[] = [
  'generacion',
  'color',
  'casco',
  'accesorios',
  'marca',
  'clasificacion',
  'material',
];

export const ETIQUETAS_CONCEPTO_COMBINACION: Record<ConceptoCombinacion, string> = {
  generacion: 'Generación',
  color: 'Color',
  casco: 'Casco',
  accesorios: 'Accesorios',
  marca: 'Marca',
  clasificacion: 'Clasificación',
  material: 'Material base',
};

export const CATALOGO_CONCEPTO_COMBINACION: Record<Exclude<ConceptoCombinacion, 'material'>, ClaveCatalogoSimple> = {
  generacion: 'generaciones',
  color: 'colores',
  casco: 'cascos',
  accesorios: 'accesorios',
  marca: 'marcas',
  clasificacion: 'clasificaciones',
};

export const ETIQUETAS_REVISION_MODELO: Record<EstadoRevisionModelo, string> = {
  'en-edicion': 'En edición',
  'en-revision': 'En revisión',
  autorizado: 'Autorizado',
};

export const SEVERIDAD_REVISION_MODELO: Record<EstadoRevisionModelo, 'secondary' | 'warn' | 'success'> = {
  'en-edicion': 'secondary',
  'en-revision': 'warn',
  autorizado: 'success',
};

export const ETIQUETAS_ESTADO_COMBINACION: Record<EstadoCombinacion, string> = {
  borrador: 'Borrador',
  liberada: 'Liberada',
  obsoleta: 'Obsoleta',
};

export const SEVERIDAD_ESTADO_COMBINACION: Record<EstadoCombinacion, 'secondary' | 'success' | 'contrast'> = {
  borrador: 'secondary',
  liberada: 'success',
  obsoleta: 'contrast',
};

export const ETIQUETAS_EVENTO_MODELO: Record<TipoEventoModelo, string> = {
  alta: 'Alta del modelo',
  'envio-revision': 'Enviado a revisión',
  autorizacion: 'Modelo autorizado',
  rechazo: 'Modelo rechazado',
  'nueva-version': 'Nueva versión del modelo',
  'liberacion-combinacion': 'Combinación liberada',
  'nueva-version-combinacion': 'Combinación en borrador para cambios',
  'combinacion-obsoleta': 'Combinación obsoleta',
  'vigencia-modelo': 'Cambio de versión vigente del modelo',
  'vigencia-combinacion': 'Cambio de versión vigente de combinación',
};

export const ETIQUETAS_ORIGEN_MODELO = {
  pdp: 'PDP',
  migrado: 'Migrado',
  ingenieria: 'Ingeniería',
} as const;

export const ETIQUETAS_TIPO_UNIDAD_MEDIDA: Record<TipoUnidadMedida, string> = {
  longitud: 'Longitud',
  superficie: 'Superficie',
  peso: 'Peso',
  volumen: 'Volumen',
  pieza: 'Pieza',
};

export const OPCIONES_TIPO_UNIDAD_MEDIDA = (Object.keys(ETIQUETAS_TIPO_UNIDAD_MEDIDA) as TipoUnidadMedida[]).map((valor) => ({ etiqueta: ETIQUETAS_TIPO_UNIDAD_MEDIDA[valor], valor }));
export const ANIO_MINIMO_COLECCION = 2000;
export const ANIO_MAXIMO_COLECCION = 2099;

export const DEFINICIONES_CATALOGO: IDefinicionCatalogo[] = [
  { clave: 'colores', titulo: 'Colores', descripcion: 'Colores que pueden formar parte del código de combinación.', largoCodigo: 3, largoDescripcion: 50, ejemploCodigo: 'NEG', ejemploDescripcion: 'Negro' },
  { clave: 'marcas', titulo: 'Marcas', descripcion: 'Marcas comerciales de los modelos y combinaciones.', largoCodigo: 3, codigoNumerico: true, largoDescripcion: 50, ejemploCodigo: '001', ejemploDescripcion: 'Raudal' },
  { clave: 'categorias', titulo: 'Categorías de modelos', descripcion: 'Agrupación comercial de los modelos.', largoCodigo: 2, codigoNumerico: true, largoDescripcion: 50, ejemploCodigo: '01', ejemploDescripcion: 'Bota' },
  { clave: 'estatus-modelos', titulo: 'Estatus de modelos', descripcion: 'Estatus operativos que puede tener un modelo.', largoCodigo: 1, largoDescripcion: 30, ejemploCodigo: 'A', ejemploDescripcion: 'Activo', extra: { etiqueta: 'Tipo', ayuda: 'Una letra, ej. A', largo: 1 } },
  { clave: 'generaciones', titulo: 'Generaciones', descripcion: 'Generación del modelo dentro del código de combinación.', largoCodigo: 3, largoDescripcion: 50, ejemploCodigo: 'G01', ejemploDescripcion: 'Primera generación' },
  { clave: 'cascos', titulo: 'Cascos', descripcion: 'Tipo de casco o puntera de seguridad.', largoCodigo: 1, largoDescripcion: 50, ejemploCodigo: 'A', ejemploDescripcion: 'Acero' },
  { clave: 'accesorios', titulo: 'Accesorios', descripcion: 'Accesorios de la combinación. El orden define cómo se acomodan en el código.', largoCodigo: 5, largoDescripcion: 50, ejemploCodigo: 'D', ejemploDescripcion: 'Dieléctrico', extra: { etiqueta: 'Orden', ayuda: 'Número entero de 0 a 99', largo: 2, numerico: true } },
  { clave: 'clasificaciones', titulo: 'Clasificaciones de producción', descripcion: 'Clasificación de producción de la combinación.', largoCodigo: 3, largoDescripcion: 50, ejemploCodigo: 'IND', ejemploDescripcion: 'Industrial' },
  { clave: 'lineas', titulo: 'Líneas de producción', descripcion: 'Líneas de producción a las que pertenece el modelo.', largoCodigo: 3, codigoNumerico: true, largoDescripcion: 50, ejemploCodigo: '001', ejemploDescripcion: 'Trabajo' },
  { clave: 'fracciones-arancelarias', titulo: 'Fracciones arancelarias', descripcion: 'Fracciones arancelarias para comercio exterior.', largoCodigo: 10, largoDescripcion: 100, ejemploCodigo: '64039101', ejemploDescripcion: 'Calzado que cubra el tobillo' },
  { clave: 'suajes', titulo: 'Suajes', descripcion: 'Suajes de corte que se asignan a las piezas del modelo.', largoCodigo: 6, largoDescripcion: 50, ejemploCodigo: 'SJ0001', ejemploDescripcion: 'Suaje chinela' },
  { clave: 'centros-costos', titulo: 'Centros de costos', descripcion: 'Centros de costos de la planta.', largoCodigo: 2, codigoNumerico: true, largoDescripcion: 50, ejemploCodigo: '01', ejemploDescripcion: 'Corte' },
  { clave: 'centros-trabajo', titulo: 'Centros de trabajo', descripcion: 'Centros de trabajo. Cada material indica en cuáles se usa.', largoCodigo: 2, codigoNumerico: true, largoDescripcion: 50, ejemploCodigo: '01', ejemploDescripcion: 'Corte de piel', extra: { etiqueta: 'Nombre corto', ayuda: 'Máximo 10, ej. CPI', largo: 10 } },
  { clave: 'unidades-medida', titulo: 'Unidades de medida', descripcion: 'Unidades de medida de piezas y materiales. El tipo indica qué mide y sirve para validar conversiones.', largoCodigo: 3, largoDescripcion: 60, ejemploCodigo: 'DM2', ejemploDescripcion: 'Decímetro cuadrado', extra: { etiqueta: 'Tipo', ayuda: 'Qué mide la unidad', largo: 10, obligatorio: true, opciones: OPCIONES_TIPO_UNIDAD_MEDIDA } },
  { clave: 'colecciones', titulo: 'Colecciones', descripcion: 'Colecciones o temporadas a las que pertenece el modelo.', largoCodigo: 3, codigoNumerico: true, largoDescripcion: 50, ejemploCodigo: '001', ejemploDescripcion: 'Primavera-verano', extra: { etiqueta: 'Año', ayuda: 'Cuatro dígitos, ej. 2027', largo: 4, numerico: true, obligatorio: true, rango: [ANIO_MINIMO_COLECCION, ANIO_MAXIMO_COLECCION] } },
];

export const CAMPOS_FILTRO_MODELO: { campo: CampoFiltroModelo; etiqueta: string }[] = [
  { campo: 'marca', etiqueta: 'Marca' },
  { campo: 'linea', etiqueta: 'Línea' },
  { campo: 'coleccion', etiqueta: 'Colección' },
  { campo: 'genero', etiqueta: 'Género' },
  { campo: 'horma', etiqueta: 'Horma' },
  { campo: 'corrida', etiqueta: 'Corrida' },
  { campo: 'construccion', etiqueta: 'Construcción' },
  { campo: 'recio', etiqueta: 'Recio' },
  { campo: 'version', etiqueta: 'Versión' },
  { campo: 'anio-alta', etiqueta: 'Año de alta' },
  { campo: 'fecha-alta', etiqueta: 'Fecha de alta' },
  { campo: 'color', etiqueta: 'Color' },
  { campo: 'material', etiqueta: 'Material' },
  { campo: 'suaje', etiqueta: 'Suaje' },
  { campo: 'pieza', etiqueta: 'Pieza' },
];

export const LARGO_CODIGO_DEPARTAMENTO = 2;
export const LARGO_NOMBRE_DEPARTAMENTO = 30;
export const LARGO_NOMBRE_CORTO_DEPARTAMENTO = 6;
export const LARGO_CODIGO_SUBDEPARTAMENTO = 2;
export const LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO = 6;
export const LARGO_NOMBRE_SUBDEPARTAMENTO = 30;
export const LARGO_CUENTA_DEPARTAMENTO = 20;
export const MAXIMO_DIAS_PROCESO = 99;
export const LARGO_CODIGO_HORMA_MOLDE = 15;
export const LARGO_DESCRIPCION_HORMA_MOLDE = 50;
export const LARGO_TIPO_FAMILIA_HORMA = 30;
export const MAXIMO_PARES_DIA_HORMA = 999;
export const MAXIMO_MINUTOS_VUELTA_HORMA = 999;
export const MAXIMO_EXISTENCIA_TALLA = 999;
export const ETIQUETAS_GENERO: Record<Genero, string> = { H: 'Caballero', M: 'Dama', U: 'Unisex' };
export const OPCIONES_GENERO = (Object.keys(ETIQUETAS_GENERO) as Genero[]).map((valor) => ({ etiqueta: ETIQUETAS_GENERO[valor], valor }));

export const ETIQUETAS_CONSTRUCCION: Record<Construccion, string> = { M: 'Montado', I: 'Inyectado', P: 'Pegado', V: 'Vulcanizado' };
export const OPCIONES_CONSTRUCCION = (Object.keys(ETIQUETAS_CONSTRUCCION) as Construccion[]).map((valor) => ({ etiqueta: valor + ' · ' + ETIQUETAS_CONSTRUCCION[valor], valor }));

export const VALORES_RECIO: Recio[] = ['R01', 'R02', 'R03'];
export const OPCIONES_RECIO = VALORES_RECIO.map((valor) => ({ etiqueta: valor, valor }));
export const ETIQUETAS_HORMA_MOLDE: Record<TipoHormaMolde, { singular: string; plural: string; articulo: string; ruta: string }> = {
  horma: { singular: 'horma', plural: 'hormas', articulo: 'la', ruta: 'hormas' },
  molde: { singular: 'molde', plural: 'moldes', articulo: 'el', ruta: 'moldes' },
};
export const MAXIMO_PARES_CENTRO_TRABAJO = 99999;
export const MAXIMO_UTILIDAD_DEPARTAMENTO = 9999999.99;

export const ETIQUETAS_TIPO_UTILIDAD: Record<TipoUtilidadDepartamento, string> = {
  porcentaje: 'Porcentaje',
  importe: 'Importe',
};

export const ETIQUETAS_TIPO_EXCLUSION: Record<TipoExclusionAvance, string> = {
  linea: 'Línea',
  modelo: 'Modelo',
};

export const CAMBIO_PRIMERA_AUTORIZACION = 'Primera autorización';

export const CAMBIO_SIN_FOTO = 'Sin foto de la versión anterior para comparar';

export const MAXIMO_CAMBIOS_RESUMEN = 8;

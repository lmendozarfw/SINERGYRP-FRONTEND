import { ClaveCatalogoSimple, IFamiliaMaterial, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { IHorma, IMolde } from '../modelos/horma-molde.interface';
import { IMaterial, IProveedorMaterial } from '../modelos/material.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPieza, TipoPieza } from '../modelos/pieza.interface';
import { aplicarDiferencia, generarTallas } from '../utilidades/corrida.utilidades';

function registros(filas: [number, string, string, string?, number?][]): IRegistroCatalogo[] {
  return filas.map(([id, codigo, descripcion, valorExtra, idRelacion]) => ({
    id,
    codigo,
    descripcion,
    valorExtra: valorExtra ?? '',
    idRelacion: idRelacion ?? null,
    activo: true,
  }));
}

export const REGISTROS_CATALOGO_PRUEBA: Record<ClaveCatalogoSimple, IRegistroCatalogo[]> = {
  colores: registros([[1, 'NEG', 'Negro'], [2, 'CAF', 'Café'], [3, 'MIE', 'Miel'], [4, 'GRI', 'Gris']]),
  marcas: registros([[1, '001', 'Raudal'], [2, '002', 'Raudal Xtreme']]),
  categorias: registros([[1, '01', 'Bota'], [2, '02', 'Zapato'], [3, '03', 'Botín']]),
  'estatus-modelos': registros([[1, 'A', 'Activo', 'A'], [2, 'I', 'Inactivo', 'I']]),
  generaciones: registros([[1, 'G01', 'Primera generación'], [2, 'G02', 'Segunda generación']]),
  cascos: registros([[1, 'A', 'Acero'], [2, 'C', 'Composite'], [3, 'S', 'Sin casco']]),
  accesorios: registros([
    [1, 'B', 'Barra metatarsal', '1'],
    [2, 'D', 'Dieléctrico', '2'],
    [3, 'P', 'Plantilla antiperforante', '3'],
    [4, 'R', 'Reflejante', '4'],
  ]),
  clasificaciones: registros([[1, 'IND', 'Industrial'], [2, 'CAS', 'Casual']]),
  lineas: registros([[1, '001', 'Trabajo'], [2, '002', 'Confort']]),
  'fracciones-arancelarias': registros([
    [1, '64039101', 'Calzado que cubra el tobillo, parte superior de cuero natural'],
    [2, '64039999', 'Los demás calzados con parte superior de cuero natural'],
  ]),
  suajes: registros([[1, 'SJ0001', 'Chinela'], [2, 'SJ0002', 'Talón'], [3, 'SJ0003', 'Lengüeta'], [4, 'SJ0004', 'Forro']]),
  'centros-costos': registros([[1, '01', 'Corte'], [2, '02', 'Pespunte'], [3, '03', 'Montado'], [4, '04', 'Acabado']]),
  'centros-trabajo': registros([
    [1, '01', 'Corte de piel y sintéticos', 'CPI'],
    [2, '02', 'Corte de forros', 'CFO'],
    [3, '03', 'Pespunte', 'PES'],
    [4, '04', 'Montado', 'MON'],
    [5, '05', 'Ensuelado', 'ENS'],
    [6, '06', 'Acabado y empaque', 'ACA'],
  ]),
  'unidades-medida': registros([
    [1, 'PZA', 'Pieza', 'pieza'],
    [2, 'PAR', 'Par', 'pieza'],
    [3, 'PRS', 'Pares', 'pieza'],
    [4, 'MTL', 'Metro lineal', 'longitud'],
    [5, 'M', 'Metro', 'longitud'],
    [6, 'M2', 'Metro cuadrado', 'superficie'],
    [7, 'DM2', 'Decímetro cuadrado', 'superficie'],
    [8, 'LAM', 'Lámina', 'pieza'],
    [9, 'KG', 'Kilogramo', 'peso'],
  ]),
  colecciones: registros([[1, '001', 'Primavera-verano', '2026'], [2, '002', 'Otoño-invierno', '2026'], [3, '003', 'Primavera-verano', '2027']]),
};

function departamento(id: number, codigo: string, descripcion: string, nombreCorto: string, idCentroTrabajo: number, opciones: Partial<IDepartamento> = {}): IDepartamento {
  return {
    id,
    codigo,
    descripcion,
    nombreCorto,
    diasProceso: 0,
    cuentaContable: '',
    cuentaManoObra: '',
    idUnidadNegocio: null,
    generaUtilidad: false,
    tipoUtilidad: 'porcentaje',
    utilidad: 0,
    activo: true,
    subdepartamentos: [],
    exclusiones: [],
    centrosTrabajo: [{ idCentroTrabajo, porcentaje: 100, pares: 0 }],
    ...opciones,
  };
}

export const DEPARTAMENTOS_PRUEBA: IDepartamento[] = [
  departamento(1, '01', 'Corte', 'COR', 1, {
    diasProceso: 1,
    subdepartamentos: [
      { id: 1, codigo: '01', nombreCorto: 'CPI', nombre: 'Corte de piel' },
      { id: 2, codigo: '02', nombreCorto: 'CFO', nombre: 'Corte de forros' },
    ],
  }),
  departamento(2, '02', 'Pespunte', 'PES', 3, { diasProceso: 2 }),
  departamento(3, '03', 'Montado', 'MON', 4, { diasProceso: 1, exclusiones: [{ tipo: 'linea', idReferencia: 2 }] }),
  departamento(4, '04', 'Ensuelado', 'ENS', 5, { diasProceso: 1 }),
  departamento(5, '05', 'Acabado', 'ACA', 6, { diasProceso: 1, generaUtilidad: true, tipoUtilidad: 'porcentaje', utilidad: 10 }),
];

export const HORMAS_PRUEBA: IHorma[] = [
  {
    id: 1,
    codigo: '03',
    descripcion: 'POLI INDUSTRIAL',
    idCorrida: 1,
    activo: true,
    genero: 'H',
    tipo: 'Industrial',
    familia: 'Poli',
    paresDia: 120,
    minutosVuelta: 45,
    existencias: [0, 0, 0, 0, 2, 2, 4, 4, 6, 6, 8, 8, 10, 10, 10, 8, 8, 6, 6, 4, 4, 2, 2, 0, 0, 0, 0, 0],
  },
  {
    id: 2,
    codigo: '07',
    descripcion: 'DAMA CONFORT',
    idCorrida: 2,
    activo: true,
    genero: 'M',
    tipo: 'Confort',
    familia: 'Dama',
    paresDia: 80,
    minutosVuelta: 40,
    existencias: [2, 4, 6, 8, 8, 8, 6, 4, 2, 0, 0],
  },
];

export const MOLDES_PRUEBA: IMolde[] = [
  { id: 1, codigo: 'M01', descripcion: 'MOLDE INDUSTRIAL PU', idCorrida: 1, activo: true, existencias: [0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0] },
  { id: 2, codigo: 'M02', descripcion: 'MOLDE DAMA TR', idCorrida: 2, activo: true, existencias: [1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0] },
];

const TALLAS_C1 = generarTallas({ tallaInicial: 21, tallaFinal: 34.5, intervalo: 0.5 });
const TALLAS_C2 = generarTallas({ tallaInicial: 22, tallaFinal: 27, intervalo: 0.5 });
const TALLAS_CS1 = generarTallas({ tallaInicial: 1, tallaFinal: 8, intervalo: 1 });

export const CORRIDAS_PRUEBA: ICorrida[] = [
  {
    id: 1,
    codigo: 'C1',
    descripcion: 'Caballero 21-34.5',
    utilizado: 'modelo',
    tallaInicial: 21,
    tallaFinal: 34.5,
    intervalo: 0.5,
    tallas: TALLAS_C1,
    tallaBase: '27',
    activo: true,
    equivalencias: [
      { id: 1, codigo: 'USA', descripcion: 'Estados Unidos', diferencia: -18, valores: aplicarDiferencia(TALLAS_C1, -18) },
      { id: 2, codigo: 'EUR', descripcion: 'Europa', diferencia: 15, valores: aplicarDiferencia(TALLAS_C1, 15) },
    ],
  },
  {
    id: 2,
    codigo: 'C2',
    descripcion: 'Dama 22-27',
    utilizado: 'modelo',
    tallaInicial: 22,
    tallaFinal: 27,
    intervalo: 0.5,
    tallas: TALLAS_C2,
    tallaBase: '24',
    activo: true,
    equivalencias: [
      { id: 3, codigo: 'USA', descripcion: 'Estados Unidos', diferencia: -17, valores: aplicarDiferencia(TALLAS_C2, -17) },
    ],
  },
  {
    id: 3,
    codigo: 'CS1',
    descripcion: 'Suela y planta 1 a 8',
    utilizado: 'material',
    tallaInicial: 1,
    tallaFinal: 8,
    intervalo: 1,
    tallas: TALLAS_CS1,
    tallaBase: '4',
    activo: true,
    equivalencias: [],
  },
];

function pieza(
  id: number,
  descripcion: string,
  tipo: TipoPieza,
  idUnidadMedida: number | null,
  idDepartamento: number | null,
  consumo: number,
  familia = '',
  opciones: Partial<IPieza> = {},
): IPieza {
  return {
    id,
    codigo: String(id),
    descripcion,
    tipo,
    familia,
    idUnidadMedida,
    idDepartamento,
    consumo,
    rendimiento: consumo > 0 ? Math.round((1 / consumo) * 10000) / 10000 : 0,
    piezaBase: false,
    desglose: false,
    aplicaTolerancia: false,
    llevaPorcentajePunto: false,
    controlaRendimiento: false,
    activo: true,
    ...opciones,
  };
}

const CON_PORCENTAJE: Partial<IPieza> = { llevaPorcentajePunto: true, aplicaTolerancia: true };

export const PIEZAS_PRUEBA: IPieza[] = [
  pieza(1, 'CHINELA PIEL', 'pieza', 7, 1, 2.8, 'PIE', { ...CON_PORCENTAJE, piezaBase: true }),
  pieza(4, 'CALZADOR PIEL', 'pieza', 7, 1, 1.2, 'PIE', CON_PORCENTAJE),
  pieza(17, 'CHALECOS PIEL', 'pieza', 7, 1, 0.9, 'PIE', CON_PORCENTAJE),
  pieza(200, 'LENGUA FORRO', 'pieza', 7, 1, 0.6, 'TEX', CON_PORCENTAJE),
  pieza(201, 'CHINELA FORRO', 'pieza', 7, 1, 2.1, 'TEX', CON_PORCENTAJE),
  pieza(204, 'TALONES FORRO', 'pieza', 7, 1, 1, 'TEX', CON_PORCENTAJE),
  pieza(350, 'ESPONJA BULLON', 'pieza', 7, 1, 0.4, 'ESP'),
  pieza(351, 'ESPONJA LENGUA', 'pieza', 7, 1, 0.5, 'ESP'),
  pieza(352, 'ESPONJA CALZADOR', 'pieza', 7, 1, 0.3, 'ESP'),
  pieza(400, 'CHINELA ENTRETELA', 'pieza', 7, 1, 1.8, 'ESP', CON_PORCENTAJE),
  pieza(450, 'BULLON', 'pieza', 7, 1, 0.7, 'SIN'),
  pieza(451, 'LENGUA', 'pieza', 7, 1, 0.8, 'SIN'),
  pieza(453, 'TALONERA', 'pieza', 7, 1, 0.5, 'SIN'),
  pieza(454, 'BULLON EVA', 'pieza', 7, 1, 0.3, 'ESP'),
  pieza(455, 'FUEY FIBRA', 'pieza', 7, 1, 0.4, 'SIN'),
  pieza(651, 'OJILLO', 'pieza', 1, 2, 14, 'AVI'),
  pieza(653, 'TRANSFER', 'pieza', 1, 2, 2, 'AVI'),
  pieza(655, 'CONTRAFUERTE', 'pieza', 2, 3, 1, 'CAS', { desglose: true }),
  pieza(851, 'CASCO', 'pieza', 2, 3, 1, 'CAS', { desglose: true }),
  pieza(853, 'PLANTA', 'pieza', 2, 3, 1, 'PLA', { desglose: true }),
  pieza(854, 'PUNTERA PVC', 'pieza', 2, 3, 1, 'AVI'),
  pieza(855, 'SUELA', 'pieza', 2, 4, 1, 'SUE', { desglose: true }),
  pieza(856, 'AGUJETA', 'pieza', 2, 5, 1, 'AVI'),
  pieza(950, 'ETIQUETA COLGANTE', 'pieza', 1, 5, 1, 'EMP'),
  pieza(951, 'POLIPAPEL', 'pieza', 1, 5, 1, 'EMP'),
  pieza(952, 'PLANTILLA', 'pieza', 2, 5, 1, 'PLA', { desglose: true }),
  pieza(954, 'CAJA', 'pieza', 1, 5, 1, 'EMP'),
  ...[
    'FRECUENCIA', 'CORTE LASER', 'TROQUEL', 'SERIGRAFIA', 'MICROINYECCION', 'METATARSAL', 'BORDADO', 'TAMPOGRAFIA',
    'HILO', 'OBS. CORTE', 'OBS. PESPUNTE', 'OBS. SUPER', 'OBS. MONTADO', 'OBS. TERMINADO', 'FECHA DE ENTREGA ESPECIAL',
  ].map((descripcion, indice) => pieza(1001 + indice, descripcion, 'concepto', null, null, 0)),
];

export const FAMILIAS_MATERIAL_PRUEBA: IFamiliaMaterial[] = [
  { codigo: 'PIE', descripcion: 'Pieles' },
  { codigo: 'TEX', descripcion: 'Textiles' },
  { codigo: 'ESP', descripcion: 'Espumas y entretelas' },
  { codigo: 'SIN', descripcion: 'Sintéticos' },
  { codigo: 'AVI', descripcion: 'Avíos' },
  { codigo: 'CAS', descripcion: 'Cascos y contrafuertes' },
  { codigo: 'PLA', descripcion: 'Plantas y plantillas' },
  { codigo: 'SUE', descripcion: 'Suelas' },
  { codigo: 'EMP', descripcion: 'Empaque' },
];

const CURTIDORA = 'CURTIDORA DEL BAJIO';
const PIELES_LEON = 'PIELES SELECTAS LEON';
const TEXTILES = 'TEXTILES TECNICOS';
const ESPUMAS = 'ESPUMAS INDUSTRIALES';
const SINTETICOS = 'SINTETICOS DE MEXICO';
const AVIOS = 'AVIOS Y HERRAJES';
const CASCOS = 'CASCOS DE SEGURIDAD';
const PLANTAS = 'PLANTAS Y PLANTILLAS';
const EMPAQUES = 'EMPAQUES Y CAJAS';

const PROVEEDORES_PRUEBA: Record<string, [string, number, string][]> = {
  PIEL02041: [[CURTIDORA, 92.5, 'MTL'], [PIELES_LEON, 96, 'MTL']],
  PIEL02007: [[CURTIDORA, 92.5, 'MTL'], [PIELES_LEON, 96, 'MTL']],
  SINT02006: [[TEXTILES, 41.3, 'MTL']],
  SINT02005: [[TEXTILES, 41.3, 'MTL']],
  SINT03001: [[ESPUMAS, 18.75, 'LAM']],
  SINT03003: [[ESPUMAS, 18.75, 'LAM']],
  SINT03026: [[ESPUMAS, 18.75, 'M2']],
  SINT01030: [[SINTETICOS, 58, 'MTL']],
  SINT01024: [[SINTETICOS, 58, 'MTL']],
  SINT03004: [[ESPUMAS, 18.75, 'MTL']],
  SINT01004: [[SINTETICOS, 58, 'M2']],
  ACCE05045: [[AVIOS, 1.85, 'PRS']],
  ACCE04016: [[AVIOS, 1.85, 'PAR']],
  CASC01046: [[CASCOS, 24.6, 'PRS']],
  CASC01062: [[CASCOS, 24.6, 'PRS']],
  PLAN01006: [[PLANTAS, 31.4, 'PRS']],
  ACCE01010: [[AVIOS, 1.85, 'PRS']],
  SUEL01141: [['SUELAS GRAVITY', 118, 'PRS'], ['SUELAS DEL CENTRO', 124.5, 'PRS']],
  CORD02008: [[AVIOS, 1.85, 'PRS']],
  ACCE04032: [[EMPAQUES, 6.2, 'PZA']],
  ACCE06044: [[EMPAQUES, 6.2, 'PZA']],
  PLAN02071: [[PLANTAS, 31.4, 'PRS']],
  CAJA01006: [[EMPAQUES, 6.2, 'PZA']],
};

function proveedoresPrueba(codigo: string): IProveedorMaterial[] {
  return (PROVEEDORES_PRUEBA[codigo] ?? []).map(([proveedor, precio, unidadCompra], indice) => ({
    id: indice + 1,
    proveedor,
    precio,
    moneda: 'MXN',
    unidadCompra,
    principal: indice === 0,
  }));
}

function material(id: number, codigo: string, descripcion: string, idUnidadMedida: number, familia: string, idsCentrosTrabajo: number[], idCorrida: number | null = null): IMaterial {
  return { id, codigo, descripcion, idUnidadMedida, familia, idsCentrosTrabajo, idCorrida, proveedores: proveedoresPrueba(codigo), activo: true };
}

export const MATERIALES_PRUEBA: IMaterial[] = [
  material(1, 'PIEL02041', 'MICROLEATHER G301 BLACK', 7, 'PIE', [1]),
  material(2, 'PIEL02007', 'MICROPIEL GRABADO R8 NEGRO 2 MM SHANGDONG', 7, 'PIE', [1]),
  material(3, 'SINT02006', 'PES AIRMESH A1705 RED 260 GSM', 7, 'TEX', [1, 2]),
  material(4, 'SINT02005', 'PES AIRMESH A1705 BLACK 260 GSM', 7, 'TEX', [1, 2]),
  material(5, 'SINT03001', 'ESPONJA 20 MM 18 KILOS', 7, 'ESP', [1]),
  material(6, 'SINT03003', 'ESPONJA 5 MM 40 KILOS', 7, 'ESP', [1]),
  material(7, 'SINT03026', 'ENTRETELA MONIA_ADVANCEEXU50150', 7, 'ESP', [1]),
  material(8, 'SINT01030', 'PU PIG LEATHER A415 BLACK', 7, 'SIN', [1]),
  material(9, 'SINT01024', 'MICROFIBER GC080 BLACK 0.8 MM', 7, 'SIN', [1]),
  material(10, 'SINT03004', 'EVA NEGRA 1.5 CON STICKER', 7, 'ESP', [1]),
  material(11, 'SINT01004', 'FIBRA DE VIDRIO', 7, 'SIN', [1]),
  material(12, 'ACCE05045', 'OJILLO G-10 NEGRO', 1, 'AVI', [3]),
  material(13, 'ACCE04016', 'KIT DE IMPRESIÓN PARA TRANSFER 35MM', 1, 'AVI', [3]),
  material(14, 'CASC01046', 'CONTRAFUERTE RDXPRO', 2, 'CAS', [4], 3),
  material(15, 'CASC01062', 'CASCO SAFE', 2, 'CAS', [4], 3),
  material(16, 'PLAN01006', 'PLANTA ECCO POLI', 2, 'PLA', [4], 3),
  material(17, 'ACCE01010', 'PUNTERA RDX PVC', 2, 'AVI', [4]),
  material(18, 'SUEL01141', 'SUELA GRAVITY PLUS A NEGRA/ROJO', 2, 'SUE', [5], 3),
  material(19, 'CORD02008', 'CORDON NEGRO ROJO OHIO', 2, 'AVI', [6]),
  material(20, 'ACCE04032', 'ETIQUETA COLGANTE PEGADO 3', 1, 'EMP', [6]),
  material(21, 'ACCE06044', 'PAPEL CAFE IMPRESO', 1, 'EMP', [6]),
  material(22, 'PLAN02071', 'PLANTILLA AIRGONOMIC NEGRO/AQUA', 2, 'PLA', [6], 3),
  material(23, 'CAJA01006', 'CAJA LINE ERGONOMIC', 1, 'EMP', [6]),
];

export const PARAMETROS_COMBINACION_PRUEBA: IParametroCombinacion[] = [
  { id: 1, concepto: 'generacion', usar: false, valorFijo: null },
  { id: 2, concepto: 'color', usar: true, valorFijo: null },
  { id: 3, concepto: 'casco', usar: true, valorFijo: null },
  { id: 4, concepto: 'accesorios', usar: true, valorFijo: null },
  { id: 5, concepto: 'marca', usar: true, valorFijo: '001' },
  { id: 6, concepto: 'clasificacion', usar: false, valorFijo: null },
  { id: 7, concepto: 'material', usar: true, valorFijo: null },
];

export const PERMISOS_PRUEBA_INGENIERIA = ['autorizar-modelo', 'liberar-combinacion'];

import { ClaveCatalogoSimple, IFamiliaMaterial, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { IHorma, IMolde } from '../modelos/horma-molde.interface';
import { IMaterial, IProveedorMaterial } from '../modelos/material.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPieza, TipoPieza } from '../modelos/pieza.interface';
import { ITipoCambioPrecosto } from '../modelos/tipo-cambio.interface';
import { conAuditoria } from './auditoria.datos-prueba';
import { aplicarDiferencia, generarTallas } from '../utilidades/corrida.utilidades';

function registros(filas: [number, string, string, string?, number?][]): IRegistroCatalogo[] {
  return conAuditoria(filas.map(([id, codigo, descripcion, valorExtra, idRelacion]) => ({
    id,
    codigo,
    descripcion,
    valorExtra: valorExtra ?? '',
    idRelacion: idRelacion ?? null,
    activo: true,
  })));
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
  colecciones: registros([[1, '001', 'Primavera-verano', '2026'], [2, '002', 'Otoño-invierno', '2026'], [3, '003', 'Primavera-verano', '2027'], [4, '004', 'Básicos']]),
  recios: registros([[1, 'R01', 'Angosto'], [2, 'R02', 'Normal'], [3, 'R03', 'Ancho']]),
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

export const DEPARTAMENTOS_PRUEBA: IDepartamento[] = conAuditoria([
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
], 10);

export const HORMAS_PRUEBA: IHorma[] = conAuditoria([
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
], 20);

export const MOLDES_PRUEBA: IMolde[] = conAuditoria([
  { id: 1, codigo: 'M01', descripcion: 'MOLDE INDUSTRIAL PU', idCorrida: 1, activo: true, existencias: [0, 0, 0, 0, 1, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 2, 1, 1, 1, 1, 0, 0, 0, 0, 0] },
  { id: 2, codigo: 'M02', descripcion: 'MOLDE DAMA TR', idCorrida: 2, activo: true, existencias: [1, 1, 2, 2, 2, 2, 2, 1, 1, 0, 0] },
], 30);

const TALLAS_C1 = generarTallas({ tallaInicial: 21, tallaFinal: 34.5, intervalo: 0.5 });
const TALLAS_C2 = generarTallas({ tallaInicial: 22, tallaFinal: 27, intervalo: 0.5 });
const TALLAS_CS1 = generarTallas({ tallaInicial: 1, tallaFinal: 8, intervalo: 1 });

export const CORRIDAS_PRUEBA: ICorrida[] = conAuditoria([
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
    porcentajeConsumo: 2,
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
    porcentajeConsumo: 2,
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
    porcentajeConsumo: 0,
    activo: true,
    equivalencias: [],
  },
], 40);

function pieza(
  id: number,
  descripcion: string,
  tipo: TipoPieza,
  idUnidadMedida: number | null,
  idDepartamento: number | null,
  consumo: number,
  opciones: Partial<IPieza> = {},
): IPieza {
  return {
    id,
    codigo: String(id),
    descripcion,
    tipo,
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

export const PIEZAS_PRUEBA: IPieza[] = conAuditoria([
  pieza(1, 'CHINELA PIEL', 'pieza', 7, 1, 2.8, { ...CON_PORCENTAJE, piezaBase: true }),
  pieza(4, 'CALZADOR PIEL', 'pieza', 7, 1, 1.2, CON_PORCENTAJE),
  pieza(17, 'CHALECOS PIEL', 'pieza', 7, 1, 0.9, CON_PORCENTAJE),
  pieza(200, 'LENGUA FORRO', 'pieza', 7, 1, 0.6, CON_PORCENTAJE),
  pieza(201, 'CHINELA FORRO', 'pieza', 7, 1, 2.1, CON_PORCENTAJE),
  pieza(204, 'TALONES FORRO', 'pieza', 7, 1, 1, CON_PORCENTAJE),
  pieza(350, 'ESPONJA BULLON', 'pieza', 7, 1, 0.4),
  pieza(351, 'ESPONJA LENGUA', 'pieza', 7, 1, 0.5),
  pieza(352, 'ESPONJA CALZADOR', 'pieza', 7, 1, 0.3),
  pieza(400, 'CHINELA ENTRETELA', 'pieza', 7, 1, 1.8, CON_PORCENTAJE),
  pieza(450, 'BULLON', 'pieza', 7, 1, 0.7),
  pieza(451, 'LENGUA', 'pieza', 7, 1, 0.8),
  pieza(453, 'TALONERA', 'pieza', 7, 1, 0.5),
  pieza(454, 'BULLON EVA', 'pieza', 7, 1, 0.3),
  pieza(455, 'FUEY FIBRA', 'pieza', 7, 1, 0.4),
  pieza(651, 'OJILLO', 'pieza', 1, 2, 14),
  pieza(653, 'TRANSFER', 'pieza', 1, 2, 2),
  pieza(655, 'CONTRAFUERTE', 'pieza', 2, 3, 1, { desglose: true }),
  pieza(851, 'CASCO', 'pieza', 2, 3, 1, { desglose: true }),
  pieza(853, 'PLANTA', 'pieza', 2, 3, 1, { desglose: true }),
  pieza(854, 'PUNTERA PVC', 'pieza', 2, 3, 1),
  pieza(855, 'SUELA', 'pieza', 2, 4, 1, { desglose: true }),
  pieza(856, 'AGUJETA', 'pieza', 2, 5, 1),
  pieza(950, 'ETIQUETA COLGANTE', 'pieza', 1, 5, 1),
  pieza(951, 'POLIPAPEL', 'pieza', 1, 5, 1),
  pieza(952, 'PLANTILLA', 'pieza', 2, 5, 1, { desglose: true }),
  pieza(954, 'CAJA', 'pieza', 1, 5, 1),
  ...[
    'FRECUENCIA', 'CORTE LASER', 'TROQUEL', 'SERIGRAFIA', 'MICROINYECCION', 'METATARSAL', 'BORDADO', 'TAMPOGRAFIA',
    'HILO', 'OBS. CORTE', 'OBS. PESPUNTE', 'OBS. SUPER', 'OBS. MONTADO', 'OBS. TERMINADO', 'FECHA DE ENTREGA ESPECIAL',
  ].map((descripcion, indice) => pieza(1001 + indice, descripcion, 'concepto', null, null, 0)),
], 50);

export const FAMILIAS_MATERIAL_PRUEBA: IFamiliaMaterial[] = [
  { id: 1, codigo: '00010', descripcion: 'Pieles' },
  { id: 2, codigo: '00020', descripcion: 'Textiles' },
  { id: 3, codigo: '00030', descripcion: 'Espumas y entretelas' },
  { id: 4, codigo: '00040', descripcion: 'Sintéticos' },
  { id: 5, codigo: '00050', descripcion: 'Avíos' },
  { id: 6, codigo: '00060', descripcion: 'Cascos y contrafuertes' },
  { id: 7, codigo: '00070', descripcion: 'Plantas y plantillas' },
  { id: 8, codigo: '00080', descripcion: 'Suelas' },
  { id: 9, codigo: '00090', descripcion: 'Empaque' },
];

export const TIPOS_CAMBIO_PRUEBA: ITipoCambioPrecosto[] = [
  { moneda: 'USD', tipoCambio: 18.2345, fecha: '2026-12-15' },
];

const UNIDAD = { PZA: 1, PAR: 2, PRS: 3, MTL: 4, M2: 6, DM2: 7, LAM: 8 } as const;

const CURTIDORA = 'CURTIDORA DEL BAJIO';
const PIELES_LEON = 'PIELES SELECTAS LEON';
const TEXTILES = 'TEXTILES TECNICOS';
const ESPUMAS = 'ESPUMAS INDUSTRIALES';
const SINTETICOS = 'SINTETICOS DE MEXICO';
const AVIOS = 'AVIOS Y HERRAJES';
const CASCOS = 'CASCOS DE SEGURIDAD';
const PLANTAS = 'PLANTAS Y PLANTILLAS';
const EMPAQUES = 'EMPAQUES Y CAJAS';

type ProveedorPrueba = [string, number, string?, Record<number, number>?];

const PROVEEDORES_PRUEBA: Record<string, ProveedorPrueba[]> = {
  PIEL02041: [[CURTIDORA, 925], [PIELES_LEON, 960]],
  PIEL02007: [[CURTIDORA, 925], [PIELES_LEON, 960]],
  SINT02006: [[TEXTILES, 41.3]],
  SINT02005: [[TEXTILES, 41.3]],
  SINT03001: [[ESPUMAS, 18.75]],
  SINT03003: [[ESPUMAS, 18.75]],
  SINT03026: [[ESPUMAS, 62.4]],
  SINT01030: [[SINTETICOS, 58]],
  SINT01024: [[SINTETICOS, 58]],
  SINT03004: [[ESPUMAS, 18.75]],
  SINT01004: [[SINTETICOS, 3.15, 'USD']],
  ACCE05045: [[AVIOS, 1.85]],
  ACCE04016: [[AVIOS, 1.85]],
  CASC01046: [[CASCOS, 1.35, 'USD']],
  CASC01062: [[CASCOS, 24.6]],
  PLAN01006: [[PLANTAS, 31.4, 'MXN', { 5: 32.1, 6: 32.8, 7: 33.5, 8: 34.2 }]],
  ACCE01010: [[AVIOS, 1.85]],
  SUEL01141: [['SUELAS GRAVITY', 118, 'MXN', { 1: 112, 2: 114, 3: 116, 4: 118, 5: 120, 6: 122, 7: 124, 8: 126 }], ['SUELAS DEL CENTRO', 124.5]],
  CORD02008: [[AVIOS, 1.85]],
  ACCE04032: [[EMPAQUES, 6.2]],
  ACCE06044: [[EMPAQUES, 6.2]],
  PLAN02071: [[PLANTAS, 31.4, 'MXN', { 1: 29.5, 2: 30, 3: 30.5, 4: 31, 5: 31.5, 6: 32, 7: 32.5, 8: 33 }]],
  CAJA01006: [[EMPAQUES, 6.2]],
};

function proveedoresPrueba(codigo: string): IProveedorMaterial[] {
  return (PROVEEDORES_PRUEBA[codigo] ?? []).map(([proveedor, precio, moneda, costosPorPunto], indice) => ({
    id: indice + 1,
    proveedor,
    precio,
    moneda: moneda ?? 'MXN',
    principal: indice === 0,
    ...(costosPorPunto ? { costosPorPunto } : {}),
  }));
}

interface IOpcionesMaterialPrueba {
  compra?: number;
  factor?: number | null;
  idCorrida?: number;
}

function material(id: number, codigo: string, descripcion: string, consumo: number, idFamilia: number, idsCentrosTrabajo: number[], opciones: IOpcionesMaterialPrueba = {}): IMaterial {
  const compra = opciones.compra ?? consumo;
  return {
    id,
    codigo,
    descripcion,
    idFamilia,
    idUnidadCompra: compra,
    idUnidadConsumo: consumo,
    factorEquivalencia: opciones.factor === undefined ? (compra === consumo ? 1 : null) : opciones.factor,
    controlCorrida: opciones.idCorrida !== undefined,
    idCorrida: opciones.idCorrida ?? null,
    idsCentrosTrabajo,
    proveedores: proveedoresPrueba(codigo),
    activo: true,
  };
}

export const MATERIALES_PRUEBA: IMaterial[] = conAuditoria([
  material(1, 'PIEL02041', 'MICROLEATHER G301 BLACK', UNIDAD.DM2, 1, [1], { compra: UNIDAD.M2, factor: 100 }),
  material(2, 'PIEL02007', 'MICROPIEL GRABADO R8 NEGRO 2 MM SHANGDONG', UNIDAD.DM2, 1, [1], { compra: UNIDAD.M2, factor: 100 }),
  material(3, 'SINT02006', 'PES AIRMESH A1705 RED 260 GSM', UNIDAD.DM2, 2, [1, 2], { compra: UNIDAD.MTL, factor: 140 }),
  material(4, 'SINT02005', 'PES AIRMESH A1705 BLACK 260 GSM', UNIDAD.DM2, 2, [1, 2], { compra: UNIDAD.MTL, factor: 140 }),
  material(5, 'SINT03001', 'ESPONJA 20 MM 18 KILOS', UNIDAD.DM2, 3, [1], { compra: UNIDAD.LAM, factor: 20 }),
  material(6, 'SINT03003', 'ESPONJA 5 MM 40 KILOS', UNIDAD.DM2, 3, [1], { compra: UNIDAD.LAM, factor: 20 }),
  material(7, 'SINT03026', 'ENTRETELA MONIA_ADVANCEEXU50150', UNIDAD.DM2, 3, [1], { compra: UNIDAD.M2 }),
  material(8, 'SINT01030', 'PU PIG LEATHER A415 BLACK', UNIDAD.DM2, 4, [1], { compra: UNIDAD.MTL, factor: 137 }),
  material(9, 'SINT01024', 'MICROFIBER GC080 BLACK 0.8 MM', UNIDAD.DM2, 4, [1], { compra: UNIDAD.MTL, factor: 137 }),
  material(10, 'SINT03004', 'EVA NEGRA 1.5 CON STICKER', UNIDAD.DM2, 3, [1], { compra: UNIDAD.LAM, factor: 20 }),
  material(11, 'SINT01004', 'FIBRA DE VIDRIO', UNIDAD.DM2, 4, [1], { compra: UNIDAD.M2, factor: 100 }),
  material(12, 'ACCE05045', 'OJILLO G-10 NEGRO', UNIDAD.PZA, 5, [3]),
  material(13, 'ACCE04016', 'KIT DE IMPRESIÓN PARA TRANSFER 35MM', UNIDAD.PZA, 5, [3]),
  material(14, 'CASC01046', 'CONTRAFUERTE RDXPRO', UNIDAD.PAR, 6, [4], { compra: UNIDAD.PRS, factor: 1, idCorrida: 3 }),
  material(15, 'CASC01062', 'CASCO SAFE', UNIDAD.PAR, 6, [4], { compra: UNIDAD.PRS, factor: 1, idCorrida: 3 }),
  material(16, 'PLAN01006', 'PLANTA ECCO POLI', UNIDAD.PAR, 7, [4], { compra: UNIDAD.PRS, factor: 1, idCorrida: 3 }),
  material(17, 'ACCE01010', 'PUNTERA RDX PVC', UNIDAD.PAR, 5, [4]),
  material(18, 'SUEL01141', 'SUELA GRAVITY PLUS A NEGRA/ROJO', UNIDAD.PAR, 8, [5], { compra: UNIDAD.PRS, factor: 1, idCorrida: 3 }),
  material(19, 'CORD02008', 'CORDON NEGRO ROJO OHIO', UNIDAD.PAR, 5, [6]),
  material(20, 'ACCE04032', 'ETIQUETA COLGANTE PEGADO 3', UNIDAD.PZA, 9, [6]),
  material(21, 'ACCE06044', 'PAPEL CAFE IMPRESO', UNIDAD.PZA, 9, [6]),
  material(22, 'PLAN02071', 'PLANTILLA AIRGONOMIC NEGRO/AQUA', UNIDAD.PAR, 7, [6], { compra: UNIDAD.PRS, factor: 1, idCorrida: 3 }),
  material(23, 'CAJA01006', 'CAJA LINE ERGONOMIC', UNIDAD.PZA, 9, [6]),
], 60);

export const PARAMETROS_COMBINACION_PRUEBA: IParametroCombinacion[] = [
  { id: 1, numero: 1, concepto: 'generacion', usar: false, valorFijo: null },
  { id: 2, numero: 2, concepto: 'color', usar: true, valorFijo: null },
  { id: 3, numero: 3, concepto: 'casco', usar: true, valorFijo: null },
  { id: 4, numero: 4, concepto: 'accesorios', usar: true, valorFijo: null },
  { id: 5, numero: 5, concepto: 'marca', usar: true, valorFijo: '001' },
  { id: 6, numero: 6, concepto: 'clasificacion', usar: false, valorFijo: null },
  { id: 7, numero: 7, concepto: 'material', usar: true, valorFijo: null },
];

export const PERMISOS_PRUEBA_INGENIERIA = ['autorizar-modelo', 'liberar-combinacion'];

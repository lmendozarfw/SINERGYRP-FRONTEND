import {
  DATOS_OTRAS_AREAS_VACIOS,
  ICombinacion,
  IDetalleCombinacion,
  IEquivalenciaCombinacion,
  IImporteCombinacion,
  IValoresCombinacion,
  VALORES_COMBINACION_VACIOS,
} from '../modelos/combinacion.interface';
import { IFotoArchivo } from '../modelos/foto-archivo.interface';
import { IModelo } from '../modelos/modelo.interface';
import { IPiezaModelo } from '../modelos/pieza-modelo.interface';
import { codigoCombinacion, segmentosCodigo, valoresEquivalencia } from '../utilidades/combinacion.utilidades';
import { puntosCorrida, tallasCorrida } from '../utilidades/corrida.utilidades';
import { fotoModelo } from '../utilidades/version-modelo.utilidades';
import { auditoriaPrueba } from './auditoria.datos-prueba';
import { CORRIDAS_PRUEBA, PARAMETROS_COMBINACION_PRUEBA, PIEZAS_PRUEBA, REGISTROS_CATALOGO_PRUEBA } from './catalogos.datos-prueba';

const SUAJES_POR_PIEZA: Record<number, number> = { 1: 1, 201: 4, 204: 2, 451: 3 };
const PORCENTAJE_POR_PIEZA: Record<number, number> = { 1: 3, 201: 2 };
const CONSUMOS_A_MANO_POR_PIEZA: Record<number, Record<number, number>> = { 4: { 28: 1.6 } };

function piezasModelo(idModelo: number, idCorrida: number, idsPieza: number[]): IPiezaModelo[] {
  return idsPieza.map((idPieza, indice) => {
    const pieza = PIEZAS_PRUEBA.find((item) => item.id === idPieza)!;
    return {
      id: idModelo * 100 + indice + 1,
      idPieza,
      idUnidadMedida: pieza.idUnidadMedida,
      idDepartamento: pieza.idDepartamento,
      idCorrida: pieza.tipo === 'concepto' ? null : idCorrida,
      idSuaje: SUAJES_POR_PIEZA[idPieza] ?? null,
      desglose: pieza.desglose,
      consumo: pieza.consumo,
      rendimiento: pieza.rendimiento,
      porcentajePunto: PORCENTAJE_POR_PIEZA[idPieza] ?? null,
      consumosPunto: { ...(CONSUMOS_A_MANO_POR_PIEZA[idPieza] ?? {}) },
    };
  });
}

function tamanosMaterial(tallas: string[]): Record<number, string | null> {
  return Object.fromEntries(tallas.map((_, indice) => [indice + 1, String(Math.min(8, Math.floor(indice / 4) + 1))]));
}

function equivalenciaCorrida(idCorrida: number, idSistema: number): IEquivalenciaCombinacion {
  const corrida = CORRIDAS_PRUEBA.find((item) => item.id === idCorrida)!;
  const sistema = corrida.equivalencias.find((item) => item.id === idSistema)!;
  return { tipo: 'equivalencia', idPiezaModelo: null, idSistemaCorrida: idSistema, valores: valoresEquivalencia(tallasCorrida(corrida), sistema.valores) };
}

const IMPORTES_RDX: IImporteCombinacion[] = [
  { idDepartamento: 1, idCentroCosto: 1, importe: 38.5 },
  { idDepartamento: 2, idCentroCosto: 2, importe: 42 },
  { idDepartamento: 3, idCentroCosto: 3, importe: 25.75 },
];

function detalle(
  piezas: IPiezaModelo[],
  materiales: Record<number, string | null>,
  tallas: string[],
  tallaBase: string,
  textos: Record<number, string> = {},
  extra: Pick<Partial<IDetalleCombinacion>, 'importes'> & { equivalencia?: IEquivalenciaCombinacion } = {},
): IDetalleCombinacion {
  const catalogo = new Map(PIEZAS_PRUEBA.map((pieza) => [pieza.id, pieza]));
  const conMaterial = piezas.filter((pieza) => catalogo.get(pieza.idPieza)?.tipo === 'pieza');
  return {
    piezas: conMaterial.map((pieza) => {
      const base = catalogo.get(pieza.idPieza)!;
      return {
        idPiezaModelo: pieza.id,
        codigoMaterial: materiales[pieza.idPieza] ?? null,
        toleranciaCosto: base.aplicaTolerancia ? 3 : 0,
        toleranciaCompra: base.aplicaTolerancia ? 5 : 0,
        toleranciaProgramacion: base.aplicaTolerancia ? 2 : 0,
        modificable: false,
        llevaPorcentajePunto: base.llevaPorcentajePunto,
      };
    }),
    conceptos: piezas
      .filter((pieza) => catalogo.get(pieza.idPieza)?.tipo === 'concepto')
      .map((pieza) => ({ idPieza: pieza.idPieza, texto: textos[pieza.idPieza] ?? '' })),
    equivalencias: [
      ...piezas.filter((pieza) => pieza.desglose).map((pieza): IEquivalenciaCombinacion => ({ tipo: 'tamano', idPiezaModelo: pieza.id, idSistemaCorrida: null, valores: tamanosMaterial(tallas) })),
      ...(extra.equivalencia ? [extra.equivalencia] : []),
    ],
    importes: extra.importes ?? [],
  };
}

function combinacion(
  id: number,
  codigoModelo: string,
  valores: Partial<IValoresCombinacion>,
  detalleCombinacion: IDetalleCombinacion,
  extra: Partial<ICombinacion> = {},
): ICombinacion {
  const completos = { ...VALORES_COMBINACION_VACIOS, ...valores };
  const codigo = codigoCombinacion(segmentosCodigo(codigoModelo, completos, PARAMETROS_COMBINACION_PRUEBA, REGISTROS_CATALOGO_PRUEBA.accesorios));
  return {
    id,
    codigo,
    valores: completos,
    estado: 'borrador',
    version: 1,
    fechaVigencia: null,
    motivoObsoleta: null,
    detalle: detalleCombinacion,
    sku: {},
    fotos: [],
    ...DATOS_OTRAS_AREAS_VACIOS,
    ...auditoriaPrueba(100 + id),
    versiones: [],
    detalleLiberado: null,
    ...extra,
  };
}

const MATERIALES_RDX: Record<number, string> = {
  1: 'PIEL02041',
  201: 'SINT02005',
  350: 'SINT03001',
  400: 'SINT03026',
  450: 'SINT01030',
  651: 'ACCE05045',
  655: 'CASC01046',
  851: 'CASC01062',
  853: 'PLAN01006',
  855: 'SUEL01141',
  856: 'CORD02008',
  954: 'CAJA01006',
};

const TALLAS_C1 = tallasCorrida(CORRIDAS_PRUEBA[0]);
const TALLAS_C2 = tallasCorrida(CORRIDAS_PRUEBA[1]);

const PIEZAS_RDX = piezasModelo(101, 1, [1, 201, 350, 400, 450, 651, 655, 851, 853, 855, 856, 954, 1002, 1011]);
const PIEZAS_GSX = piezasModelo(102, 1, [1, 4, 201, 204, 352, 451, 653, 851, 853, 855, 856, 952, 954, 1004]);
const PIEZAS_PWR = piezasModelo(103, 1, [1, 17, 201, 400, 453, 651, 655, 851, 853, 855, 856, 954, 1006]);
const PIEZAS_VLT = piezasModelo(105, 2, [1, 200, 351, 451, 653, 853, 855, 952, 954]);

const DETALLE_RDX = detalle(PIEZAS_RDX, MATERIALES_RDX, TALLAS_C1, '27', { 1002: 'Corte láser en chinela', 1011: 'Doble costura en talón' }, {
  importes: IMPORTES_RDX,
  equivalencia: equivalenciaCorrida(1, 1),
});
const DETALLE_RDX_V1 = { ...DETALLE_RDX, importes: IMPORTES_RDX.slice(0, 2), piezas: DETALLE_RDX.piezas.map((pieza) => pieza.idPiezaModelo === 10101 ? { ...pieza, codigoMaterial: 'PIEL02007' } : pieza) };

const SKU_RDX: Record<number, string> = Object.fromEntries(TALLAS_C1.slice(8, 20).map((_, indice) => [indice + 9, 'R' + String(101 + indice)]));

function puntosDeCorrida(idCorrida: number, sinExtremos = false): number[] {
  const puntos = puntosCorrida(CORRIDAS_PRUEBA.find((corrida) => corrida.id === idCorrida));
  return sinExtremos ? puntos.slice(1, -1) : puntos;
}

function foto(id: number, ruta: string): IFotoArchivo {
  return { id, ruta, principal: true };
}

function fecha(texto: string): Date {
  return new Date(texto);
}

const MODELOS_BASE: Omit<IModelo, 'fotoAutorizada'>[] = [
  {
    id: 101,
    codigo: 'RDX',
    descripcion: 'Bota industrial RDX Pro',
    idCategoria: 1,
    idMarca: 1,
    idLinea: 1,
    genero: 'H',
    idColeccion: 1,
    idHorma: 1,
    idMolde: 1,
    construccion: 'M',
    idRecio: 1,
    activo: true,
    creadoPor: 'Laura Méndez',
    creadoEn: fecha('2026-03-04T10:00:00'),
    modificadoPor: 'Jorge Ramírez',
    modificadoEn: fecha('2026-11-28T16:20:00'),
    origen: 'pdp',
    fotos: [foto(1, 'assets/mock/ingenieria-producto/modelo-rdx.jpg')],
    rutaFichaTecnica: null,
    rutaVideo: null,
    claveSat: '53111600',
    idCorrida: 1,
    puntosProcesados: puntosDeCorrida(1, true),
    piezas: PIEZAS_RDX,
    combinaciones: [
      combinacion(1, 'RDX', { color: 'NEG', casco: 'A', accesorios: ['D', 'B'], material: 'PIEL02041' }, DETALLE_RDX, {
        estado: 'liberada',
        version: 2,
        fechaVigencia: fecha('2026-11-28T16:20:00'),
        sku: SKU_RDX,
        fotos: [foto(11, 'assets/mock/ingenieria-producto/modelo-rdx.jpg')],
        idFraccionArancelaria: 1,
        leyendaFacturacion: 'BOTA INDUSTRIAL CON CASQUILLO DIELÉCTRICO',
        leyendaAdicional: 'HECHO EN MÉXICO',
        unidadAduana: 1,
        pesoCaja: 1.85,
        detalleLiberado: DETALLE_RDX,
        versiones: [
          { numero: 1, estado: 'obsoleta', fechaLiberacion: fecha('2026-06-10T12:00:00'), usuario: 'ingenieria', cambios: [] },
          { numero: 2, estado: 'liberada', fechaLiberacion: fecha('2026-11-28T16:20:00'), usuario: 'ingenieria', cambios: ['CHINELA PIEL · material: PIEL02007 → PIEL02041'] },
        ],
      }),
      combinacion(2, 'RDX', { color: 'CAF', casco: 'C', accesorios: [], material: 'PIEL02007' }, { ...DETALLE_RDX_V1, piezas: DETALLE_RDX_V1.piezas.map((pieza) => pieza.idPiezaModelo === 10112 ? { ...pieza, codigoMaterial: null } : pieza) }),
    ],
    estadoRevision: 'autorizado',
    motivoRechazo: null,
    versionAutorizada: 2,
    enNuevaVersion: false,
    versiones: [
      { numero: 1, fecha: fecha('2026-06-09T09:30:00'), usuario: 'ingenieria', cambios: ['Primera autorización'] },
      { numero: 2, fecha: fecha('2026-11-27T11:15:00'), usuario: 'ingenieria', cambios: ['Se agregó la pieza OBS. PESPUNTE'] },
    ],
    historial: [
      { id: 1, fecha: fecha('2026-03-04T10:00:00'), usuario: 'pdp', tipo: 'alta', comentario: 'Recibido desde PDP' },
      { id: 2, fecha: fecha('2026-06-09T09:30:00'), usuario: 'ingenieria', tipo: 'autorizacion', comentario: 'Versión 1' },
      { id: 3, fecha: fecha('2026-06-10T12:00:00'), usuario: 'ingenieria', tipo: 'liberacion-combinacion', comentario: 'RDX-NEG-A-BD-001-PIEL02041 versión 1' },
      { id: 4, fecha: fecha('2026-11-20T08:45:00'), usuario: 'ingenieria', tipo: 'nueva-version', comentario: null },
      { id: 5, fecha: fecha('2026-11-27T11:15:00'), usuario: 'ingenieria', tipo: 'autorizacion', comentario: 'Versión 2' },
      { id: 6, fecha: fecha('2026-11-28T16:20:00'), usuario: 'ingenieria', tipo: 'liberacion-combinacion', comentario: 'RDX-NEG-A-BD-001-PIEL02041 versión 2' },
    ],
  },
  {
    id: 102,
    codigo: 'GSX',
    descripcion: 'Zapato de seguridad GSX',
    idCategoria: 2,
    idMarca: 1,
    idLinea: 1,
    genero: 'H',
    idColeccion: 2,
    idHorma: 1,
    idMolde: 1,
    construccion: 'P',
    idRecio: null,
    activo: true,
    creadoPor: 'Jorge Ramírez',
    creadoEn: fecha('2026-08-12T09:00:00'),
    modificadoPor: 'Ana Torres',
    modificadoEn: fecha('2026-12-10T13:05:00'),
    origen: 'pdp',
    fotos: [foto(2, 'assets/mock/ingenieria-producto/modelo-gsx.webp')],
    rutaFichaTecnica: null,
    rutaVideo: null,
    claveSat: '53111600',
    idCorrida: 1,
    puntosProcesados: puntosDeCorrida(1),
    piezas: PIEZAS_GSX,
    combinaciones: [
      combinacion(3, 'GSX', { color: 'NEG', casco: 'C', accesorios: ['R'], material: 'PIEL02041' }, detalle(PIEZAS_GSX, {
        1: 'PIEL02041', 4: 'PIEL02041', 201: 'SINT02005', 204: 'SINT02005', 352: 'SINT03003', 451: 'SINT01024', 653: 'ACCE04016',
        851: 'CASC01062', 853: 'PLAN01006', 855: 'SUEL01141', 856: 'CORD02008', 952: 'PLAN02071', 954: 'CAJA01006',
      }, TALLAS_C1, '27', { 1004: 'Logotipo en lengüeta' }), { idFraccionArancelaria: 2 }),
    ],
    estadoRevision: 'en-revision',
    motivoRechazo: null,
    versionAutorizada: null,
    enNuevaVersion: false,
    versiones: [],
    historial: [
      { id: 1, fecha: fecha('2026-08-12T09:00:00'), usuario: 'pdp', tipo: 'alta', comentario: 'Recibido desde PDP' },
      { id: 2, fecha: fecha('2026-12-10T13:05:00'), usuario: 'ingenieria', tipo: 'envio-revision', comentario: null },
    ],
  },
  {
    id: 103,
    codigo: 'PWR',
    descripcion: 'Bota dieléctrica PWR',
    idCategoria: 1,
    idMarca: 2,
    idLinea: 1,
    genero: 'H',
    idColeccion: 2,
    idHorma: 1,
    idMolde: 1,
    construccion: 'I',
    idRecio: 2,
    activo: true,
    creadoPor: 'Ana Torres',
    creadoEn: fecha('2026-09-01T09:00:00'),
    modificadoPor: 'Laura Méndez',
    modificadoEn: fecha('2026-12-08T10:40:00'),
    origen: 'migrado',
    fotos: [foto(3, 'assets/mock/ingenieria-producto/modelo-pwr.jpg')],
    rutaFichaTecnica: null,
    rutaVideo: null,
    claveSat: '53111600',
    idCorrida: 1,
    puntosProcesados: puntosDeCorrida(1),
    piezas: PIEZAS_PWR,
    combinaciones: [
      combinacion(4, 'PWR', { color: 'MIE', casco: 'C', accesorios: ['D'], material: 'PIEL02007' }, detalle(PIEZAS_PWR, {
        1: 'PIEL02007', 17: 'PIEL02007', 201: 'SINT02005', 400: 'SINT03026', 851: 'CASC01062',
      }, TALLAS_C1, '27'), { idFraccionArancelaria: 1 }),
    ],
    estadoRevision: 'en-edicion',
    motivoRechazo: 'Falta capturar materiales de la combinación MIE y revisar el consumo de la chinela.',
    versionAutorizada: null,
    enNuevaVersion: false,
    versiones: [],
    historial: [
      { id: 1, fecha: fecha('2026-09-01T09:00:00'), usuario: 'migracion', tipo: 'alta', comentario: 'Migrado del sistema anterior' },
      { id: 2, fecha: fecha('2026-12-05T17:10:00'), usuario: 'ingenieria', tipo: 'envio-revision', comentario: null },
      { id: 3, fecha: fecha('2026-12-08T10:40:00'), usuario: 'ingenieria', tipo: 'rechazo', comentario: 'Falta capturar materiales de la combinación MIE y revisar el consumo de la chinela.' },
    ],
  },
  {
    id: 104,
    codigo: 'TRK',
    descripcion: 'Botín de trabajo TRK',
    idCategoria: 3,
    idMarca: 1,
    idLinea: 2,
    genero: 'M',
    idColeccion: 3,
    idHorma: 2,
    idMolde: 2,
    construccion: 'V',
    idRecio: null,
    activo: true,
    creadoPor: 'Laura Méndez',
    creadoEn: fecha('2026-12-01T09:00:00'),
    modificadoPor: 'Jorge Ramírez',
    modificadoEn: fecha('2026-12-01T09:00:00'),
    origen: 'pdp',
    fotos: [],
    rutaFichaTecnica: null,
    rutaVideo: null,
    claveSat: '',
    idCorrida: null,
    puntosProcesados: [],
    piezas: [],
    combinaciones: [],
    estadoRevision: 'en-edicion',
    motivoRechazo: null,
    versionAutorizada: null,
    enNuevaVersion: false,
    versiones: [],
    historial: [{ id: 1, fecha: fecha('2026-12-01T09:00:00'), usuario: 'pdp', tipo: 'alta', comentario: 'Recibido desde PDP' }],
  },
  {
    id: 105,
    codigo: 'VLT',
    descripcion: 'Zapato confort VLT',
    idCategoria: 2,
    idMarca: 1,
    idLinea: 2,
    genero: 'M',
    idColeccion: null,
    idHorma: 2,
    idMolde: 2,
    construccion: 'P',
    idRecio: 3,
    activo: false,
    creadoPor: 'Jorge Ramírez',
    creadoEn: fecha('2025-02-10T09:00:00'),
    modificadoPor: 'Ana Torres',
    modificadoEn: fecha('2026-05-02T09:00:00'),
    origen: 'migrado',
    fotos: [],
    rutaFichaTecnica: null,
    rutaVideo: null,
    claveSat: '53111600',
    idCorrida: 2,
    puntosProcesados: puntosDeCorrida(2),
    piezas: PIEZAS_VLT,
    combinaciones: [
      combinacion(5, 'VLT', { color: 'GRI', casco: 'S', accesorios: [], material: 'PIEL02041' }, detalle(PIEZAS_VLT, {
        1: 'PIEL02041', 200: 'SINT02006', 351: 'SINT03003', 451: 'SINT01024', 653: 'ACCE04016', 853: 'PLAN01006', 855: 'SUEL01141', 952: 'PLAN02071', 954: 'CAJA01006',
      }, TALLAS_C2, '24'), {
        estado: 'liberada',
        version: 1,
        fechaVigencia: fecha('2025-03-01T09:00:00'),
        idFraccionArancelaria: 2,
        leyendaFacturacion: 'ZAPATO DE DAMA',
        versiones: [{ numero: 1, estado: 'liberada', fechaLiberacion: fecha('2025-03-01T09:00:00'), usuario: 'ingenieria', cambios: [] }],
      }),
    ],
    estadoRevision: 'autorizado',
    motivoRechazo: null,
    versionAutorizada: 1,
    enNuevaVersion: false,
    versiones: [{ numero: 1, fecha: fecha('2025-02-28T09:00:00'), usuario: 'ingenieria', cambios: ['Primera autorización'] }],
    historial: [
      { id: 1, fecha: fecha('2025-02-10T09:00:00'), usuario: 'migracion', tipo: 'alta', comentario: 'Migrado del sistema anterior' },
      { id: 2, fecha: fecha('2025-02-28T09:00:00'), usuario: 'ingenieria', tipo: 'autorizacion', comentario: 'Versión 1' },
    ],
  },
];

const PIEZA_AGREGADA_RDX_V2 = 1011;

function conFotos(modelo: Omit<IModelo, 'fotoAutorizada'>): IModelo {
  const completo: IModelo = { ...modelo, fotoAutorizada: null };
  const foto = modelo.versionAutorizada ? fotoModelo(completo) : null;
  const versiones = modelo.versiones.map((version) => {
    if (version.numero === modelo.versionAutorizada) {
      return { ...version, foto };
    }
    if (modelo.id === 101 && version.numero === 1 && foto) {
      return { ...version, foto: { ...foto, piezas: foto.piezas.filter((pieza) => pieza.idPieza !== PIEZA_AGREGADA_RDX_V2) } };
    }
    return version;
  });
  const combinaciones = modelo.combinaciones.map((item) => ({
    ...item,
    versiones: item.versiones.map((version) => {
      if (version.numero === item.version && item.detalleLiberado) {
        return { ...version, detalle: structuredClone(item.detalleLiberado) };
      }
      if (modelo.id === 101 && item.id === 1 && version.numero === 1) {
        return { ...version, detalle: structuredClone(DETALLE_RDX_V1) };
      }
      return version;
    }),
  }));
  return { ...completo, fotoAutorizada: foto, versiones, combinaciones };
}

export const MODELOS_PRUEBA: IModelo[] = MODELOS_BASE.map(conFotos);

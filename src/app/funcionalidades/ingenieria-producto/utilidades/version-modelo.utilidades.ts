import { IRegistroBasico, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IFotoModelo, IModelo } from '../modelos/modelo.interface';
import { IPiezaModelo } from '../modelos/pieza-modelo.interface';
import { IPieza } from '../modelos/pieza.interface';
import { tallaDePunto } from './corrida.utilidades';

export const MAXIMO_CAMBIOS_RESUMEN = 8;

export interface IFuenteCatalogosCambios {
  piezas(): IPieza[];
  corridas(): ICorrida[];
  departamentos(): IRegistroBasico[];
  registrosDe(clave: 'unidades-medida' | 'suajes'): IRegistroCatalogo[];
}

export function contextoCambiosModelo(catalogos: IFuenteCatalogosCambios): IContextoCambiosModelo {
  return {
    piezas: catalogos.piezas(),
    corridas: catalogos.corridas(),
    unidades: catalogos.registrosDe('unidades-medida'),
    departamentos: catalogos.departamentos(),
    suajes: catalogos.registrosDe('suajes'),
  };
}

export interface IContextoCambiosModelo {
  piezas: IPieza[];
  corridas: ICorrida[];
  unidades: IRegistroCatalogo[];
  departamentos: IRegistroBasico[];
  suajes: IRegistroCatalogo[];
}

type CampoPieza = Exclude<keyof IPiezaModelo, 'id'>;

export function fotoModelo(modelo: IModelo): IFotoModelo {
  return {
    idCorrida: modelo.idCorrida,
    puntosProcesados: [...modelo.puntosProcesados],
    piezas: modelo.piezas.map((pieza) => ({ ...pieza })),
    combinaciones: modelo.combinaciones.map((combinacion) => ({ id: combinacion.id, codigo: combinacion.codigo })),
  };
}

export function cambiosModelo(foto: IFotoModelo, modelo: IModelo, contexto: IContextoCambiosModelo): string[] {
  const actual = fotoModelo(modelo);
  const cambios: string[] = [];
  const codigoCorrida = (id: number | null) => contexto.corridas.find((corrida) => corrida.id === id)?.codigo ?? vacio(id);
  if (foto.idCorrida !== actual.idCorrida) {
    cambios.push('Corrida: ' + codigoCorrida(foto.idCorrida) + ' → ' + codigoCorrida(actual.idCorrida));
  }
  const corridaAntes = contexto.corridas.find((corrida) => corrida.id === foto.idCorrida);
  const corridaAhora = contexto.corridas.find((corrida) => corrida.id === actual.idCorrida);
  const agregadas = actual.puntosProcesados.filter((punto) => !foto.puntosProcesados.includes(punto)).map((punto) => tallaDePunto(corridaAhora, punto));
  const quitadas = foto.puntosProcesados.filter((punto) => !actual.puntosProcesados.includes(punto)).map((punto) => tallaDePunto(corridaAntes, punto));
  if (agregadas.length) {
    cambios.push('Tallas a procesar · agregadas: ' + agregadas.join(', '));
  }
  if (quitadas.length) {
    cambios.push('Tallas a procesar · quitadas: ' + quitadas.join(', '));
  }
  const nombrePieza = (pieza: IPiezaModelo) => 'Pieza ' + (contexto.piezas.find((item) => item.id === pieza.idPieza)?.descripcion ?? pieza.idPieza);
  const registro = (registros: IRegistroBasico[], id: number | null, campo: 'codigo' | 'descripcion') =>
    registros.find((item) => item.id === id)?.[campo] ?? vacio(id);
  const campos: [CampoPieza, string, (valor: IPiezaModelo) => string][] = [
    ['idPieza', 'pieza', (pieza) => contexto.piezas.find((item) => item.id === pieza.idPieza)?.descripcion ?? String(pieza.idPieza)],
    ['idUnidadMedida', 'unidad', (pieza) => registro(contexto.unidades, pieza.idUnidadMedida, 'codigo')],
    ['idCorrida', 'corrida', (pieza) => codigoCorrida(pieza.idCorrida)],
    ['idDepartamento', 'departamento', (pieza) => registro(contexto.departamentos, pieza.idDepartamento, 'descripcion')],
    ['idSuaje', 'suaje', (pieza) => registro(contexto.suajes, pieza.idSuaje, 'codigo')],
    ['consumo', 'consumo', (pieza) => String(pieza.consumo)],
    ['rendimiento', 'rendimiento', (pieza) => String(pieza.rendimiento)],
    ['desglose', 'desglose', (pieza) => (pieza.desglose ? 'sí' : 'no')],
  ];
  const antes = new Map(foto.piezas.map((pieza) => [pieza.id, pieza]));
  const ahora = new Map(actual.piezas.map((pieza) => [pieza.id, pieza]));
  for (const pieza of actual.piezas) {
    const previa = antes.get(pieza.id);
    if (!previa) {
      cambios.push(nombrePieza(pieza) + ': se agregó');
      continue;
    }
    for (const [campo, etiqueta, texto] of campos) {
      if (previa[campo] !== pieza[campo]) {
        cambios.push(nombrePieza(pieza) + ' · ' + etiqueta + ': ' + texto(previa) + ' → ' + texto(pieza));
      }
    }
  }
  for (const pieza of foto.piezas) {
    if (!ahora.has(pieza.id)) {
      cambios.push(nombrePieza(pieza) + ': se quitó');
    }
  }
  const combinacionesAntes = new Set(foto.combinaciones.map((combinacion) => combinacion.id));
  const combinacionesAhora = new Set(actual.combinaciones.map((combinacion) => combinacion.id));
  for (const combinacion of actual.combinaciones) {
    if (!combinacionesAntes.has(combinacion.id)) {
      cambios.push('Combinación ' + combinacion.codigo + ': se agregó');
    }
  }
  for (const combinacion of foto.combinaciones) {
    if (!combinacionesAhora.has(combinacion.id)) {
      cambios.push('Combinación ' + combinacion.codigo + ': se quitó');
    }
  }
  return cambios;
}

export function resumenCambios(cambios: string[], maximo = MAXIMO_CAMBIOS_RESUMEN): string[] {
  if (cambios.length <= maximo) {
    return cambios;
  }
  const restantes = cambios.length - maximo;
  return [...cambios.slice(0, maximo), 'y ' + restantes + (restantes === 1 ? ' cambio más' : ' cambios más')];
}

function vacio(valor: unknown): string {
  return valor === null || valor === undefined ? 'vacío' : String(valor);
}

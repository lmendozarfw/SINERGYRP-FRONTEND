import { IRegistroBasico, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICombinacion } from '../modelos/combinacion.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IConsumoPorTalla, IRenglonListaMateriales, IResumenCaptura } from '../modelos/lista-combinaciones.interface';
import { IMaterial } from '../modelos/material.interface';
import { IModelo } from '../modelos/modelo.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPrecostoCombinacion } from '../modelos/precosto.interface';
import { IPieza } from '../modelos/pieza.interface';
import { ITipoCambioPrecosto } from '../modelos/tipo-cambio.interface';
import { consumoTalla, piezasConMaterial, piezasSinMaterial, valoresEfectivos } from './combinacion.utilidades';
import { tallasCorrida, tallasDePuntos } from './corrida.utilidades';
import { precostoPiezas, renglonesImporte, tallasMaterialBase } from './precosto.utilidades';

export interface IContextoListaCombinaciones {
  piezas: IPieza[];
  materiales: IMaterial[];
  corridas: ICorrida[];
  departamentos: IRegistroBasico[];
  unidades: IRegistroCatalogo[];
  parametros: IParametroCombinacion[];
  centrosCostos: IRegistroCatalogo[];
  fracciones: IRegistroCatalogo[];
  tiposCambio: ITipoCambioPrecosto[];
}

export function resumenMateriales(combinacion: ICombinacion, modelo: IModelo, catalogoPiezas: IPieza[]): IResumenCaptura {
  const total = piezasConMaterial(modelo.piezas, catalogoPiezas).length;
  const faltan = piezasSinMaterial(combinacion, modelo.piezas, catalogoPiezas).length;
  if (total === 0 || faltan === total) {
    return { estado: 'sin-capturar', texto: 'Sin capturar' };
  }
  if (faltan === 0) {
    return { estado: 'completo', texto: 'Completos' };
  }
  return { estado: 'parcial', texto: 'Faltan ' + faltan };
}

export function resumenSku(combinacion: ICombinacion, puntosProcesados: number[]): IResumenCaptura {
  if (!puntosProcesados.length) {
    return { estado: 'sin-capturar', texto: 'Sin tallas a procesar' };
  }
  const capturados = puntosProcesados.filter((punto) => combinacion.sku[punto]?.trim()).length;
  if (capturados === 0) {
    return { estado: 'sin-capturar', texto: 'Sin capturar' };
  }
  if (capturados >= puntosProcesados.length) {
    return { estado: 'completo', texto: 'Completos' };
  }
  return { estado: 'parcial', texto: capturados + ' de ' + puntosProcesados.length };
}

export function materialBase(combinacion: ICombinacion, parametros: IParametroCombinacion[], materiales: IMaterial[]): string {
  const codigo = valoresEfectivos(combinacion.valores, parametros).material;
  if (!codigo) {
    return '—';
  }
  const material = materiales.find((item) => item.codigo === codigo);
  return material ? material.codigo + ' · ' + material.descripcion : codigo;
}

export function tallasProcesadasModelo(modelo: IModelo, corridas: ICorrida[]): string[] {
  return tallasDePuntos(corridas.find((item) => item.id === modelo.idCorrida), modelo.puntosProcesados);
}

export function listaMateriales(modelo: IModelo, combinacion: ICombinacion, contexto: IContextoListaCombinaciones): IRenglonListaMateriales[] {
  const catalogo = new Map(contexto.piezas.map((pieza) => [pieza.id, pieza]));
  const materiales = new Map(contexto.materiales.map((material) => [material.codigo, material]));
  const detalles = new Map(combinacion.detalle.piezas.map((pieza) => [pieza.idPiezaModelo, pieza]));
  const textos = new Map(combinacion.detalle.conceptos.map((concepto) => [concepto.idPieza, concepto.texto]));
  return modelo.piezas.map((piezaModelo): IRenglonListaMateriales => {
    const pieza = catalogo.get(piezaModelo.idPieza);
    const tipo = pieza?.tipo ?? 'pieza';
    const comun = {
      idPiezaModelo: piezaModelo.id,
      tipo,
      pieza: pieza ? pieza.codigo + ' · ' + pieza.descripcion : 'Pieza ' + piezaModelo.idPieza,
      departamento: contexto.departamentos.find((item) => item.id === piezaModelo.idDepartamento)?.descripcion ?? '—',
      unidad: contexto.unidades.find((item) => item.id === piezaModelo.idUnidadMedida)?.codigo ?? '—',
    };
    if (tipo === 'concepto') {
      return { ...comun, material: null, codigoMaterial: null, texto: textos.get(piezaModelo.idPieza) || null, consumo: null, rendimiento: null, tolerancias: null, modificable: null, llevaPorcentajePunto: null };
    }
    const detalle = detalles.get(piezaModelo.id);
    const codigo = detalle?.codigoMaterial ?? null;
    const material = codigo ? materiales.get(codigo) : undefined;
    return {
      ...comun,
      material: codigo ? (material ? material.codigo + ' · ' + material.descripcion : codigo) : null,
      codigoMaterial: codigo,
      texto: null,
      consumo: piezaModelo.consumo,
      rendimiento: piezaModelo.rendimiento,
      tolerancias: detalle ? { costo: detalle.toleranciaCosto, compra: detalle.toleranciaCompra, programacion: detalle.toleranciaProgramacion } : null,
      modificable: detalle?.modificable ?? null,
      llevaPorcentajePunto: detalle?.llevaPorcentajePunto ?? pieza?.llevaPorcentajePunto ?? null,
    };
  });
}

export function precostoListaMateriales(renglones: IRenglonListaMateriales[], modelo: IModelo, combinacion: ICombinacion, contexto: IContextoListaCombinaciones): IPrecostoCombinacion {
  const corrida = contexto.corridas.find((item) => item.id === modelo.idCorrida);
  const tallas = tallasMaterialBase(combinacion.detalle, tallasCorrida(corrida), corrida?.tallaBase ?? '');
  return precostoPiezas(
    renglones
      .filter((renglon) => renglon.tipo === 'pieza')
      .map((renglon) => ({ idPiezaModelo: renglon.idPiezaModelo, codigoMaterial: renglon.codigoMaterial, consumo: renglon.consumo ?? 0, tallaMaterial: tallas.get(renglon.idPiezaModelo) ?? null })),
    contexto,
    renglonesImporte(combinacion.detalle.importes ?? [], contexto.departamentos, contexto.centrosCostos),
  );
}

export function consumoPorTalla(modelo: IModelo, combinacion: ICombinacion, contexto: IContextoListaCombinaciones): IConsumoPorTalla {
  const corrida = contexto.corridas.find((item) => item.id === modelo.idCorrida);
  const tallaBase = corrida ? corrida.tallaBase : '';
  const procesados = new Set(modelo.puntosProcesados);
  const catalogo = new Map(contexto.piezas.map((pieza) => [pieza.id, pieza]));
  const detalles = new Map(combinacion.detalle.piezas.map((pieza) => [pieza.idPiezaModelo, pieza]));
  const piezas = piezasConMaterial(modelo.piezas, contexto.piezas);
  const columnas = piezas.map((piezaModelo) => {
    const pieza = catalogo.get(piezaModelo.idPieza);
    return {
      idPiezaModelo: piezaModelo.id,
      pieza: pieza ? pieza.codigo + ' · ' + pieza.descripcion : 'Pieza ' + piezaModelo.idPieza,
      llevaPorcentajePunto: detalles.get(piezaModelo.id)?.llevaPorcentajePunto ?? pieza?.llevaPorcentajePunto ?? false,
    };
  });
  const filas = tallasCorrida(corrida).map((talla, indiceTalla) => ({
    talla,
    esBase: talla === tallaBase,
    seProcesa: procesados.has(indiceTalla + 1),
    consumos: piezas.map((piezaModelo, indice) => (columnas[indice].llevaPorcentajePunto
      ? consumoTalla(piezaModelo.consumo, combinacion.detalle.porcentajes[indiceTalla + 1])
      : piezaModelo.consumo)),
  }));
  return { tallaBase, columnas, filas };
}

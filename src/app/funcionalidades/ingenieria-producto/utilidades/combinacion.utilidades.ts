import {
  ETIQUETAS_CONCEPTO_COMBINACION,
  INTERVALO_CENTRAL_MAXIMO,
  LARGO_MAXIMO_CODIGO_COMBINACION,
  MAXIMO_CARACTERES_ACCESORIOS,
  ORDEN_CONCEPTOS_COMBINACION,
  PORCENTAJE_CENTRAL_MAXIMO,
  PORCENTAJE_PUNTO_MAXIMO,
  PORCENTAJE_PUNTO_MINIMO,
} from '../constantes/ingenieria-producto.constantes';
import { IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICombinacion, IDetalleCombinacion, IValoresCombinacion } from '../modelos/combinacion.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { IMaterial } from '../modelos/material.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPiezaModelo } from '../modelos/pieza-modelo.interface';
import { IPieza } from '../modelos/pieza.interface';

export function ordenarAccesorios(codigos: string[], accesorios: IRegistroCatalogo[]): string[] {
  const orden = new Map(accesorios.map((accesorio) => [accesorio.codigo, Number(accesorio.valorExtra) || 0]));
  return [...new Set(codigos)].sort((a, b) => (orden.get(a) ?? 0) - (orden.get(b) ?? 0) || a.localeCompare(b));
}

export function valoresEfectivos(valores: IValoresCombinacion, parametros: IParametroCombinacion[]): IValoresCombinacion {
  const efectivos: IValoresCombinacion = { ...valores, accesorios: [...valores.accesorios] };
  for (const parametro of parametros) {
    if (!parametro.usar || !parametro.valorFijo) {
      continue;
    }
    if (parametro.concepto === 'accesorios') {
      efectivos.accesorios = parametro.valorFijo.split('');
    } else {
      efectivos[parametro.concepto] = parametro.valorFijo;
    }
  }
  return efectivos;
}

export function segmentosCodigo(
  codigoModelo: string,
  valores: IValoresCombinacion,
  parametros: IParametroCombinacion[],
  accesorios: IRegistroCatalogo[],
): string[] {
  const usados = new Set(parametros.filter((parametro) => parametro.usar).map((parametro) => parametro.concepto));
  const efectivos = valoresEfectivos(valores, parametros);
  const segmentos = [codigoModelo];
  for (const concepto of ORDEN_CONCEPTOS_COMBINACION) {
    if (!usados.has(concepto)) {
      continue;
    }
    const valor = concepto === 'accesorios'
      ? ordenarAccesorios(efectivos.accesorios, accesorios).join('')
      : efectivos[concepto] ?? '';
    if (valor) {
      segmentos.push(valor);
    }
  }
  return segmentos;
}

export function codigoCombinacion(segmentos: string[]): string {
  return segmentos.join('');
}

export function codigoConGuiones(segmentos: string[]): string {
  return segmentos.join('-');
}

export function erroresValoresCombinacion(valores: IValoresCombinacion, parametros: IParametroCombinacion[], codigo: string): string[] {
  const errores: string[] = [];
  for (const parametro of parametros) {
    if (!parametro.usar || parametro.valorFijo) {
      continue;
    }
    const valor = parametro.concepto === 'accesorios' ? valores.accesorios.length : valores[parametro.concepto];
    if (!valor && parametro.concepto !== 'accesorios') {
      errores.push('Elige ' + ETIQUETAS_CONCEPTO_COMBINACION[parametro.concepto].toLowerCase() + '.');
    }
  }
  const caracteresAccesorios = valores.accesorios.join('').length;
  if (caracteresAccesorios > MAXIMO_CARACTERES_ACCESORIOS) {
    errores.push('Los accesorios juntos admiten máximo ' + MAXIMO_CARACTERES_ACCESORIOS + ' caracteres (tienen ' + caracteresAccesorios + ').');
  }
  if (codigo.length > LARGO_MAXIMO_CODIGO_COMBINACION) {
    errores.push('El código tiene ' + codigo.length + ' caracteres; el máximo es ' + LARGO_MAXIMO_CODIGO_COMBINACION + '.');
  }
  return errores;
}

export function grupoPieza(pieza: IPiezaModelo): string {
  return (pieza.idDepartamento ?? 0) + '/' + (pieza.idUnidadMedida ?? 0);
}

export function materialesPermitidos(
  pieza: Pick<IPiezaModelo, 'idUnidadMedida' | 'idDepartamento'>,
  materiales: IMaterial[],
  departamentos: Pick<IDepartamento, 'id' | 'centrosTrabajo'>[],
): IMaterial[] {
  const centros = departamentos.find((departamento) => departamento.id === pieza.idDepartamento)?.centrosTrabajo.map((centro) => centro.idCentroTrabajo) ?? [];
  return materiales.filter((material) =>
    material.activo
    && material.idUnidadMedida === pieza.idUnidadMedida
    && material.idsCentrosTrabajo.some((idCentro) => centros.includes(idCentro)),
  );
}

export function materialGeneral(idsPiezaModelo: number[], detalle: IDetalleCombinacion): string | null {
  const ids = new Set(idsPiezaModelo);
  const codigos = new Set(detalle.piezas.filter((pieza) => ids.has(pieza.idPiezaModelo)).map((pieza) => pieza.codigoMaterial));
  return codigos.size === 1 ? [...codigos][0] : null;
}

export function piezasConMaterial(piezasModelo: IPiezaModelo[], catalogoPiezas: IPieza[]): IPiezaModelo[] {
  const tipos = new Map(catalogoPiezas.map((pieza) => [pieza.id, pieza.tipo]));
  return piezasModelo.filter((pieza) => tipos.get(pieza.idPieza) !== 'concepto');
}

export function piezasSinMaterial(combinacion: ICombinacion, piezasModelo: IPiezaModelo[], catalogoPiezas: IPieza[]): IPiezaModelo[] {
  const asignadas = new Map(combinacion.detalle.piezas.map((detalle) => [detalle.idPiezaModelo, detalle.codigoMaterial]));
  return piezasConMaterial(piezasModelo, catalogoPiezas).filter((pieza) => !asignadas.get(pieza.id));
}

export function materialesCompletos(combinacion: ICombinacion, piezasModelo: IPiezaModelo[], catalogoPiezas: IPieza[]): boolean {
  return piezasConMaterial(piezasModelo, catalogoPiezas).length > 0
    && piezasSinMaterial(combinacion, piezasModelo, catalogoPiezas).length === 0;
}

export function cambiosDetalle(anterior: IDetalleCombinacion | null, actual: IDetalleCombinacion, nombrePieza: (idPiezaModelo: number) => string): string[] {
  if (!anterior) {
    return [];
  }
  const cambios: string[] = [];
  const antes = new Map(anterior.piezas.map((pieza) => [pieza.idPiezaModelo, pieza]));
  const ahora = new Map(actual.piezas.map((pieza) => [pieza.idPiezaModelo, pieza]));
  const campos: [keyof (typeof actual.piezas)[number], string][] = [
    ['codigoMaterial', 'material'],
    ['toleranciaCosto', 'tol. costo'],
    ['toleranciaCompra', 'tol. compra'],
    ['toleranciaProgramacion', 'tol. prog.'],
    ['modificable', 'modificable'],
    ['llevaPorcentajePunto', '% por punto'],
  ];
  for (const [id, pieza] of ahora) {
    const previa = antes.get(id);
    if (!previa) {
      cambios.push(nombrePieza(id) + ': se agregó');
      continue;
    }
    for (const [campo, etiqueta] of campos) {
      if (previa[campo] !== pieza[campo]) {
        cambios.push(nombrePieza(id) + ' · ' + etiqueta + ': ' + texto(previa[campo]) + ' → ' + texto(pieza[campo]));
      }
    }
  }
  for (const id of antes.keys()) {
    if (!ahora.has(id)) {
      cambios.push(nombrePieza(id) + ': se quitó');
    }
  }
  if (JSON.stringify(anterior.porcentajes) !== JSON.stringify(actual.porcentajes)) {
    cambios.push('% por punto de la corrida');
  }
  if (JSON.stringify(anterior.tamanos) !== JSON.stringify(actual.tamanos)) {
    cambios.push('Tamaños de material por talla');
  }
  if (JSON.stringify(anterior.conceptos) !== JSON.stringify(actual.conceptos)) {
    cambios.push('Texto de conceptos');
  }
  return cambios;
}

function texto(valor: unknown): string {
  if (valor === null || valor === undefined || valor === '') {
    return 'vacío';
  }
  if (typeof valor === 'boolean') {
    return valor ? 'sí' : 'no';
  }
  return String(valor);
}

export interface ICopiaDetalle {
  detalle: IDetalleCombinacion;
  omitidas: number;
}

export function copiarDetalle(origen: IDetalleCombinacion, piezasModelo: IPiezaModelo[]): ICopiaDetalle {
  const ids = new Set(piezasModelo.map((pieza) => pieza.id));
  const idsPieza = new Set(piezasModelo.map((pieza) => pieza.idPieza));
  const copia = structuredClone(origen);
  return {
    detalle: {
      piezas: copia.piezas.filter((pieza) => ids.has(pieza.idPiezaModelo)),
      conceptos: copia.conceptos.filter((concepto) => idsPieza.has(concepto.idPieza)),
      tamanos: copia.tamanos.filter((tamano) => ids.has(tamano.idPiezaModelo)),
      porcentajes: copia.porcentajes,
    },
    omitidas: origen.piezas.filter((pieza) => !ids.has(pieza.idPiezaModelo)).length,
  };
}

export function porcentajesBase(tallas: string[], anteriores: Record<string, number> = {}): Record<string, number> {
  return Object.fromEntries(tallas.map((talla) => [talla, anteriores[talla] ?? 100]));
}

export function aplicarPorcentajeCentral(tallas: string[], tallaBase: string, porcentaje: number, intervalo: number): Record<string, number> {
  if (porcentaje <= 0 || porcentaje > PORCENTAJE_CENTRAL_MAXIMO) {
    throw new RangeError('El % que sube o baja va de 0 a ' + PORCENTAJE_CENTRAL_MAXIMO + '.');
  }
  if (intervalo < 1 || intervalo > INTERVALO_CENTRAL_MAXIMO || !Number.isInteger(intervalo)) {
    throw new RangeError('El intervalo va de 1 a ' + INTERVALO_CENTRAL_MAXIMO + ' tallas.');
  }
  const base = tallas.indexOf(tallaBase);
  if (base < 0) {
    throw new RangeError('La corrida del modelo no tiene talla base.');
  }
  return Object.fromEntries(tallas.map((talla, indice) => {
    const pasos = Math.trunc(Math.abs(indice - base) / intervalo) * (indice < base ? -1 : 1);
    const valor = Math.min(PORCENTAJE_PUNTO_MAXIMO, Math.max(PORCENTAJE_PUNTO_MINIMO, 100 + pasos * porcentaje));
    return [talla, valor];
  }));
}

export function consumoTalla(consumo: number, porcentaje: number | undefined): number {
  return Math.round(consumo * (porcentaje ?? 100)) / 100;
}

export function skuDuplicados(combinaciones: ICombinacion[], idCombinacion: number, sku: Record<string, string>): string[] {
  const usados = new Map<string, string>();
  for (const combinacion of combinaciones) {
    if (combinacion.id === idCombinacion) {
      continue;
    }
    for (const valor of Object.values(combinacion.sku)) {
      if (valor) {
        usados.set(valor.toUpperCase(), combinacion.codigo);
      }
    }
  }
  const propios = Object.values(sku).filter(Boolean).map((valor) => valor.toUpperCase());
  const repetidos = propios.filter((valor, indice) => propios.indexOf(valor) !== indice || usados.has(valor));
  return [...new Set(repetidos)];
}

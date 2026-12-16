import { LARGO_MAXIMO_TALLA, PUNTOS_MAXIMOS_CORRIDA } from '../constantes/ingenieria-producto.constantes';
import { ICorrida } from '../modelos/corrida.interface';
import { errorPorcentajeConsumo } from './consumo.utilidades';

export function claveTalla(talla: number): string {
  return Number.isInteger(talla) ? String(talla) : talla.toFixed(1);
}

export function generarTallas(rango: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'>): string[] {
  if (rango.intervalo <= 0 || rango.tallaFinal < rango.tallaInicial) {
    return [];
  }
  const tallas: string[] = [];
  const pasos = Math.round((rango.tallaFinal - rango.tallaInicial) / rango.intervalo);
  for (let paso = 0; paso <= pasos && tallas.length < PUNTOS_MAXIMOS_CORRIDA; paso++) {
    tallas.push(claveTalla(rango.tallaInicial + paso * rango.intervalo));
  }
  return tallas;
}

export function tallasCorrida(corrida: Pick<ICorrida, 'tallas'> | null | undefined): string[] {
  return corrida ? [...corrida.tallas] : [];
}

export function puntosCorrida(corrida: Pick<ICorrida, 'tallas'> | null | undefined): number[] {
  return tallasCorrida(corrida).map((_, indice) => indice + 1);
}

export function tallasDePuntos(corrida: Pick<ICorrida, 'tallas'> | null | undefined, puntos: number[]): string[] {
  const marcados = new Set(puntos);
  return tallasCorrida(corrida).filter((_, indice) => marcados.has(indice + 1));
}

export function tallaDePunto(corrida: Pick<ICorrida, 'tallas'> | null | undefined, punto: number): string {
  return corrida?.tallas[punto - 1] ?? 'punto ' + punto;
}

export function rangoCorrida(corrida: Pick<ICorrida, 'tallas'>): string {
  if (!corrida.tallas.length) {
    return 'Sin tallas';
  }
  const puntos = corrida.tallas.length + (corrida.tallas.length === 1 ? ' punto' : ' puntos');
  return corrida.tallas[0] + ' a ' + corrida.tallas[corrida.tallas.length - 1] + ' · ' + puntos;
}

export function erroresRangoCorrida(rango: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'>): string[] {
  const errores: string[] = [];
  if (rango.intervalo !== 0.5 && rango.intervalo !== 1) {
    errores.push('El intervalo debe ser 0.5 o 1.');
  }
  if (rango.tallaFinal < rango.tallaInicial) {
    errores.push('La talla final debe ser mayor o igual a la inicial.');
  }
  const puntos = rango.intervalo > 0 ? Math.round((rango.tallaFinal - rango.tallaInicial) / rango.intervalo) + 1 : 0;
  if (puntos > PUNTOS_MAXIMOS_CORRIDA) {
    errores.push('El rango da ' + puntos + ' puntos; el máximo es ' + PUNTOS_MAXIMOS_CORRIDA + '.');
  }
  return errores;
}

export function erroresTallas(tallas: string[]): string[] {
  const errores: string[] = [];
  if (!tallas.length) {
    errores.push('Genera las tallas de la corrida.');
  }
  if (tallas.length > PUNTOS_MAXIMOS_CORRIDA) {
    errores.push('La corrida tiene ' + tallas.length + ' puntos; el máximo es ' + PUNTOS_MAXIMOS_CORRIDA + '.');
  }
  const vacias = tallas.filter((talla) => !talla.trim()).length;
  if (vacias) {
    errores.push(vacias === 1 ? 'Hay un punto sin talla.' : 'Hay ' + vacias + ' puntos sin talla.');
  }
  if (tallas.some((talla) => talla.trim().length > LARGO_MAXIMO_TALLA)) {
    errores.push('Cada talla lleva máximo ' + LARGO_MAXIMO_TALLA + ' caracteres.');
  }
  const repetidas = [...new Set(tallas.map((talla) => talla.trim()).filter((talla, indice, lista) => talla && lista.indexOf(talla) !== indice))];
  if (repetidas.length) {
    errores.push('Tallas repetidas: ' + repetidas.join(', ') + '.');
  }
  return errores;
}

export function erroresCorrida(corrida: ICorrida): string[] {
  const errores = erroresTallas(corrida.tallas);
  if (!corrida.tallas.includes(corrida.tallaBase)) {
    errores.push('La talla base debe ser una de las tallas de la corrida.');
  }
  const errorPorcentaje = errorPorcentajeConsumo(corrida.porcentajeConsumo ?? 0);
  if (errorPorcentaje) {
    errores.push(errorPorcentaje);
  }
  return errores;
}

export function aplicarDiferencia(tallas: string[], diferencia: number): Record<string, string> {
  return Object.fromEntries(tallas.map((talla) => {
    const numero = Number(talla);
    return [talla, Number.isFinite(numero) && talla.trim() ? claveTalla(numero + diferencia) : ''];
  }));
}

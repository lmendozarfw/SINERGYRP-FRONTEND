import { PUNTOS_MAXIMOS_CORRIDA } from '../constantes/ingenieria-producto.constantes';
import { ICorrida } from '../modelos/corrida.interface';

export function claveTalla(talla: number): string {
  return Number.isInteger(talla) ? String(talla) : talla.toFixed(1);
}

export function generarTallas(corrida: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'> | null | undefined): string[] {
  if (!corrida || corrida.intervalo <= 0 || corrida.tallaFinal < corrida.tallaInicial) {
    return [];
  }
  const tallas: string[] = [];
  const pasos = Math.round((corrida.tallaFinal - corrida.tallaInicial) / corrida.intervalo);
  for (let paso = 0; paso <= pasos && tallas.length < PUNTOS_MAXIMOS_CORRIDA; paso++) {
    tallas.push(claveTalla(corrida.tallaInicial + paso * corrida.intervalo));
  }
  return tallas;
}

export function totalPuntos(corrida: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'>): number {
  if (corrida.intervalo <= 0 || corrida.tallaFinal < corrida.tallaInicial) {
    return 0;
  }
  return Math.round((corrida.tallaFinal - corrida.tallaInicial) / corrida.intervalo) + 1;
}

export function rangoCorrida(corrida: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'>): string {
  return claveTalla(corrida.tallaInicial) + ' a ' + claveTalla(corrida.tallaFinal) + ' · ' + totalPuntos(corrida) + ' puntos';
}

export function erroresCorrida(corrida: ICorrida): string[] {
  const errores: string[] = [];
  const puntos = totalPuntos(corrida);
  if (corrida.intervalo !== 0.5 && corrida.intervalo !== 1) {
    errores.push('El intervalo debe ser 0.5 o 1.');
  }
  if (corrida.tallaFinal < corrida.tallaInicial) {
    errores.push('La talla final debe ser mayor o igual a la inicial.');
  }
  if (puntos > PUNTOS_MAXIMOS_CORRIDA) {
    errores.push('La corrida tiene ' + puntos + ' puntos; el máximo es ' + PUNTOS_MAXIMOS_CORRIDA + '.');
  }
  const pasosBase = (corrida.tallaBase - corrida.tallaInicial) / corrida.intervalo;
  if (corrida.tallaBase < corrida.tallaInicial || corrida.tallaBase > corrida.tallaFinal || !Number.isInteger(Math.round(pasosBase * 1000) / 1000)) {
    errores.push('La talla base debe ser una de las tallas de la corrida.');
  }
  return errores;
}

export function aplicarDiferencia(tallas: string[], diferencia: number): Record<string, string> {
  return Object.fromEntries(tallas.map((talla) => [talla, claveTalla(Number(talla) + diferencia)]));
}

import { PORCENTAJE_CONSUMO_MAXIMO } from '../constantes/ingenieria-producto.constantes';
import { ICorrida } from '../modelos/corrida.interface';
import { IConsumoTallaPieza, IPiezaModelo } from '../modelos/pieza-modelo.interface';

type CorridaConsumo = Pick<ICorrida, 'tallas' | 'tallaBase' | 'porcentajeConsumo'>;
type PiezaConsumo = Pick<IPiezaModelo, 'consumo' | 'porcentajePunto' | 'consumosPunto'>;

function redondear(valor: number): number {
  return Math.round(valor * 10000) / 10000;
}

export function porcentajePieza(pieza: Pick<IPiezaModelo, 'porcentajePunto'>, corrida: CorridaConsumo | null | undefined): number {
  return pieza.porcentajePunto ?? corrida?.porcentajeConsumo ?? 0;
}

export function consumosPorTalla(pieza: PiezaConsumo, corrida: CorridaConsumo | null | undefined): IConsumoTallaPieza[] {
  if (!corrida) {
    return [];
  }
  const base = Math.max(0, corrida.tallas.indexOf(corrida.tallaBase));
  const porcentaje = porcentajePieza(pieza, corrida);
  return corrida.tallas.map((talla, indice) => {
    const punto = indice + 1;
    const calculado = Math.max(0, redondear(pieza.consumo * (1 + ((indice - base) * porcentaje) / 100)));
    const manual = pieza.consumosPunto?.[punto];
    return { punto, talla, esBase: indice === base, calculado, consumo: manual ?? calculado, manual: manual !== undefined };
  });
}

export function errorPorcentajeConsumo(valor: number | null): string | null {
  if (valor === null) {
    return null;
  }
  return Number.isInteger(valor) && valor >= 0 && valor <= PORCENTAJE_CONSUMO_MAXIMO
    ? null
    : 'El % de consumo por punto es un entero de 0 a ' + PORCENTAJE_CONSUMO_MAXIMO + '.';
}

export function erroresConsumoPieza(pieza: Pick<IPiezaModelo, 'porcentajePunto' | 'consumosPunto'>): string[] {
  const errores: string[] = [];
  const errorPorcentaje = errorPorcentajeConsumo(pieza.porcentajePunto);
  if (errorPorcentaje) {
    errores.push(errorPorcentaje);
  }
  if (Object.values(pieza.consumosPunto ?? {}).some((valor) => !(valor >= 0))) {
    errores.push('El consumo capturado por talla no puede ser negativo.');
  }
  return errores;
}

export function fijarConsumoPunto(consumosPunto: Record<number, number>, punto: number, valor: number | null): Record<number, number> {
  const copia = { ...consumosPunto };
  if (valor === null || valor === undefined) {
    delete copia[punto];
  } else {
    copia[punto] = redondear(Math.max(0, valor));
  }
  return copia;
}

import { LARGO_MAXIMO_NUMERO_PIEZA } from '../constantes/ingenieria-producto.constantes';
import { IPieza, TipoPieza } from '../modelos/pieza.interface';

export function piezaRequiereUnidad(tipo: TipoPieza): boolean {
  return tipo === 'pieza';
}

export function erroresPieza(pieza: IPieza): string[] {
  const errores: string[] = [];
  if (!new RegExp('^\\d{1,' + LARGO_MAXIMO_NUMERO_PIEZA + '}$').test(pieza.codigo.trim())) {
    errores.push('El número de pieza lleva solo números, máximo ' + LARGO_MAXIMO_NUMERO_PIEZA + ' dígitos.');
  }
  if (!pieza.descripcion.trim()) {
    errores.push('La descripción es obligatoria.');
  }
  if (piezaRequiereUnidad(pieza.tipo) && pieza.idUnidadMedida === null) {
    errores.push('Las piezas de tipo pieza llevan unidad.');
  }
  if (pieza.consumo < 0 || pieza.rendimiento < 0) {
    errores.push('El consumo y el rendimiento no pueden ser negativos.');
  }
  return errores;
}

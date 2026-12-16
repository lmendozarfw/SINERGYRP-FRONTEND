import { DEFINICIONES_CATALOGO } from '../constantes/ingenieria-producto.constantes';
import { ClaveCatalogoSimple, IDefinicionCatalogo, IRegistroCatalogo } from '../modelos/catalogo.interface';

export function definicionCatalogo(clave: ClaveCatalogoSimple): IDefinicionCatalogo | undefined {
  return DEFINICIONES_CATALOGO.find((definicion) => definicion.clave === clave);
}

export function errorCodigoCatalogo(definicion: IDefinicionCatalogo, valor: string): string | null {
  const texto = valor.trim();
  if (!texto) {
    return 'El código es obligatorio.';
  }
  if (definicion.codigoNumerico && !/^\d+$/.test(texto)) {
    return 'El código solo lleva números.';
  }
  return texto.length > definicion.largoCodigo ? 'El código es demasiado largo para este catálogo.' : null;
}

export function errorValorExtraCatalogo(definicion: IDefinicionCatalogo, valor: string): string | null {
  const extra = definicion.extra;
  const texto = valor.trim();
  if (!extra) {
    return null;
  }
  if (extra.obligatorio && !texto) {
    return extra.opciones ? 'Elige ' + extra.etiqueta.toLowerCase() + '.' : 'Captura ' + extra.etiqueta.toLowerCase() + '.';
  }
  if (extra.numerico && texto && !/^\d+$/.test(texto)) {
    return 'Escribe un número entero.';
  }
  if (extra.rango && texto && (Number(texto) < extra.rango[0] || Number(texto) > extra.rango[1])) {
    return 'Escribe un valor de ' + extra.rango[0] + ' a ' + extra.rango[1] + '.';
  }
  if (extra.opciones && texto && !extra.opciones.some((opcion) => opcion.valor === texto)) {
    return 'Elige una opción de la lista.';
  }
  return texto.length > extra.largo ? 'Usa máximo ' + extra.largo + ' caracteres.' : null;
}

export function normalizarCodigoCatalogo(definicion: IDefinicionCatalogo, valor: string): string {
  const codigo = valor.trim().toUpperCase();
  return definicion.codigoNumerico && /^\d+$/.test(codigo) ? codigo.padStart(definicion.largoCodigo, '0') : codigo;
}

export function erroresRegistroCatalogo(definicion: IDefinicionCatalogo, registro: IRegistroCatalogo): string[] {
  const errores = [errorCodigoCatalogo(definicion, registro.codigo), errorValorExtraCatalogo(definicion, registro.valorExtra ?? '')];
  if (!registro.descripcion.trim()) {
    errores.push('La descripción es obligatoria.');
  } else if (registro.descripcion.trim().length > definicion.largoDescripcion) {
    errores.push('La descripción es demasiado larga.');
  }
  return errores.filter((error): error is string => error !== null);
}

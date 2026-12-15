import { MAXIMO_EXISTENCIA_TALLA } from '../constantes/ingenieria-producto.constantes';
import { IDatosHormaMolde, IHorma, IMolde, TipoHormaMolde } from '../modelos/horma-molde.interface';

export function ajustarExistencias(existencias: number[], puntos: number): number[] {
  return Array.from({ length: puntos }, (_, indice) => existencias[indice] ?? 0);
}

export function totalExistencia(existencias: number[]): number {
  return existencias.reduce((total, valor) => total + (valor || 0), 0);
}

export function existenciaValida(valor: number): boolean {
  return Number.isInteger(valor) && valor >= 0 && valor <= MAXIMO_EXISTENCIA_TALLA;
}

export function tallasConError(existencias: number[], tallas: string[]): string[] {
  return tallas.filter((_, indice) => !existenciaValida(existencias[indice] ?? 0));
}

export function datosDeRegistro(registro: IMolde | IHorma): IDatosHormaMolde {
  const horma = registro as Partial<IHorma>;
  return {
    codigo: registro.codigo,
    descripcion: registro.descripcion,
    idCorrida: registro.idCorrida,
    activo: registro.activo,
    genero: horma.genero ?? 'H',
    tipo: horma.tipo ?? '',
    familia: horma.familia ?? '',
    paresDia: horma.paresDia ?? 0,
    minutosVuelta: horma.minutosVuelta ?? 0,
  };
}

export function construirRegistro(tipo: TipoHormaMolde, datos: IDatosHormaMolde, existencias: number[], id: number | null): IMolde | IHorma {
  const molde: IMolde = {
    id: id ?? undefined,
    codigo: datos.codigo.trim().toUpperCase(),
    descripcion: datos.descripcion.trim(),
    idCorrida: datos.idCorrida,
    activo: datos.activo,
    existencias: existencias.map((valor) => valor || 0),
  };
  if (tipo === 'molde') {
    return molde;
  }
  return {
    ...molde,
    genero: datos.genero,
    tipo: datos.tipo.trim(),
    familia: datos.familia.trim(),
    paresDia: datos.paresDia || 0,
    minutosVuelta: datos.minutosVuelta || 0,
  };
}

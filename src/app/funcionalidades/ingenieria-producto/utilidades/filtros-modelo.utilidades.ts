import { ETIQUETAS_CONSTRUCCION, ETIQUETAS_GENERO } from '../constantes/ingenieria-producto.constantes';
import { ClaveCatalogoSimple, IRegistroBasico, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { CampoFiltroModelo, IFiltroModelo } from '../modelos/filtro-modelo.interface';
import { IMaterial } from '../modelos/material.interface';
import { IModelo } from '../modelos/modelo.interface';
import { IPieza } from '../modelos/pieza.interface';

export interface IContextoFiltroModelo {
  registros: Partial<Record<ClaveCatalogoSimple, IRegistroCatalogo[]>>;
  hormas: IRegistroBasico[];
  corridas: ICorrida[];
  piezas: IPieza[];
  materiales: IMaterial[];
}

export type ValoresFiltroModelo = Record<CampoFiltroModelo, string[]>;

function conCodigo(codigo: string, descripcion: string | undefined): string {
  return descripcion ? codigo + ' · ' + descripcion : codigo;
}

function registroPorId(contexto: IContextoFiltroModelo, clave: ClaveCatalogoSimple, id: number | null, conClave: boolean): string[] {
  const registro = (contexto.registros[clave] ?? []).find((item) => item.id === id);
  if (!registro) {
    return [];
  }
  return [conClave ? conCodigo(registro.codigo, registro.descripcion) : registro.descripcion];
}

function hormaPorId(contexto: IContextoFiltroModelo, id: number | null): string[] {
  const horma = contexto.hormas.find((item) => item.id === id);
  return horma ? [conCodigo(horma.codigo, horma.descripcion)] : [];
}

function coleccion(contexto: IContextoFiltroModelo, id: number | null): string[] {
  const registro = (contexto.registros.colecciones ?? []).find((item) => item.id === id);
  return registro ? [etiquetaColeccion(registro)] : [];
}

export function etiquetaColeccion(registro: Pick<IRegistroCatalogo, 'codigo' | 'descripcion' | 'valorExtra'>): string {
  return registro.codigo + ' · ' + registro.descripcion + (registro.valorExtra ? ' ' + registro.valorExtra : '');
}

function fecha(valor: Date): string {
  const dia = String(valor.getDate()).padStart(2, '0');
  const mes = String(valor.getMonth() + 1).padStart(2, '0');
  return dia + '/' + mes + '/' + valor.getFullYear();
}

function sinRepetir(valores: string[]): string[] {
  return [...new Set(valores.filter(Boolean))];
}

function colores(modelo: IModelo, contexto: IContextoFiltroModelo): string[] {
  const catalogo = contexto.registros.colores ?? [];
  return sinRepetir(modelo.combinaciones.map((combinacion) => combinacion.valores.color ?? ''))
    .map((codigo) => conCodigo(codigo, catalogo.find((item) => item.codigo === codigo)?.descripcion));
}

function materiales(modelo: IModelo, contexto: IContextoFiltroModelo): string[] {
  const codigos = modelo.combinaciones.flatMap((combinacion) => [
    combinacion.valores.material ?? '',
    ...Object.values(combinacion.detalle.materialesGenerales).map((codigo) => codigo ?? ''),
    ...combinacion.detalle.piezas.map((pieza) => pieza.codigoMaterial ?? ''),
  ]);
  return sinRepetir(codigos)
    .map((codigo) => conCodigo(codigo, contexto.materiales.find((material) => material.codigo === codigo)?.descripcion));
}

function suajes(modelo: IModelo, contexto: IContextoFiltroModelo): string[] {
  return sinRepetir(modelo.piezas.flatMap((pieza) => registroPorId(contexto, 'suajes', pieza.idSuaje, true)));
}

function piezas(modelo: IModelo, contexto: IContextoFiltroModelo): string[] {
  return sinRepetir(modelo.piezas.map((piezaModelo) => {
    const pieza = contexto.piezas.find((item) => item.id === piezaModelo.idPieza);
    return pieza ? conCodigo(pieza.codigo, pieza.descripcion) : '';
  }));
}

function corrida(modelo: IModelo, contexto: IContextoFiltroModelo): string[] {
  const encontrada = contexto.corridas.find((item) => item.id === modelo.idCorrida);
  return encontrada ? [conCodigo(encontrada.codigo, encontrada.descripcion)] : [];
}

export function valoresFiltroModelo(modelo: IModelo, contexto: IContextoFiltroModelo): ValoresFiltroModelo {
  return {
    marca: registroPorId(contexto, 'marcas', modelo.idMarca, false),
    linea: registroPorId(contexto, 'lineas', modelo.idLinea, false),
    coleccion: coleccion(contexto, modelo.idColeccion),
    genero: modelo.genero ? [ETIQUETAS_GENERO[modelo.genero]] : [],
    horma: hormaPorId(contexto, modelo.idHorma),
    corrida: corrida(modelo, contexto),
    construccion: modelo.construccion ? [ETIQUETAS_CONSTRUCCION[modelo.construccion]] : [],
    recio: modelo.recio ? [modelo.recio] : [],
    version: [modelo.versionAutorizada ? 'V' + modelo.versionAutorizada : 'Sin versión'],
    'anio-alta': [String(modelo.fechaAlta.getFullYear())],
    'fecha-alta': [fecha(modelo.fechaAlta)],
    color: colores(modelo, contexto),
    material: materiales(modelo, contexto),
    suaje: suajes(modelo, contexto),
    pieza: piezas(modelo, contexto),
  };
}

function claveOrden(campo: CampoFiltroModelo, valor: string): string {
  return campo === 'fecha-alta' ? valor.split('/').reverse().join('') : valor;
}

export function valoresDisponibles(valoresPorModelo: ValoresFiltroModelo[], campo: CampoFiltroModelo): string[] {
  return sinRepetir(valoresPorModelo.flatMap((valores) => valores[campo]))
    .sort((a, b) => claveOrden(campo, a).localeCompare(claveOrden(campo, b), 'es', { numeric: true }));
}

export function cumpleFiltros(valores: ValoresFiltroModelo, filtros: IFiltroModelo[]): boolean {
  return filtros.every((filtro) => valores[filtro.campo].includes(filtro.valor));
}

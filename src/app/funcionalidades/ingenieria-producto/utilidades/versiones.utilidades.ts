import {
  ETIQUETAS_ESTADO_COMBINACION,
  ETIQUETAS_REVISION_MODELO,
  SEVERIDAD_ESTADO_COMBINACION,
  SEVERIDAD_REVISION_MODELO,
} from '../constantes/ingenieria-producto.constantes';
import { ICombinacion } from '../modelos/combinacion.interface';
import { IModelo } from '../modelos/modelo.interface';
import { IPieza } from '../modelos/pieza.interface';
import { ICambioVersion, IEtiquetaVersion, IFilaVersion } from '../modelos/version.interface';
import { cambiosDetalle } from './combinacion.utilidades';

const SEPARADOR_DATO = ': ';
const SEPARADOR_ELEMENTO = ' · ';
const SEPARADORES_VALOR = [' → ', ' -> '];
const MOVIMIENTOS: Record<string, ICambioVersion['movimiento']> = {
  'se agregó': 'agrego',
  'se quitó': 'quito',
};

export function nombrePiezaModelo(modelo: IModelo, catalogoPiezas: IPieza[]): (idPiezaModelo: number) => string {
  const nombres = new Map(catalogoPiezas.map((pieza) => [pieza.id, pieza.descripcion]));
  return (idPiezaModelo: number) => {
    const piezaModelo = modelo.piezas.find((pieza) => pieza.id === idPiezaModelo);
    return nombres.get(piezaModelo?.idPieza ?? 0) ?? 'Pieza ' + idPiezaModelo;
  };
}

export function partirCambio(texto: string): ICambioVersion {
  const limpio = texto.trim();
  const posicion = limpio.indexOf(SEPARADOR_DATO);
  const izquierda = posicion < 0 ? limpio : limpio.slice(0, posicion);
  const derecha = posicion < 0 ? '' : limpio.slice(posicion + SEPARADOR_DATO.length);
  const separador = SEPARADORES_VALOR.find((item) => derecha.includes(item));
  const [anterior, nuevo] = separador ? derecha.split(separador, 2) : ['', derecha];
  const posicionElemento = izquierda.indexOf(SEPARADOR_ELEMENTO);
  const elemento = posicionElemento < 0 ? izquierda : izquierda.slice(0, posicionElemento);
  const dato = posicionElemento < 0 ? '' : izquierda.slice(posicionElemento + SEPARADOR_ELEMENTO.length);
  const movimiento = separador ? null : MOVIMIENTOS[nuevo.toLowerCase()] ?? null;
  return { elemento, dato, anterior, nuevo, movimiento };
}

export function estadoActualModelo(modelo: IModelo): IEtiquetaVersion {
  if (modelo.enNuevaVersion && modelo.estadoRevision !== 'autorizado') {
    return { texto: 'Nueva versión ' + ETIQUETAS_REVISION_MODELO[modelo.estadoRevision].toLowerCase(), severidad: SEVERIDAD_REVISION_MODELO[modelo.estadoRevision] };
  }
  const version = modelo.estadoRevision === 'autorizado' && modelo.versionAutorizada ? ' · V' + modelo.versionAutorizada : '';
  return { texto: ETIQUETAS_REVISION_MODELO[modelo.estadoRevision] + version, severidad: SEVERIDAD_REVISION_MODELO[modelo.estadoRevision] };
}

export function estadoActualCombinacion(combinacion: ICombinacion): IEtiquetaVersion {
  const version = combinacion.estado !== 'borrador' ? ' · V' + combinacion.version : combinacion.detalleLiberado ? ' · V' + combinacion.version + ' vigente' : '';
  return { texto: ETIQUETAS_ESTADO_COMBINACION[combinacion.estado] + version, severidad: SEVERIDAD_ESTADO_COMBINACION[combinacion.estado] };
}

export function filasVersiones(modelos: IModelo[], codigoCombinacion: (modelo: IModelo, combinacion: ICombinacion) => string): IFilaVersion[] {
  const filas: IFilaVersion[] = [];
  for (const modelo of modelos) {
    const base = { idModelo: modelo.id, codigoModelo: modelo.codigo, descripcionModelo: modelo.descripcion };
    const estadoModelo = estadoActualModelo(modelo);
    for (const version of modelo.versiones) {
      filas.push({
        ...base,
        clave: 'M-' + modelo.id + '-' + version.numero,
        tipo: 'modelo',
        idCombinacion: null,
        codigoCombinacion: null,
        numero: version.numero,
        fecha: version.fecha,
        usuario: version.usuario,
        cambios: version.cambios,
        motivo: version.motivo ?? null,
        vigente: version.numero === modelo.versionAutorizada,
        tieneDetalle: !!version.foto,
        estadoVersion: null,
        estadoActual: estadoModelo,
      });
    }
    for (const combinacion of modelo.combinaciones) {
      const codigo = codigoCombinacion(modelo, combinacion);
      const estadoCombinacion = estadoActualCombinacion(combinacion);
      for (const version of combinacion.versiones) {
        filas.push({
          ...base,
          clave: 'C-' + modelo.id + '-' + combinacion.id + '-' + version.numero,
          tipo: 'combinacion',
          idCombinacion: combinacion.id,
          codigoCombinacion: codigo,
          numero: version.numero,
          fecha: version.fechaLiberacion,
          usuario: version.usuario,
          cambios: version.cambios,
          motivo: version.motivo ?? null,
          vigente: version.numero === combinacion.version && combinacion.estado !== 'obsoleta',
          tieneDetalle: !!version.detalle,
          estadoVersion: { texto: ETIQUETAS_ESTADO_COMBINACION[version.estado], severidad: SEVERIDAD_ESTADO_COMBINACION[version.estado] },
          estadoActual: estadoCombinacion,
        });
      }
    }
  }
  return filas.sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime() || b.numero - a.numero);
}

export function cambiosPendientesCombinacion(modelo: IModelo, combinacion: ICombinacion, catalogoPiezas: IPieza[]): ICambioVersion[] {
  return cambiosDetalle(combinacion.detalleLiberado, combinacion.detalle, nombrePiezaModelo(modelo, catalogoPiezas)).map(partirCambio);
}

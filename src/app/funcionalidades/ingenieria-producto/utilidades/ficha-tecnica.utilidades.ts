import { IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICombinacion } from '../modelos/combinacion.interface';
import { ICabeceraFichaTecnica, IFichaTecnica } from '../modelos/ficha-tecnica.interface';
import { IModelo } from '../modelos/modelo.interface';
import { codigoConGuiones, segmentosCodigo } from './combinacion.utilidades';
import { claveTalla, rangoCorrida } from './corrida.utilidades';
import {
  consumoPorTalla,
  IContextoListaCombinaciones,
  listaMateriales,
  materialBase,
  precostoListaMateriales,
  tallasProcesadasModelo,
} from './lista-combinaciones.utilidades';

export function cabeceraFichaTecnica(
  modelo: IModelo,
  combinacion: ICombinacion,
  contexto: IContextoListaCombinaciones,
  accesorios: IRegistroCatalogo[],
): ICabeceraFichaTecnica {
  const corrida = contexto.corridas.find((item) => item.id === modelo.idCorrida);
  return {
    codigoConGuiones: codigoConGuiones(segmentosCodigo(modelo.codigo, combinacion.valores, contexto.parametros, accesorios)),
    codigoModelo: modelo.codigo,
    descripcionModelo: modelo.descripcion,
    versionModelo: modelo.versionAutorizada,
    materialBase: materialBase(combinacion, contexto.parametros, contexto.materiales),
    estado: combinacion.estado,
    versionLiberada: combinacion.versiones.length ? combinacion.version : null,
    fechaVigencia: combinacion.fechaVigencia,
    corrida: corrida ? corrida.codigo + ' · ' + corrida.descripcion + ' · ' + rangoCorrida(corrida) : '—',
    tallaBase: corrida ? claveTalla(corrida.tallaBase) : '—',
    tallasProcesadas: tallasProcesadasModelo(modelo, contexto.corridas),
  };
}

export function fichaTecnica(
  modelo: IModelo,
  combinacion: ICombinacion,
  contexto: IContextoListaCombinaciones,
  accesorios: IRegistroCatalogo[],
): IFichaTecnica {
  const materiales = listaMateriales(modelo, combinacion, contexto);
  return {
    cabecera: cabeceraFichaTecnica(modelo, combinacion, contexto, accesorios),
    materiales,
    precosto: precostoListaMateriales(materiales, contexto.materiales),
    consumo: consumoPorTalla(modelo, combinacion, contexto),
    versiones: [...combinacion.versiones].sort((a, b) => b.numero - a.numero),
  };
}

export function nombreArchivoFichaTecnica(cabecera: ICabeceraFichaTecnica): string {
  return 'ficha-tecnica-' + cabecera.codigoConGuiones.replace(/[^A-Za-z0-9-]+/g, '_') + '.pdf';
}

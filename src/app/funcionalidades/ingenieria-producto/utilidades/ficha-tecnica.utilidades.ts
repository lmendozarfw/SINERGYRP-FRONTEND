import { IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICombinacion } from '../modelos/combinacion.interface';
import { ICabeceraFichaTecnica, IFichaTecnica } from '../modelos/ficha-tecnica.interface';
import { IModelo } from '../modelos/modelo.interface';
import { codigoConGuiones, equivalenciaCombinacion, segmentosCodigo } from './combinacion.utilidades';
import { rangoCorrida, tallasCorrida } from './corrida.utilidades';
import {
  consumoPorTalla,
  listaMateriales,
  materialBase,
  precostoListaMateriales,
  tallasProcesadasModelo,
} from './lista-combinaciones.utilidades';
import { IContextoListaCombinaciones } from '../modelos/lista-combinaciones.interface';

export function cabeceraFichaTecnica(
  modelo: IModelo,
  combinacion: ICombinacion,
  contexto: IContextoListaCombinaciones,
  accesorios: IRegistroCatalogo[],
): ICabeceraFichaTecnica {
  const corrida = contexto.corridas.find((item) => item.id === modelo.idCorrida);
  const fraccion = contexto.fracciones.find((item) => item.id === combinacion.idFraccionArancelaria);
  const equivalencia = equivalenciaCombinacion(combinacion.detalle);
  const sistema = corrida?.equivalencias.find((item) => item.id === equivalencia?.idSistemaCorrida);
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
    tallaBase: corrida ? corrida.tallaBase : '—',
    tallasProcesadas: tallasProcesadasModelo(modelo, contexto.corridas),
    fraccionArancelaria: fraccion ? fraccion.codigo + ' · ' + fraccion.descripcion : null,
    leyendaFacturacion: combinacion.leyendaFacturacion,
    leyendaAdicional: combinacion.leyendaAdicional,
    unidadAduana: combinacion.unidadAduana,
    pesoCaja: combinacion.pesoCaja,
    equivalencia: equivalencia
      ? {
        sistema: sistema ? sistema.codigo + ' · ' + sistema.descripcion : 'Captura manual',
        valores: tallasCorrida(corrida).map((talla, indice) => ({ talla, valor: equivalencia.valores[indice + 1] ?? null })),
      }
      : null,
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
    precosto: precostoListaMateriales(materiales, modelo, combinacion, contexto),
    consumo: consumoPorTalla(modelo, combinacion, contexto),
    versiones: [...combinacion.versiones].sort((a, b) => b.numero - a.numero),
  };
}

export function nombreArchivoFichaTecnica(cabecera: ICabeceraFichaTecnica): string {
  return 'ficha-tecnica-' + cabecera.codigoConGuiones.replace(/[^A-Za-z0-9-]+/g, '_') + '.pdf';
}

import { computed, inject } from '@angular/core';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { IFichaTecnica, IPdfFichaTecnica } from '../modelos/ficha-tecnica.interface';
import { IModelo } from '../modelos/modelo.interface';
import { FichaTecnicaServicio } from '../servicios/ficha-tecnica.servicio';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { mensajeDeError } from '../utilidades/errores.utilidades';
import { fichaTecnica, nombreArchivoFichaTecnica } from '../utilidades/ficha-tecnica.utilidades';
import { IContextoListaCombinaciones } from '../utilidades/lista-combinaciones.utilidades';
import { CatalogosIngenieriaStore } from './catalogos-ingenieria.store';

type EstadoFichaTecnica = {
  modelo: IModelo | null;
  idCombinacion: number | null;
  cargando: boolean;
  generandoPdf: boolean;
  error: string | null;
};

const estadoInicial: EstadoFichaTecnica = {
  modelo: null,
  idCombinacion: null,
  cargando: false,
  generandoPdf: false,
  error: null,
};

export const FichaTecnicaStore = signalStore(
  withState(estadoInicial),
  withComputed(({ modelo, idCombinacion }, catalogos = inject(CatalogosIngenieriaStore)) => ({
    ficha: computed<IFichaTecnica | null>(() => {
      const actual = modelo();
      const combinacion = actual?.combinaciones.find((item) => item.id === idCombinacion());
      if (!actual || !combinacion) {
        return null;
      }
      const contexto: IContextoListaCombinaciones = {
        piezas: catalogos.piezas(),
        materiales: catalogos.materiales(),
        corridas: catalogos.corridas(),
        departamentos: catalogos.departamentos(),
        unidades: catalogos.registrosDe('unidades-medida'),
        parametros: catalogos.parametros(),
        centrosCostos: catalogos.registrosDe('centros-costos'),
        fracciones: catalogos.registrosDe('fracciones-arancelarias'),
        tiposCambio: catalogos.tiposCambio(),
      };
      return fichaTecnica(actual, combinacion, contexto, catalogos.registrosDe('accesorios'));
    }),
  })),
  withMethods((
    store,
    catalogos = inject(CatalogosIngenieriaStore),
    modelosServicio = inject(ModelosServicio),
    fichaTecnicaServicio = inject(FichaTecnicaServicio),
    manejadorErrores = inject(ManejadorErroresServicio),
  ) => ({
    async cargar(idModelo: number, idCombinacion: number): Promise<void> {
      patchState(store, { cargando: true, error: null, idCombinacion });
      try {
        const [modelo] = await Promise.all([modelosServicio.obtener(idModelo), catalogos.cargarTodo()]);
        if (!modelo.combinaciones.some((item) => item.id === idCombinacion)) {
          throw new Error('La combinación ya no existe en el modelo ' + modelo.codigo + '.');
        }
        patchState(store, { modelo });
      } catch (error: unknown) {
        patchState(store, { error: mensajeDeError(error, manejadorErrores) });
      } finally {
        patchState(store, { cargando: false });
      }
    },
    async generarPdf(incluirPrecosto: boolean): Promise<IPdfFichaTecnica> {
      const modelo = store.modelo();
      const ficha = store.ficha();
      const idCombinacion = store.idCombinacion();
      if (!modelo || !ficha || idCombinacion === null) {
        throw new Error('Primero carga la ficha técnica.');
      }
      patchState(store, { generandoPdf: true });
      try {
        const archivo = await fichaTecnicaServicio.generarPdf(modelo.id, idCombinacion, incluirPrecosto);
        return { archivo, nombre: nombreArchivoFichaTecnica(ficha.cabecera) };
      } catch (error: unknown) {
        throw new Error(mensajeDeError(error, manejadorErrores));
      } finally {
        patchState(store, { generandoPdf: false });
      }
    },
  })),
);

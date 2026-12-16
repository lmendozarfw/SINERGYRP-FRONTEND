import { computed, inject } from '@angular/core';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { EliminarCombinacionCasoUso } from '../casos-uso/eliminar-combinacion.caso-uso';
import { EstadoCombinacion } from '../modelos/combinacion.interface';
import { IFilaCombinacion } from '../modelos/lista-combinaciones.interface';
import { IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { codigoConGuiones, segmentosCodigo } from '../utilidades/combinacion.utilidades';
import { mensajeDeError } from '../utilidades/errores.utilidades';
import {
  consumoPorTalla,
  IContextoListaCombinaciones,
  listaMateriales,
  materialBase,
  precostoListaMateriales,
  resumenMateriales,
  resumenSku,
} from '../utilidades/lista-combinaciones.utilidades';
import { CatalogosIngenieriaStore } from './catalogos-ingenieria.store';

type EstadoCombinaciones = {
  modelos: IModelo[];
  cargando: boolean;
  cargado: boolean;
  procesando: boolean;
  error: string | null;
  busqueda: string;
  filtroModelo: number | null;
  filtroEstado: EstadoCombinacion | null;
  claveSeleccionada: string | null;
};

const estadoInicial: EstadoCombinaciones = {
  modelos: [],
  cargando: false,
  cargado: false,
  procesando: false,
  error: null,
  busqueda: '',
  filtroModelo: null,
  filtroEstado: null,
  claveSeleccionada: null,
};

export const CombinacionesStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withComputed(({ modelos }, catalogos = inject(CatalogosIngenieriaStore)) => {
    const contexto = computed<IContextoListaCombinaciones>(() => ({
      piezas: catalogos.piezas(),
      materiales: catalogos.materiales(),
      corridas: catalogos.corridas(),
      departamentos: catalogos.departamentos(),
      unidades: catalogos.registrosDe('unidades-medida'),
      parametros: catalogos.parametros(),
      centrosCostos: catalogos.registrosDe('centros-costos'),
      fracciones: catalogos.registrosDe('fracciones-arancelarias'),
      tiposCambio: catalogos.tiposCambio(),
    }));
    return {
      contexto,
      filas: computed<IFilaCombinacion[]>(() => {
        const datos = contexto();
        const accesorios = catalogos.registrosDe('accesorios');
        return modelos().flatMap((modelo) => {
          return modelo.combinaciones.map((combinacion) => {
            const bloqueoEliminar = EliminarCombinacionCasoUso.bloqueo({ modelo, idCombinacion: combinacion.id });
            return {
              clave: modelo.id + '-' + combinacion.id,
              idModelo: modelo.id,
              codigoModelo: modelo.codigo,
              descripcionModelo: modelo.descripcion,
              combinacion,
              codigoConGuiones: codigoConGuiones(segmentosCodigo(modelo.codigo, combinacion.valores, datos.parametros, accesorios)),
              materialBase: materialBase(combinacion, datos.parametros, datos.materiales),
              materiales: resumenMateriales(combinacion, modelo, datos.piezas),
              sku: resumenSku(combinacion, modelo.puntosProcesados),
              bloqueoEliminar,
              editable: modelo.estadoRevision === 'en-edicion' && combinacion.estado === 'borrador',
            };
          });
        });
      }),
      opcionesModelo: computed(() => modelos()
        .filter((modelo) => modelo.combinaciones.length)
        .map((modelo) => ({ etiqueta: modelo.codigo + ' · ' + modelo.descripcion, valor: modelo.id }))),
    };
  }),
  withComputed(({ filas, busqueda, filtroModelo, filtroEstado }) => {
    const filasSinEstado = computed(() => {
      const texto = busqueda().trim().toLowerCase();
      return filas().filter((fila) =>
        (filtroModelo() === null || fila.idModelo === filtroModelo())
        && (!texto
          || fila.codigoConGuiones.toLowerCase().includes(texto)
          || fila.combinacion.codigo.toLowerCase().includes(texto)
          || fila.descripcionModelo.toLowerCase().includes(texto)),
      );
    });
    return {
      filasFiltradas: computed(() => filasSinEstado().filter((fila) => filtroEstado() === null || fila.combinacion.estado === filtroEstado())),
      conteoPorEstado: computed(() => {
        const conteo: Record<EstadoCombinacion, number> = { borrador: 0, liberada: 0, obsoleta: 0 };
        for (const fila of filasSinEstado()) {
          conteo[fila.combinacion.estado]++;
        }
        return conteo;
      }),
      hayFiltros: computed(() => Boolean(busqueda().trim()) || filtroModelo() !== null || filtroEstado() !== null),
    };
  }),
  withComputed(({ filasFiltradas, claveSeleccionada, modelos, contexto }) => {
    const seleccionada = computed(() => filasFiltradas().find((fila) => fila.clave === claveSeleccionada()) ?? filasFiltradas()[0] ?? null);
    const modeloSeleccionado = computed(() => modelos().find((modelo) => modelo.id === seleccionada()?.idModelo) ?? null);
    const lista = computed(() => {
      const fila = seleccionada();
      const modelo = modeloSeleccionado();
      return fila && modelo ? listaMateriales(modelo, fila.combinacion, contexto()) : [];
    });
    return {
      seleccionada,
      listaMateriales: lista,
      precosto: computed(() => {
        const fila = seleccionada();
        const modelo = modeloSeleccionado();
        return fila && modelo ? precostoListaMateriales(lista(), modelo, fila.combinacion, contexto()) : null;
      }),
      consumoPorTalla: computed(() => {
        const fila = seleccionada();
        const modelo = modeloSeleccionado();
        return fila && modelo ? consumoPorTalla(modelo, fila.combinacion, contexto()) : null;
      }),
    };
  }),
  withMethods((
    store,
    catalogos = inject(CatalogosIngenieriaStore),
    modelosServicio = inject(ModelosServicio),
    eliminarCombinacion = inject(EliminarCombinacionCasoUso),
    manejadorErrores = inject(ManejadorErroresServicio),
  ) => ({
    async listar(): Promise<void> {
      patchState(store, { cargando: true, error: null });
      try {
        const [modelos] = await Promise.all([modelosServicio.listar(), catalogos.cargarTodo()]);
        patchState(store, { modelos, cargado: true });
      } catch (error: unknown) {
        patchState(store, { error: mensajeDeError(error, manejadorErrores) });
      } finally {
        patchState(store, { cargando: false });
      }
    },
    buscar(busqueda: string): void {
      patchState(store, { busqueda });
    },
    filtrarPorModelo(filtroModelo: number | null): void {
      patchState(store, { filtroModelo });
    },
    filtrarPorEstado(filtroEstado: EstadoCombinacion | null): void {
      patchState(store, { filtroEstado });
    },
    alternarEstado(estado: EstadoCombinacion): void {
      patchState(store, { filtroEstado: store.filtroEstado() === estado ? null : estado });
    },
    limpiarFiltros(): void {
      patchState(store, { busqueda: '', filtroModelo: null, filtroEstado: null });
    },
    seleccionar(claveSeleccionada: string): void {
      patchState(store, { claveSeleccionada });
    },
    async eliminar(fila: IFilaCombinacion): Promise<string | null> {
      const modelo = store.modelos().find((item) => item.id === fila.idModelo);
      if (!modelo) {
        return 'El modelo ya no existe.';
      }
      patchState(store, { procesando: true });
      try {
        const actualizado = await eliminarCombinacion.ejecutar({ modelo, idCombinacion: fila.combinacion.id });
        patchState(store, {
          modelos: store.modelos().map((item) => (item.id === actualizado.id ? actualizado : item)),
          claveSeleccionada: store.claveSeleccionada() === fila.clave ? null : store.claveSeleccionada(),
        });
        return null;
      } catch (error: unknown) {
        return mensajeDeError(error, manejadorErrores);
      } finally {
        patchState(store, { procesando: false });
      }
    },
  })),
);

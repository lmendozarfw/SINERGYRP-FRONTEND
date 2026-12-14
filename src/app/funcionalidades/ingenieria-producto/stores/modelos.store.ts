import { computed, inject } from '@angular/core';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withComputed, withMethods, withState } from '@ngrx/signals';
import { EstadoRevisionModelo, IModelo } from '../modelos/modelo.interface';
import { ModelosServicio } from '../servicios/modelos.servicio';
import { mensajeDeError } from '../utilidades/errores.utilidades';

export type FiltroEstatusModelo = 'todos' | 'activos' | 'inactivos';

type EstadoModelos = {
  modelos: IModelo[];
  cargando: boolean;
  cargado: boolean;
  error: string | null;
  busqueda: string;
  filtroRevision: EstadoRevisionModelo | null;
  filtroEstatus: FiltroEstatusModelo;
};

const estadoInicial: EstadoModelos = {
  modelos: [],
  cargando: false,
  cargado: false,
  error: null,
  busqueda: '',
  filtroRevision: null,
  filtroEstatus: 'todos',
};

export const ModelosStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withComputed(({ modelos, busqueda, filtroRevision, filtroEstatus }) => ({
    modelosFiltrados: computed(() => {
      const texto = busqueda().trim().toLowerCase();
      return modelos().filter((modelo) =>
        (!texto || modelo.codigo.toLowerCase().includes(texto) || modelo.descripcion.toLowerCase().includes(texto))
        && (!filtroRevision() || modelo.estadoRevision === filtroRevision())
        && (filtroEstatus() === 'todos' || modelo.activo === (filtroEstatus() === 'activos')),
      );
    }),
    conteoPorRevision: computed(() => {
      const conteo: Record<EstadoRevisionModelo, number> = { 'en-edicion': 0, 'en-revision': 0, autorizado: 0 };
      for (const modelo of modelos()) {
        conteo[modelo.estadoRevision]++;
      }
      return conteo;
    }),
    hayFiltros: computed(() => Boolean(busqueda().trim()) || filtroRevision() !== null || filtroEstatus() !== 'todos'),
  })),
  withMethods((store, modelosServicio = inject(ModelosServicio), manejadorErrores = inject(ManejadorErroresServicio)) => ({
    async listar(): Promise<void> {
      patchState(store, { cargando: true, error: null });
      try {
        patchState(store, { modelos: await modelosServicio.listar(), cargado: true });
      } catch (error: unknown) {
        patchState(store, { error: mensajeDeError(error, manejadorErrores) });
      } finally {
        patchState(store, { cargando: false });
      }
    },
    buscar(busqueda: string): void {
      patchState(store, { busqueda });
    },
    filtrarPorRevision(filtroRevision: EstadoRevisionModelo | null): void {
      patchState(store, { filtroRevision: store.filtroRevision() === filtroRevision ? null : filtroRevision });
    },
    filtrarPorEstatus(filtroEstatus: FiltroEstatusModelo): void {
      patchState(store, { filtroEstatus });
    },
    limpiarFiltros(): void {
      patchState(store, { busqueda: '', filtroRevision: null, filtroEstatus: 'todos' });
    },
  })),
);

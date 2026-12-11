import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { inject } from '@angular/core';
import { IDatosPaginacion } from '@nucleo/interfaces';
import {
  IActualizarMunicipio,
  ICrearMunicipio,
  IMunicipioRegistro,
  IMunicipioSelector,
} from '../modelos/municipio.interface';
import { MunicipioServicio } from '../servicios/municipio.servicio';
import { CONTEXTO_SIN_CARGA } from '@nucleo/interceptores/cargando.contexto';

type MunicipioState = {
  municipios: IMunicipioRegistro[];
  municipiosSelector: IMunicipioSelector[];
  ultimoIdCreado?: number;
  cargando: boolean;
  filter?: Record<string, string | number | boolean>;
  paginacion: IDatosPaginacion | null;
  pagina: number;
  registros: number;
};

const estadoInicial = (): MunicipioState => ({
  municipios: [],
  municipiosSelector: [],
  cargando: false,
  paginacion: null,
  pagina: 1,
  registros: 10,
});

export const MunicipioStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial()),
  withMethods((store, servicio = inject(MunicipioServicio)) => ({
    async crear(datos: ICrearMunicipio): Promise<boolean> {
      patchState(store, { cargando: true });
      try {
        const id = await servicio.crear(datos);
        patchState(store, { ultimoIdCreado: id });
        await this.listar();
        return true;
      } catch {
        return false;
      } finally {
        patchState(store, { cargando: false });
      }
    },
    async actualizar(id: number, datos: IActualizarMunicipio): Promise<boolean> {
      patchState(store, { cargando: true });
      try {
        await servicio.actualizar(id, datos);
        await this.listar();
        return true;
      } catch {
        return false;
      } finally {
        patchState(store, { cargando: false });
      }
    },
    async listar(pagina = store.pagina(), registros = store.registros()): Promise<void> {
      patchState(store, { cargando: true, pagina, registros });
      try {
        const {
          elementos, numeroRegistros, paginaActual,
          tienePaginaAnterior, tienePaginaSiguiente,
          totalPaginas, totalRegistros,
        } = await servicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
        patchState(store, {
          paginacion: {
            numeroRegistros,
            paginaActual,
            tienePaginaAnterior,
            tienePaginaSiguiente,
            totalPaginas,
            totalRegistros,
          },
          municipios: elementos ?? [],
          cargando: false,
        });
      } catch {
        patchState(store, { cargando: false });
      }
    },
    async obtenerParaSelector(estadoId?: number): Promise<void> {
      try {
        const respuesta = await servicio.obtenerParaSelector(estadoId, CONTEXTO_SIN_CARGA);
        patchState(store, { municipiosSelector: respuesta ?? [] });
      } catch {
        patchState(store, { municipiosSelector: [] });
      }
    },
    limpiarSelector(): void {
      patchState(store, { municipiosSelector: [] });
    },
    async eliminar(id: number): Promise<boolean> {
      patchState(store, { cargando: true });
      try {
        await servicio.eliminar(id);
        await this.listar();
        return true;
      } catch {
        return false;
      } finally {
        patchState(store, { cargando: false });
      }
    },
    reiniciar(): void {
      patchState(store, estadoInicial());
    },
  })),
);

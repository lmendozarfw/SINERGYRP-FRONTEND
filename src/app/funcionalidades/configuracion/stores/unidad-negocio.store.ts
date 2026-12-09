import { IDatosPaginacion } from "@nucleo/interfaces";
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IActualizarUnidadNegocio, ICrearUnidadNegocio, IUnidadNegocioRegistro, IUnidadNegocioSelector } from "../modelos/unidad-negocio.interface";
import { UnidadNegocioServicio } from "../servicios/unidad-negocio.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type UnidadNegocioState = {
    unidadesNegocio: IUnidadNegocioRegistro[];
    unidadesNegocioSelector: IUnidadNegocioSelector[];
    ultimoIdCreado?: number;
    cargando: boolean;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): UnidadNegocioState => ({
    unidadesNegocio: [],
    unidadesNegocioSelector: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const UnidadNegocioStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(UnidadNegocioServicio)) => ({
        async crear(datos: ICrearUnidadNegocio): Promise<boolean> {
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
        async actualizar(id: number, datos: IActualizarUnidadNegocio): Promise<boolean> {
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
            patchState(store, { cargando: true });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await servicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    unidadesNegocio: elementos ?? [],
                    pagina,
                    registros,
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            const respuesta = await servicio.obtenerParaSelector(CONTEXTO_SIN_CARGA);
            patchState(store, {unidadesNegocioSelector: respuesta});
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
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
        }
    }))
);

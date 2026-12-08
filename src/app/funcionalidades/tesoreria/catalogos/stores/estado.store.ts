import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { ManejadorErroresServicio } from "@nucleo/servicios/manejador-errores.servicio";
import { IActualizarEstado, ICrearEstado, IEstadoRegistro, IEstadoSelector } from "../modelos/estado.interface";
import { EstadoServicio } from "../servicios/estado.servicio";

type EstadoState = {
    estados: IEstadoRegistro[];
    estadosSelector: IEstadoSelector[];
    ultimoIdCreado?: number;
    cargando: boolean;
    error: string | null;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): EstadoState => ({
    estados: [],
    estadosSelector: [],
    cargando: false,
    error: null,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const EstadoStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(EstadoServicio), manejadorErrores = inject(ManejadorErroresServicio)) => ({
        async crear(datos: ICrearEstado): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const id = await servicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(id: number, datos: IActualizarEstado): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await servicio.actualizar(id, datos);
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async listar(pagina = store.pagina(), registros = store.registros()): Promise<void> {
            patchState(store, { cargando: true, error: null, pagina, registros });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await servicio.obtenerTodo(pagina, registros);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    estados: elementos ?? [],
                    cargando: false
                });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { cargando: false, error: errorRespuesta.mensaje });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            try {
                const respuesta = await servicio.obtenerParaSelector();
                patchState(store, { estadosSelector: respuesta ?? [] });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
            }
        },
        async eliminar(id: number): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await servicio.eliminar(id);
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        }
    }))
);

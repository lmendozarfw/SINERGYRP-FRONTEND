import { IDatosPaginacion } from "@nucleo/interfaces";
import { IActualizarPais, ICrearPais, IPais, IPaisSelector } from "../modelos/pais.interface"
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { PaisServicio } from "../servicios/pais.servicio";
import { ManejadorErroresServicio } from "@nucleo/servicios";

type PaisState = {
    paises: IPais[];
    paisesSelector: IPaisSelector[];
    ultimoIdCreado?: number;
    cargando: boolean;
    error: string | null;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
}

const estadoInicial = (): PaisState => ({
    paises: [],
    paisesSelector: [],
    cargando: false,
    error: null,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const PaisStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((
        store, 
        paisServicio = inject(PaisServicio),
        manejadorErrores = inject(ManejadorErroresServicio)
    ) => ({
        async crear(datos: ICrearPais): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const id = await paisServicio.crear(datos);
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
        async actualizar(idPais: number, datos: IActualizarPais): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await paisServicio.actualizar(idPais, datos);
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
                } = await paisServicio.obtenerTodo(pagina, registros);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    paises: elementos ?? [],
                    cargando: false
                });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { cargando: false, error: errorRespuesta.mensaje });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            try {
                const respuesta = await paisServicio.obtenerParaSelector();
                patchState(store, { paisesSelector: respuesta });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { cargando: false, error: errorRespuesta.mensaje });
            }
        },
        async eliminar(idPais: number): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await paisServicio.eliminar(idPais);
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

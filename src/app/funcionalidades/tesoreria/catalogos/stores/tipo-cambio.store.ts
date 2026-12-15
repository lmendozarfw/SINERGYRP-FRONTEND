import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IActualizarTipoCambio, ICrearTipoCambio, ITipoCambio, ITipoCambioSelector } from "../modelos/tipo-cambio.interface";
import { TipoCambioServicio } from "../servicios/tipo-cambio.servicio";

type TipoCambioState = {
    tiposCambio: ITipoCambio[];
    tiposCambioSelector: ITipoCambioSelector[];
    cargando: boolean;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): TipoCambioState => ({
    tiposCambio: [],
    tiposCambioSelector: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const TipoCambioStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, tipoCambioServicio = inject(TipoCambioServicio)) => ({
        async crear(datos: ICrearTipoCambio): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await tipoCambioServicio.crear(datos);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(idTipoCambio: number, datos: IActualizarTipoCambio): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await tipoCambioServicio.actualizar(idTipoCambio, datos);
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
                    totalPaginas, totalRegistros
                } = await tipoCambioServicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    tiposCambio: elementos ?? [],
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            try {
                const resultado = await tipoCambioServicio.obtenerParaSelector(CONTEXTO_SIN_CARGA);
                patchState(store, { tiposCambioSelector: resultado });
            } catch (e) {
                patchState(store, {tiposCambioSelector: []});
            }
        },
        async eliminar(idTipoCambio: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await tipoCambioServicio.eliminar(idTipoCambio);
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
        }
    }))
);

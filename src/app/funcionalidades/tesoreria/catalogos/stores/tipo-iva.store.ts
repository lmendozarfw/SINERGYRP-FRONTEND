import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IActualizarTipoIva, ICrearTipoIva, ITipoIva } from "../modelos/tipo-iva.interface";
import { TipoIvaServicio } from "../servicios/tipo-iva.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";
import { IDatosPaginacion } from "@nucleo/interfaces";

type TipoIvaState = {
    tiposIva: ITipoIva[];
    cargando: boolean;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): TipoIvaState => ({
    tiposIva: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const TipoIvaStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, tipoIvaServicio = inject(TipoIvaServicio)) => ({
        async crear(datos: ICrearTipoIva): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await tipoIvaServicio.crear(datos);
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(idTipoIva: number, datos: IActualizarTipoIva): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await tipoIvaServicio.actualizar(idTipoIva, datos);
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
                } = await tipoIvaServicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    tiposIva: elementos ?? [],
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async eliminar(idTipoIva: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await tipoIvaServicio.eliminar(idTipoIva);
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

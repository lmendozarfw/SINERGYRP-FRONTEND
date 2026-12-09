import { IDatosPaginacion } from "@nucleo/interfaces";
import { IActualizarPais, ICrearPais, IPais, IPaisSelector } from "../modelos/pais.interface"
import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { PaisServicio } from "../servicios/pais.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type PaisState = {
    paises: IPais[];
    paisesSelector: IPaisSelector[];
    ultimoIdCreado?: number;
    cargando: boolean;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
}

const estadoInicial = (): PaisState => ({
    paises: [],
    paisesSelector: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const PaisStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, paisServicio = inject(PaisServicio)) => ({
        async crear(datos: ICrearPais): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                const id = await paisServicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
                await this.listar();
                return true;
            } catch {
                return false;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(idPais: number, datos: IActualizarPais): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await paisServicio.actualizar(idPais, datos);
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
                } = await paisServicio.obtenerTodo(pagina, registros, CONTEXTO_SIN_CARGA);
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
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerParaSelector(): Promise<void> {
            try {
                const respuesta = await paisServicio.obtenerParaSelector(CONTEXTO_SIN_CARGA);
                patchState(store, { paisesSelector: respuesta });
            } catch {
            }
        },
        async eliminar(idPais: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await paisServicio.eliminar(idPais);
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

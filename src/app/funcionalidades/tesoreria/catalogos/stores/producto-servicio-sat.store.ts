import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IProductoServicioSat } from "../modelos/producto-servicio-sat.interface";
import { ProductoServicioSatServicio } from "../servicios/producto-servicio-sat.servicio";
import { CONTEXTO_SIN_CARGA } from "@nucleo/interceptores/cargando.contexto";

type Estado = {
    items: IProductoServicioSat[];
    cargando: boolean;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): Estado => ({
    items: [],
    cargando: false,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const ProductoServicioSatStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(ProductoServicioSatServicio)) => ({
        async listar(pagina = store.pagina(), registros = store.registros()): Promise<void> {
            patchState(store, { cargando: true, pagina, registros });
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
                    items: elementos ?? [],
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        }
    }))
);

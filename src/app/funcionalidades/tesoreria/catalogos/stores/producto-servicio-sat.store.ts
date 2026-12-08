import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { inject } from "@angular/core";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { ManejadorErroresServicio } from "@nucleo/servicios/manejador-errores.servicio";
import { IProductoServicioSat } from "../modelos/producto-servicio-sat.interface";
import { ProductoServicioSatServicio } from "../servicios/producto-servicio-sat.servicio";

type Estado = {
    items: IProductoServicioSat[];
    cargando: boolean;
    error: string | null;
    paginacion: IDatosPaginacion | null;
    pagina: number;
    registros: number;
};

const estadoInicial = (): Estado => ({
    items: [],
    cargando: false,
    error: null,
    paginacion: null,
    pagina: 1,
    registros: 10
});

export const ProductoServicioSatStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, servicio = inject(ProductoServicioSatServicio), manejadorErrores = inject(ManejadorErroresServicio)) => ({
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
                    items: elementos ?? [],
                    cargando: false
                });
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { cargando: false, error: errorRespuesta.mensaje });
            }
        },
        reiniciar(): void {
            patchState(store, estadoInicial());
        }
    }))
);

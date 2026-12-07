import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { IActualizarMoneda, ICrearMoneda, IMoneda } from "../modelos/moneda.interface";
import { inject } from "@angular/core";
import { MonedaServicio } from "../servicios/moneda.servicio";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { ManejadorErroresServicio } from "@nucleo/servicios/manejador-errores.servicio";

type MonedaState = {
    monedas: IMoneda[];
    ultimoIdCreado?: number;
    cargando: boolean;
    error: string | null;
    filter?: Record<string, string | number | boolean>;
    paginacion: IDatosPaginacion | null;
}

const estadoInicial: MonedaState = {
    monedas: [],
    cargando: false,
    error: null,
    paginacion: null
};

export const MonedaStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial),
    withMethods((store, monedaServicio = inject(MonedaServicio), manejadorErrores = inject(ManejadorErroresServicio)) => ({
        async crear(datos: ICrearMoneda): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const id = await monedaServicio.crear(datos);
                console.log({id});
                patchState(store, { ultimoIdCreado: id });
                // Para facilitar la inserción de datos, considerando la paginación
                // es mejor solicitar los datos en la pagina x de acuerdo al tipo de
                // ordenación, si cada elemento nuevo se muestra al incio se obitne la pagina 1
                // si cada elemento nuevo se muestra al fina, se obtiene la última página
                await this.listar();
            } catch (error: unknown) {
                const errorRespuesta = manejadorErrores.interpretar(error);
                patchState(store, { error: errorRespuesta.mensaje });
                throw errorRespuesta;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizar(idMoneda: number, datos: IActualizarMoneda): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await monedaServicio.actualizar(idMoneda, datos);
                await this.listar();
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async listar(): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                const {
                    elementos, numeroRegistros, paginaActual,
                    tienePaginaAnterior, tienePaginaSiguiente,
                    totalPaginas, totalRegistros
                } = await monedaServicio.obtenerTodo();
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros
                    },
                    monedas: elementos ?? [],
                    cargando: false
                });
            } catch {
                patchState(store, { cargando: false, error: "Error al cargar las monedas." });
            }
        },
        async eliminar(idMoneda: number): Promise<void> {
            patchState(store, { cargando: true, error: null });
            try {
                await monedaServicio.eliminar(idMoneda);
                await this.listar();
            } finally {
                patchState(store, { cargando: false });
            }
        }
    }))
)
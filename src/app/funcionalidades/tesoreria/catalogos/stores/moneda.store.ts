import { patchState, signalStore, withMethods, withState } from "@ngrx/signals";
import { ICrearMoneda, IMoneda } from "../modelos/moneda.interface";
import { inject } from "@angular/core";
import { MonedaServicio } from "../servicios/moneda.servicio";

type MonedaState = {
    monedas: IMoneda[];
    ultimoIdCreado?: number;
    cargando: boolean;
    error: string | null;
    filter?: Record<string, string | number | boolean>;
}

const EstadoInicial: MonedaState = {
    monedas: [],
    cargando: false,
    error: null
};

export const MonedaStore = signalStore(
    { providedIn: 'root' },
    withState(EstadoInicial),
    withMethods((store, monedaServicio = inject(MonedaServicio)) => ({
        async crear(datos: ICrearMoneda): Promise<void> {
            const id = await monedaServicio.crear(datos);
            patchState(store, (estado => ({...estado, ultimoIdCreado: id})));
            // Para facilitar la inserción de datos, considerando la paginación
            // es mejor solicitar los datos en la pagina x de acuerdo al tipo de
            // ordenación, si cada elemento nuevo se muestra al incio se obitne la pagina 1
            // si cada elemento nuevo se muestra al fina, se obtiene la última página
            await this.obtenerTodos();
        },
        async obtenerTodos(): Promise<void> {
            patchState(store, (estado) => ({cargando: true, error: null}));
            try {
                const resultado = await monedaServicio.obtenerTodo();
                patchState(store, (estado) => ({...estado, monedas: resultado, cargando: false, error: null}));
            } catch (error: any) {
                patchState(store, (estado) => ({...estado, cargando: false, error: "Error al cargar las monedas."}));
            }
        }
    }))
)
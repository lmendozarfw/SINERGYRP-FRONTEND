import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { CuentaBancariaOrganizacionServicio, ICuentaOrganizacion, IGuardarCuentaOrganizacion } from '../servicios/cuenta-bancaria-organizacion.servicio';

export const CuentaBancariaOrganizacionStore = signalStore(
    { providedIn: 'root' },
    withState({ cuentas: [] as ICuentaOrganizacion[], cargando: false }),
    withMethods((store, servicio = inject(CuentaBancariaOrganizacionServicio)) => ({
        async listar(): Promise<void> {
            patchState(store, { cargando: true });
            try {
                patchState(store, { cuentas: await servicio.listar(), cargando: false });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async guardar(id: number | null, datos: IGuardarCuentaOrganizacion): Promise<boolean> {
            try {
                if (id === null) await servicio.crear(datos);
                else await servicio.actualizar(id, datos);
                await this.listar();
                return true;
            } catch {
                return false;
            }
        },
        async eliminar(id: number): Promise<boolean> {
            try {
                await servicio.eliminar(id);
                await this.listar();
                return true;
            } catch {
                return false;
            }
        }
    }))
);

import { inject } from '@angular/core';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { IConceptoMovimientoCxc, IGuardarConceptoMovimientoCxc } from '../modelos/concepto-movimiento-cxc.interface';
import { ConceptoMovimientoCxcServicio } from '../servicios/concepto-movimiento-cxc.servicio';

export const ConceptoMovimientoCxcStore = signalStore(
    { providedIn: 'root' },
    withState({ conceptos: [] as IConceptoMovimientoCxc[], cargando: false }),
    withMethods((store, servicio = inject(ConceptoMovimientoCxcServicio)) => ({
        async listar(): Promise<void> {
            patchState(store, { cargando: true });
            try {
                patchState(store, { conceptos: await servicio.listar(), cargando: false });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async guardar(id: number | null, datos: IGuardarConceptoMovimientoCxc): Promise<boolean> {
            try {
                if (id === null) {
                    const { activo: _activo, ...alta } = datos;
                    await servicio.crear(alta);
                } else {
                    await servicio.actualizar(id, datos);
                }
                await this.listar();
                return true;
            } catch {
                return false;
            }
        },
        async eliminar(ids: number[]): Promise<boolean> {
            try {
                for (const id of ids) await servicio.eliminar(id);
                await this.listar();
                return true;
            } catch {
                await this.listar();
                return false;
            }
        }
    }))
);

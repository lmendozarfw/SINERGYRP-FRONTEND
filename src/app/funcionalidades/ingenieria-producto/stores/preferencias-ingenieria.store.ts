import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';

type EstadoPreferenciasIngenieria = {
  mostrarPrecosto: boolean;
};

export const PreferenciasIngenieriaStore = signalStore(
  { providedIn: 'root' },
  withState<EstadoPreferenciasIngenieria>({ mostrarPrecosto: true }),
  withMethods((store) => ({
    alternarPrecosto(): void {
      patchState(store, { mostrarPrecosto: !store.mostrarPrecosto() });
    },
  })),
);

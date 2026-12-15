import { inject } from '@angular/core';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { ClaveCatalogoSimple, IFamiliaMaterial, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { IMaterial } from '../modelos/material.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPieza } from '../modelos/pieza.interface';
import { DEFINICIONES_CATALOGO } from '../constantes/ingenieria-producto.constantes';
import { CatalogosIngenieriaServicio } from '../servicios/catalogos-ingenieria.servicio';
import { CorridasServicio } from '../servicios/corridas.servicio';
import { DepartamentosServicio } from '../servicios/departamentos.servicio';
import { MaterialesServicio } from '../servicios/materiales.servicio';
import { ParametrosCombinacionServicio } from '../servicios/parametros-combinacion.servicio';
import { PiezasServicio } from '../servicios/piezas.servicio';
import { mensajeDeError } from '../utilidades/errores.utilidades';

type EstadoCatalogosIngenieria = {
  registros: Partial<Record<ClaveCatalogoSimple, IRegistroCatalogo[]>>;
  corridas: ICorrida[];
  departamentos: IDepartamento[];
  piezas: IPieza[];
  materiales: IMaterial[];
  familias: IFamiliaMaterial[];
  parametros: IParametroCombinacion[];
  cargando: boolean;
  cargadoCompleto: boolean;
  error: string | null;
};

const estadoInicial: EstadoCatalogosIngenieria = {
  registros: {},
  corridas: [],
  departamentos: [],
  piezas: [],
  materiales: [],
  familias: [],
  parametros: [],
  cargando: false,
  cargadoCompleto: false,
  error: null,
};

export const CatalogosIngenieriaStore = signalStore(
  { providedIn: 'root' },
  withState(estadoInicial),
  withMethods((
    store,
    catalogosServicio = inject(CatalogosIngenieriaServicio),
    corridasServicio = inject(CorridasServicio),
    piezasServicio = inject(PiezasServicio),
    materialesServicio = inject(MaterialesServicio),
    parametrosServicio = inject(ParametrosCombinacionServicio),
    departamentosServicio = inject(DepartamentosServicio),
    manejadorErrores = inject(ManejadorErroresServicio),
  ) => {
    async function ejecutar<T>(operacion: () => Promise<T>, relanzar = true): Promise<T | undefined> {
      patchState(store, { cargando: true, error: null });
      try {
        return await operacion();
      } catch (error: unknown) {
        const mensaje = mensajeDeError(error, manejadorErrores);
        patchState(store, { error: mensaje });
        if (relanzar) {
          throw new Error(mensaje);
        }
        return undefined;
      } finally {
        patchState(store, { cargando: false });
      }
    }

    function fijarRegistros(clave: ClaveCatalogoSimple, registros: IRegistroCatalogo[]): void {
      patchState(store, { registros: { ...store.registros(), [clave]: registros } });
    }

    return {
      registrosDe(clave: ClaveCatalogoSimple): IRegistroCatalogo[] {
        return store.registros()[clave] ?? [];
      },

      async listarRegistros(clave: ClaveCatalogoSimple): Promise<void> {
        const registros = await ejecutar(() => catalogosServicio.listar(clave), false);
        if (registros) {
          fijarRegistros(clave, registros);
        }
      },

      async crearRegistro(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<void> {
        await ejecutar(() => catalogosServicio.crear(clave, registro));
        fijarRegistros(clave, await catalogosServicio.listar(clave));
      },

      async actualizarRegistro(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<void> {
        await ejecutar(() => catalogosServicio.actualizar(clave, registro));
        fijarRegistros(clave, await catalogosServicio.listar(clave));
      },

      async eliminarRegistro(clave: ClaveCatalogoSimple, id: number): Promise<void> {
        await ejecutar(() => catalogosServicio.eliminar(clave, id));
        fijarRegistros(clave, (store.registros()[clave] ?? []).filter((registro) => registro.id !== id));
      },

      async listarCorridas(): Promise<void> {
        const corridas = await ejecutar(() => corridasServicio.listar(), false);
        if (corridas) {
          patchState(store, { corridas });
        }
      },

      async guardarCorrida(corrida: ICorrida): Promise<void> {
        await ejecutar(() => (corrida.id ? corridasServicio.actualizar(corrida) : corridasServicio.crear(corrida)));
        patchState(store, { corridas: await corridasServicio.listar() });
      },

      async eliminarCorrida(id: number): Promise<void> {
        await ejecutar(() => corridasServicio.eliminar(id));
        patchState(store, { corridas: store.corridas().filter((corrida) => corrida.id !== id) });
      },

      async listarDepartamentos(): Promise<void> {
        const departamentos = await ejecutar(() => departamentosServicio.listar(), false);
        if (departamentos) {
          patchState(store, { departamentos });
        }
      },

      async obtenerDepartamento(id: number): Promise<IDepartamento> {
        return (await ejecutar(() => departamentosServicio.obtener(id)))!;
      },

      async guardarDepartamento(departamento: IDepartamento): Promise<IDepartamento> {
        const guardado = (await ejecutar(() => (departamento.id ? departamentosServicio.actualizar(departamento) : departamentosServicio.crear(departamento))))!;
        patchState(store, { departamentos: await departamentosServicio.listar() });
        return guardado;
      },

      async eliminarDepartamento(id: number): Promise<void> {
        await ejecutar(() => departamentosServicio.eliminar(id));
        patchState(store, { departamentos: store.departamentos().filter((departamento) => departamento.id !== id) });
      },

      async listarPiezas(): Promise<void> {
        const piezas = await ejecutar(() => piezasServicio.listar(), false);
        if (piezas) {
          patchState(store, { piezas });
        }
      },

      async guardarPieza(pieza: IPieza): Promise<void> {
        await ejecutar(() => (pieza.id ? piezasServicio.actualizar(pieza) : piezasServicio.crear(pieza)));
        patchState(store, { piezas: await piezasServicio.listar() });
      },

      async eliminarPieza(id: number): Promise<void> {
        await ejecutar(() => piezasServicio.eliminar(id));
        patchState(store, { piezas: store.piezas().filter((pieza) => pieza.id !== id) });
      },

      async listarMateriales(): Promise<void> {
        const [materiales, familias] = (await ejecutar(() => Promise.all([materialesServicio.listar(), materialesServicio.listarFamilias()]), false)) ?? [];
        if (materiales && familias) {
          patchState(store, { materiales, familias });
        }
      },

      async guardarMaterial(material: IMaterial): Promise<void> {
        await ejecutar(() => (material.id ? materialesServicio.actualizar(material) : materialesServicio.crear(material)));
        patchState(store, { materiales: await materialesServicio.listar() });
      },

      async eliminarMaterial(id: number): Promise<void> {
        await ejecutar(() => materialesServicio.eliminar(id));
        patchState(store, { materiales: store.materiales().filter((material) => material.id !== id) });
      },

      async listarParametros(): Promise<void> {
        const parametros = await ejecutar(() => parametrosServicio.listar(), false);
        if (parametros) {
          patchState(store, { parametros });
        }
      },

      async actualizarParametro(parametro: IParametroCombinacion): Promise<void> {
        await ejecutar(() => parametrosServicio.actualizar(parametro));
        patchState(store, { parametros: store.parametros().map((item) => (item.id === parametro.id ? parametro : item)) });
      },

      async cargarTodo(): Promise<void> {
        if (store.cargadoCompleto()) {
          return;
        }
        const resultado = await ejecutar(() => Promise.all([
          Promise.all(DEFINICIONES_CATALOGO.map((definicion) => catalogosServicio.listar(definicion.clave))),
          corridasServicio.listar(),
          departamentosServicio.listar(),
          piezasServicio.listar(),
          materialesServicio.listar(),
          materialesServicio.listarFamilias(),
          parametrosServicio.listar(),
        ]), false);
        if (!resultado) {
          return;
        }
        const [listas, corridas, departamentos, piezas, materiales, familias, parametros] = resultado;
        const registros = Object.fromEntries(DEFINICIONES_CATALOGO.map((definicion, indice) => [definicion.clave, listas[indice]]));
        patchState(store, { registros, corridas, departamentos, piezas, materiales, familias, parametros, cargadoCompleto: true });
      },
    };
  }),
);

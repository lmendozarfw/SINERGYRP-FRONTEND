import { inject } from '@angular/core';
import { ManejadorErroresServicio } from '@nucleo/servicios';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { ClaveCatalogoSimple, IFamiliaMaterial, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { IHorma, IModeloUso, IMolde } from '../modelos/horma-molde.interface';
import { IMaterial } from '../modelos/material.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPieza } from '../modelos/pieza.interface';
import { ITipoCambioPrecosto } from '../modelos/tipo-cambio.interface';
import { DEFINICIONES_CATALOGO } from '../constantes/ingenieria-producto.constantes';
import { CatalogosIngenieriaServicio } from '../servicios/catalogos-ingenieria.servicio';
import { CorridasServicio } from '../servicios/corridas.servicio';
import { DepartamentosServicio } from '../servicios/departamentos.servicio';
import { HormasServicio } from '../servicios/hormas.servicio';
import { MoldesServicio } from '../servicios/moldes.servicio';
import { MaterialesServicio } from '../servicios/materiales.servicio';
import { ParametrosCombinacionServicio } from '../servicios/parametros-combinacion.servicio';
import { PiezasServicio } from '../servicios/piezas.servicio';
import { TiposCambioServicio } from '../servicios/tipos-cambio.servicio';
import { mensajeDeError } from '../utilidades/errores.utilidades';
import { definicionCatalogo, errorCodigoCatalogo, errorValorExtraCatalogo, erroresRegistroCatalogo, normalizarCodigoCatalogo } from '../utilidades/catalogo.utilidades';
import { aplicarDiferencia, erroresCorrida, erroresRangoCorrida, generarTallas } from '../utilidades/corrida.utilidades';
import { erroresPieza, piezaRequiereUnidad } from '../utilidades/pieza.utilidades';
import { ErrorReglaIngenieria } from '../modelos/error-regla';
import { IDefinicionCatalogo } from '../modelos/catalogo.interface';
import { TipoPieza } from '../modelos/pieza.interface';

type EstadoCatalogosIngenieria = {
  registros: Partial<Record<ClaveCatalogoSimple, IRegistroCatalogo[]>>;
  corridas: ICorrida[];
  departamentos: IDepartamento[];
  hormas: IHorma[];
  moldes: IMolde[];
  piezas: IPieza[];
  materiales: IMaterial[];
  familias: IFamiliaMaterial[];
  tiposCambio: ITipoCambioPrecosto[];
  parametros: IParametroCombinacion[];
  cargando: boolean;
  cargadoCompleto: boolean;
  error: string | null;
};

const estadoInicial: EstadoCatalogosIngenieria = {
  registros: {},
  corridas: [],
  departamentos: [],
  hormas: [],
  moldes: [],
  piezas: [],
  materiales: [],
  familias: [],
  tiposCambio: [],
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
    hormasServicio = inject(HormasServicio),
    moldesServicio = inject(MoldesServicio),
    tiposCambioServicio = inject(TiposCambioServicio),
    manejadorErrores = inject(ManejadorErroresServicio),
  ) => {
    function validar(errores: string[], mensaje: string): void {
      if (errores.length) {
        throw new ErrorReglaIngenieria(mensaje + ' ' + errores.join(' '), errores);
      }
    }

    function validarRegistro(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): IRegistroCatalogo {
      const definicion = definicionCatalogo(clave);
      if (!definicion) {
        return registro;
      }
      const normalizado = { ...registro, codigo: normalizarCodigoCatalogo(definicion, registro.codigo) };
      validar(erroresRegistroCatalogo(definicion, normalizado), 'El registro no se puede guardar.');
      return normalizado;
    }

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

      errorCodigoRegistro(definicion: IDefinicionCatalogo, valor: string): string | null {
        return errorCodigoCatalogo(definicion, valor);
      },

      errorValorExtraRegistro(definicion: IDefinicionCatalogo, valor: string): string | null {
        return errorValorExtraCatalogo(definicion, valor);
      },

      async crearRegistro(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<void> {
        registro = validarRegistro(clave, registro);
        await ejecutar(() => catalogosServicio.crear(clave, registro));
        fijarRegistros(clave, await catalogosServicio.listar(clave));
      },

      async actualizarRegistro(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<void> {
        registro = validarRegistro(clave, registro);
        await ejecutar(() => catalogosServicio.actualizar(clave, registro));
        fijarRegistros(clave, await catalogosServicio.listar(clave));
      },

      async cambiarActivoRegistro(clave: ClaveCatalogoSimple, id: number, activo: boolean): Promise<void> {
        const actualizado = (await ejecutar(() => catalogosServicio.cambiarActivo(clave, id, activo)))!;
        fijarRegistros(clave, (store.registros()[clave] ?? []).map((registro) => (registro.id === id ? actualizado : registro)));
      },

      async listarCorridas(): Promise<void> {
        const corridas = await ejecutar(() => corridasServicio.listar(), false);
        if (corridas) {
          patchState(store, { corridas });
        }
      },

      erroresCorrida(corrida: ICorrida): string[] {
        return erroresCorrida(corrida);
      },

      erroresRangoCorrida(rango: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'>): string[] {
        return erroresRangoCorrida(rango);
      },

      tallasDeRango(rango: Pick<ICorrida, 'tallaInicial' | 'tallaFinal' | 'intervalo'>): string[] {
        return generarTallas(rango);
      },

      valoresConDiferencia(tallas: string[], diferencia: number): Record<string, string> {
        return aplicarDiferencia(tallas, diferencia);
      },

      async guardarCorrida(corrida: ICorrida): Promise<void> {
        validar(erroresCorrida(corrida), 'La corrida no se puede guardar.');
        await ejecutar(() => (corrida.id ? corridasServicio.actualizar(corrida) : corridasServicio.crear(corrida)));
        patchState(store, { corridas: await corridasServicio.listar() });
      },

      async cambiarActivoCorrida(id: number, activo: boolean): Promise<void> {
        const actualizado = (await ejecutar(() => corridasServicio.cambiarActivo(id, activo)))!;
        patchState(store, { corridas: store.corridas().map((corrida) => (corrida.id === id ? actualizado : corrida)) });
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

      async cambiarActivoDepartamento(id: number, activo: boolean): Promise<void> {
        const actualizado = (await ejecutar(() => departamentosServicio.cambiarActivo(id, activo)))!;
        patchState(store, { departamentos: store.departamentos().map((departamento) => (departamento.id === id ? actualizado : departamento)) });
      },

      async listarHormas(): Promise<void> {
        const hormas = await ejecutar(() => hormasServicio.listar(), false);
        if (hormas) {
          patchState(store, { hormas });
        }
      },

      async obtenerHorma(id: number): Promise<IHorma> {
        return (await ejecutar(() => hormasServicio.obtener(id)))!;
      },

      async guardarHorma(horma: IHorma): Promise<IHorma> {
        const guardada = (await ejecutar(() => (horma.id ? hormasServicio.actualizar(horma) : hormasServicio.crear(horma))))!;
        patchState(store, { hormas: await hormasServicio.listar() });
        return guardada;
      },

      async cambiarActivoHorma(id: number, activo: boolean): Promise<void> {
        const actualizado = (await ejecutar(() => hormasServicio.cambiarActivo(id, activo)))!;
        patchState(store, { hormas: store.hormas().map((horma) => (horma.id === id ? actualizado : horma)) });
      },

      modelosConHorma(id: number): Promise<IModeloUso[]> {
        return hormasServicio.modelosQueUsan(id);
      },

      async listarMoldes(): Promise<void> {
        const moldes = await ejecutar(() => moldesServicio.listar(), false);
        if (moldes) {
          patchState(store, { moldes });
        }
      },

      async obtenerMolde(id: number): Promise<IMolde> {
        return (await ejecutar(() => moldesServicio.obtener(id)))!;
      },

      async guardarMolde(molde: IMolde): Promise<IMolde> {
        const guardado = (await ejecutar(() => (molde.id ? moldesServicio.actualizar(molde) : moldesServicio.crear(molde))))!;
        patchState(store, { moldes: await moldesServicio.listar() });
        return guardado;
      },

      async cambiarActivoMolde(id: number, activo: boolean): Promise<void> {
        const actualizado = (await ejecutar(() => moldesServicio.cambiarActivo(id, activo)))!;
        patchState(store, { moldes: store.moldes().map((molde) => (molde.id === id ? actualizado : molde)) });
      },

      modelosConMolde(id: number): Promise<IModeloUso[]> {
        return moldesServicio.modelosQueUsan(id);
      },

      async listarPiezas(): Promise<void> {
        const piezas = await ejecutar(() => piezasServicio.listar(), false);
        if (piezas) {
          patchState(store, { piezas });
        }
      },

      piezaRequiereUnidad(tipo: TipoPieza): boolean {
        return piezaRequiereUnidad(tipo);
      },

      async guardarPieza(pieza: IPieza): Promise<void> {
        validar(erroresPieza(pieza), 'La pieza no se puede guardar.');
        await ejecutar(() => (pieza.id ? piezasServicio.actualizar(pieza) : piezasServicio.crear(pieza)));
        patchState(store, { piezas: await piezasServicio.listar() });
      },

      async cambiarActivoPieza(id: number, activo: boolean): Promise<void> {
        const actualizado = (await ejecutar(() => piezasServicio.cambiarActivo(id, activo)))!;
        patchState(store, { piezas: store.piezas().map((pieza) => (pieza.id === id ? actualizado : pieza)) });
      },

      async listarMateriales(): Promise<void> {
        const [materiales, familias] = (await ejecutar(() => Promise.all([materialesServicio.listar(), materialesServicio.listarFamilias()]), false)) ?? [];
        if (materiales && familias) {
          patchState(store, { materiales, familias });
        }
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
          hormasServicio.listar(),
          moldesServicio.listar(),
          piezasServicio.listar(),
          materialesServicio.listar(),
          materialesServicio.listarFamilias(),
          parametrosServicio.listar(),
          tiposCambioServicio.listarUltimos(),
        ]), false);
        if (!resultado) {
          return;
        }
        const [listas, corridas, departamentos, hormas, moldes, piezas, materiales, familias, parametros, tiposCambio] = resultado;
        const registros = Object.fromEntries(DEFINICIONES_CATALOGO.map((definicion, indice) => [definicion.clave, listas[indice]]));
        patchState(store, { registros, corridas, departamentos, hormas, moldes, piezas, materiales, familias, parametros, tiposCambio, cargadoCompleto: true });
      },
    };
  }),
);

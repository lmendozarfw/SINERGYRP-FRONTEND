import { IDatosPaginacion } from '@nucleo/interfaces';
import {
  IClienteContacto,
  IClienteCuentaBancaria,
  IClienteDomicilio,
  IClienteRegistro,
  IClienteSeccionGeneral,
  IClienteSelector,
  IClienteTabla,
} from '../modelos';
import { patchState, signalStore, withMethods, withState } from '@ngrx/signals';
import { inject } from '@angular/core';
import {
  ClienteServicio,
  IActualizarContactoClientePayload,
  IActualizarCuentaBancariaClientePayload,
  IActualizarDomicilioClientePayload,
  ICrearContactoClientePayload,
  ICrearCuentaBancariaClientePayload,
  ICrearDomicilioClientePayload,
} from '../servicios';

type ClienteState = {
  clientes: IClienteTabla[];
  clientesSelector: IClienteSelector[];
  clienteSeleccionado: IClienteRegistro | null;
  ultimoIdCreado: number | undefined;
  cargando: boolean;
  filter: Record<string, string | number | boolean> | undefined;
  paginacion: IDatosPaginacion | null;
  pagina: number;
  registros: number;
};

const estadoInicial = (): ClienteState => ({
  clientes: [],
  clientesSelector: [],
  clienteSeleccionado: null,
  cargando: false,
  pagina: 1,
  registros: 10,
  paginacion: null,
  ultimoIdCreado: undefined,
  filter: undefined,
});

export const ClienteStore = signalStore(
    { providedIn: 'root' },
    withState(estadoInicial()),
    withMethods((store, clienteServicio = inject(ClienteServicio)) => ({
        async crear(datos: IClienteSeccionGeneral): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                const id = await clienteServicio.crear(datos);
                patchState(store, { ultimoIdCreado: id });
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
                    totalPaginas, totalRegistros,
                } = await clienteServicio.obtenerTodo(pagina, registros);
                patchState(store, {
                    paginacion: {
                        numeroRegistros,
                        paginaActual,
                        tienePaginaAnterior,
                        tienePaginaSiguiente,
                        totalPaginas,
                        totalRegistros,
                    },
                    clientes: elementos ?? [],
                    cargando: false,
                });
            } catch {
                patchState(store, { cargando: false });
            }
        },
        async obtenerPorId(id: number): Promise<IClienteRegistro | null> {
            patchState(store, { cargando: true, clienteSeleccionado: null });
            try {
                const cliente = await clienteServicio.obtenerPorId(id);
                patchState(store, { clienteSeleccionado: cliente ?? null, cargando: false });
                return cliente ?? null;
            } catch {
                patchState(store, { clienteSeleccionado: null, cargando: false });
                return null;
            }
        },
        async eliminar(id: number): Promise<boolean> {
            patchState(store, { cargando: true });
            try {
                await clienteServicio.eliminar(id);
                await this.listar();
                return true;
            } catch {
                patchState(store, { cargando: false });
                return false;
            }
        },
        limpiarSeleccion(): void {
            patchState(store, { clienteSeleccionado: null });
        },
        async crearDomicilio(clienteId: number, datos: ICrearDomicilioClientePayload): Promise<IClienteDomicilio[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.crearDomicilio(clienteId, datos);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            domicilios: respuesta.domicilios ?? [],
                        },
                    });
                }
                return respuesta.domicilios ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizarDomicilio(clienteId: number, domicilioId: number, datos: IActualizarDomicilioClientePayload): Promise<IClienteDomicilio[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.actualizarDomicilio(clienteId, domicilioId, datos);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            domicilios: respuesta.domicilios ?? [],
                        },
                    });
                }
                return respuesta.domicilios ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async eliminarDomicilio(clienteId: number, domicilioId: number): Promise<IClienteDomicilio[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.eliminarDomicilio(clienteId, domicilioId);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    const domicilios = actual.domicilios.filter(d => d.id !== domicilioId);
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            domicilios: domicilios ?? [],
                        },
                    });
                }
                return respuesta.domicilios ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async crearContacto(clienteId: number, datos: ICrearContactoClientePayload): Promise<IClienteContacto[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.crearContacto(clienteId, datos);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            contactos: respuesta.contactos ?? [],
                        },
                    });
                }
                return respuesta.contactos ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizarContacto(clienteId: number, contactoId: number, datos: IActualizarContactoClientePayload): Promise<IClienteContacto[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.actualizarContacto(clienteId, contactoId, datos);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            contactos: respuesta.contactos ?? [],
                        },
                    });
                }
                return respuesta.contactos ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async eliminarContacto(clienteId: number, contactoId: number): Promise<IClienteContacto[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.eliminarContacto(clienteId, contactoId);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    const contactos = actual.contactos.filter(c => c.id !== contactoId);
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            contactos: contactos ?? [],
                        },
                    });
                }
                return respuesta.contactos ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async crearCuentaBancaria(clienteId: number, datos: ICrearCuentaBancariaClientePayload): Promise<IClienteCuentaBancaria[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.crearCuentaBancaria(clienteId, datos);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            cuentasBancarias: respuesta.cuentasBancarias ?? [],
                        },
                    });
                }
                return respuesta.cuentasBancarias ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async actualizarCuentaBancaria(clienteId: number, cuentaBancariaId: number, datos: IActualizarCuentaBancariaClientePayload): Promise<IClienteCuentaBancaria[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.actualizarCuentaBancaria(clienteId, cuentaBancariaId, datos);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            cuentasBancarias: respuesta.cuentasBancarias ?? [],
                        },
                    });
                }
                return respuesta.cuentasBancarias ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
        async eliminarCuentaBancaria(clienteId: number, cuentaBancariaId: number): Promise<IClienteCuentaBancaria[] | null> {
            patchState(store, { cargando: true });
            try {
                const respuesta = await clienteServicio.eliminarCuentaBancaria(clienteId, cuentaBancariaId);
                const actual = store.clienteSeleccionado();
                if (actual && actual.id === clienteId) {
                    const cuentasBancarias = actual.cuentasBancarias.filter(d => d.id !== cuentaBancariaId);
                    patchState(store, {
                        clienteSeleccionado: {
                            ...actual,
                            cuentasBancarias: cuentasBancarias ?? [],
                        },
                    });
                }
                return respuesta.cuentasBancarias ?? [];
            } catch {
                return null;
            } finally {
                patchState(store, { cargando: false });
            }
        },
    }))
);
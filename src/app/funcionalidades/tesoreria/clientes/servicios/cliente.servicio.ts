import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';
import {
  IClienteRegistro,
  IClienteSeccionGeneral,
  IClienteTabla,
} from '../modelos';
import { HttpContext } from '@angular/common/http';
import { IPaginacion } from '@nucleo/interfaces';

export interface ICrearDomicilioClientePayload {
  tipoDomicilio: string;
  calle: string;
  numeroExterior: string;
  colonia: string;
  codigoPostal: string;
  paisId: number;
  estadoId: number;
  municipioId: number;
  alias?: string | null;
  nombreReceptor?: string | null;
  numeroInterior?: string | null;
  telefono?: string | null;
  referencias?: string | null;
  esPrincipal?: boolean;
}

export type IActualizarDomicilioClientePayload = ICrearDomicilioClientePayload;

export interface ICrearContactoClientePayload {
  nombre: string;
  puesto?: string | null;
  tipoContacto?: string | null;
  telefono?: string | null;
  email?: string | null;
  esPrincipal?: boolean;
}

export type IActualizarContactoClientePayload = ICrearContactoClientePayload;

export interface ICrearCuentaBancariaClientePayload {
  banco: string;
  nombreCuenta?: string;
  numeroCuenta: string;
  titularCuenta: string;
  clabe?: string;
  monedaId?: number | null;
  observaciones?: string;
}

export type IActualizarCuentaBancariaClientePayload = ICrearCuentaBancariaClientePayload;

@Injectable({ providedIn: 'root' })
export class ClienteServicio {
  private readonly api = inject(ApiServicio);
  private readonly urlBase = 'clientes';

  public async crear(datos: IClienteSeccionGeneral): Promise<any> {
    return await firstValueFrom(this.api.post(`${this.urlBase}`, datos));
  }

  async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IClienteTabla>> {
    return await firstValueFrom(this.api.get<IPaginacion<IClienteTabla>>(`${this.urlBase}`, { pagina, registros }, contexto));
  }

  async obtenerPorId(id: number): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.get<IClienteRegistro>(`${this.urlBase}/${id}`));
  }

  async eliminar(id: number): Promise<number> {
    return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${id}`));
  }

  async crearDomicilio(clienteId: number, datos: ICrearDomicilioClientePayload): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.post<IClienteRegistro>(`${this.urlBase}/${clienteId}/domicilios`, datos));
  }

  async actualizarDomicilio(clienteId: number, domicilioId: number, datos: IActualizarDomicilioClientePayload): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.put<IClienteRegistro>(`${this.urlBase}/${clienteId}/domicilios/${domicilioId}`, datos));
  }

  async eliminarDomicilio(clienteId: number, domicilioId: number): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.delete<IClienteRegistro>(`${this.urlBase}/${clienteId}/domicilios/${domicilioId}`));
  }

  async crearContacto(clienteId: number, datos: ICrearContactoClientePayload): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.post<IClienteRegistro>(`${this.urlBase}/${clienteId}/contactos`, datos));
  }

  async actualizarContacto(clienteId: number, contactoId: number, datos: IActualizarContactoClientePayload): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.put<IClienteRegistro>(`${this.urlBase}/${clienteId}/contactos/${contactoId}`, datos));
  }

  async eliminarContacto(clienteId: number, contactoId: number): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.delete<IClienteRegistro>(`${this.urlBase}/${clienteId}/contactos/${contactoId}`));
  }

  async crearCuentaBancaria(clienteId: number, datos: ICrearCuentaBancariaClientePayload): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.post<IClienteRegistro>(`${this.urlBase}/${clienteId}/cuentas-bancarias`, datos));
  }

  async actualizarCuentaBancaria(clienteId: number, cuentaBancariaId: number, datos: IActualizarCuentaBancariaClientePayload): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.put<IClienteRegistro>(`${this.urlBase}/${clienteId}/cuentas-bancarias/${cuentaBancariaId}`, datos));
  }

  async eliminarCuentaBancaria(clienteId: number, cuentaBancariaId: number): Promise<IClienteRegistro> {
    return await firstValueFrom(this.api.delete<IClienteRegistro>(`${this.urlBase}/${clienteId}/cuentas-bancarias/${cuentaBancariaId}`));
  }
}

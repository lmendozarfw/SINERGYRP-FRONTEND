import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';

export interface IProveedorLista {
    id: number;
    codigo: string;
    rfc: string | null;
    razonSocial: string;
    nombreComercial: string | null;
    esPagoContrarrecibo: boolean;
    regimenFiscalId: number;
    diasCredito: number;
    monedaPredeterminadaId: number | null;
    activo: boolean;
}

export interface IProveedorDetalle extends IProveedorLista {
    tipoPersona: string | null;
    identificadorFiscalExtranjero: string | null;
    cuentaContable: string | null;
    limiteCredito: number | null;
    formaPagoPredeterminadaId: number | null;
    metodoPagoPredeterminadoId: number | null;
    observaciones: string | null;
    fechaAlta: string;
    contactos: IContactoApi[];
    domicilios: IDomicilioApi[];
    cuentasBancarias: ICuentaProveedorApi[];
    unidadesNegocio: IUnidadProveedorApi[];
}

export interface IContactoApi {
    id: number; nombre: string; puesto: string | null; tipoContacto: string | null;
    telefono: string | null; email: string | null; esPrincipal: boolean; activo: boolean;
}
export interface IDomicilioApi {
    id: number; tipoDomicilio: string; alias: string | null; calle: string; numeroExterior: string;
    numeroInterior: string | null; colonia: string; codigoPostal: string; localidad: string;
    municipioId: number; telefono: string | null; referencias: string | null; esPrincipal: boolean; activo: boolean;
}
export interface ICuentaProveedorApi {
    id: number; banco: string; nombreCuenta: string | null; titularCuenta: string | null;
    numeroCuenta: string | null; clabe: string | null; monedaId: number; swift: string | null;
    observaciones: string | null; activo: boolean;
}
export interface IUnidadProveedorApi {
    id: number; unidadNegocioId: number; esPrincipal: boolean; fechaInicio: string | null; fechaFin: string | null;
}

export interface IGuardarProveedor {
    codigo: string; rfc: string | null; razonSocial: string; nombreComercial: string | null;
    tipoPersona: string | null; identificadorFiscalExtranjero: string | null; regimenFiscalId: number;
    cuentaContable: string | null; diasCredito: number; limiteCredito: number | null;
    monedaPredeterminadaId: number | null; formaPagoPredeterminadaId: number | null;
    metodoPagoPredeterminadoId: number | null; esPagoContrarrecibo: boolean; observaciones: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProveedorServicio {
    private readonly api = inject(ApiServicio);
    private readonly url = 'cxp/proveedores';

    listar(): Promise<IProveedorLista[]> { return firstValueFrom(this.api.get<IProveedorLista[]>(this.url)); }
    obtener(id: number): Promise<IProveedorDetalle> { return firstValueFrom(this.api.get<IProveedorDetalle>(`${this.url}/${id}`)); }
    crear(datos: IGuardarProveedor): Promise<IProveedorDetalle> { return firstValueFrom(this.api.post<IProveedorDetalle>(this.url, datos)); }
    actualizar(id: number, datos: IGuardarProveedor): Promise<IProveedorDetalle> { return firstValueFrom(this.api.put<IProveedorDetalle>(`${this.url}/${id}`, datos)); }
    eliminar(id: number): Promise<number> { return firstValueFrom(this.api.delete<number>(`${this.url}/${id}`)); }

    crearContacto(id: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.post(`${this.url}/${id}/contactos`, datos)); }
    actualizarContacto(id: number, contactoId: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.put(`${this.url}/${id}/contactos/${contactoId}`, datos)); }
    eliminarContacto(id: number, contactoId: number): Promise<IProveedorDetalle> { return firstValueFrom(this.api.delete(`${this.url}/${id}/contactos/${contactoId}`)); }

    crearDomicilio(id: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.post(`${this.url}/${id}/domicilios`, datos)); }
    actualizarDomicilio(id: number, domicilioId: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.put(`${this.url}/${id}/domicilios/${domicilioId}`, datos)); }
    eliminarDomicilio(id: number, domicilioId: number): Promise<IProveedorDetalle> { return firstValueFrom(this.api.delete(`${this.url}/${id}/domicilios/${domicilioId}`)); }

    crearCuenta(id: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.post(`${this.url}/${id}/cuentas-bancarias`, datos)); }
    actualizarCuenta(id: number, cuentaId: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.put(`${this.url}/${id}/cuentas-bancarias/${cuentaId}`, datos)); }
    eliminarCuenta(id: number, cuentaId: number): Promise<IProveedorDetalle> { return firstValueFrom(this.api.delete(`${this.url}/${id}/cuentas-bancarias/${cuentaId}`)); }

    crearUnidad(id: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.post(`${this.url}/${id}/unidades-negocio`, datos)); }
    actualizarUnidad(id: number, vinculoId: number, datos: object): Promise<IProveedorDetalle> { return firstValueFrom(this.api.put(`${this.url}/${id}/unidades-negocio/${vinculoId}`, datos)); }
    eliminarUnidad(id: number, vinculoId: number): Promise<IProveedorDetalle> { return firstValueFrom(this.api.delete(`${this.url}/${id}/unidades-negocio/${vinculoId}`)); }
}

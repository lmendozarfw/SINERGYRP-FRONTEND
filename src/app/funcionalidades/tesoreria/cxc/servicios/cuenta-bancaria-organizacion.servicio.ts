import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';

export interface ICuentaOrganizacion {
    id: number;
    codigo: string;
    banco: string;
    nombreCuenta: string | null;
    titularCuenta: string;
    numeroCuenta: string | null;
    clabe: string | null;
    swift: string | null;
    monedaId: number;
    unidadNegocioId: number | null;
    cuentaContable: string;
    esPrincipal: boolean;
    observaciones: string | null;
    activo: boolean;
}

export interface IGuardarCuentaOrganizacion {
    codigo: string;
    banco: string;
    titularCuenta: string;
    monedaId: number;
    cuentaContable: string;
    unidadNegocioId: number | null;
    nombreCuenta: string | null;
    numeroCuenta: string | null;
    clabe: string | null;
    swift: string | null;
    esPrincipal: boolean;
    observaciones: string | null;
}

@Injectable({ providedIn: 'root' })
export class CuentaBancariaOrganizacionServicio {
    private readonly api = inject(ApiServicio);
    private readonly url = 'tesoreria/cuentas-bancarias';

    listar(): Promise<ICuentaOrganizacion[]> {
        return firstValueFrom(this.api.get<ICuentaOrganizacion[]>(this.url));
    }

    crear(datos: IGuardarCuentaOrganizacion): Promise<ICuentaOrganizacion> {
        return firstValueFrom(this.api.post<ICuentaOrganizacion>(this.url, datos));
    }

    actualizar(id: number, datos: IGuardarCuentaOrganizacion): Promise<ICuentaOrganizacion> {
        return firstValueFrom(this.api.put<ICuentaOrganizacion>(`${this.url}/${id}`, datos));
    }

    eliminar(id: number): Promise<number> {
        return firstValueFrom(this.api.delete<number>(`${this.url}/${id}`));
    }
}

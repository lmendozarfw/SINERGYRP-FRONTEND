import { inject, Injectable } from "@angular/core";
import { IServicioApi } from "@nucleo/interfaces";
import { IOrganizacion, IOrganizacionSelector } from "./organizacion.interface";
import { ApiServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";

@Injectable({ providedIn: 'root' })
export class OrganizacionServicio implements IServicioApi<IOrganizacion> {
    private readonly api = inject(ApiServicio);
    private readonly urlBase: string = 'organizaciones';

    async crear(entidad: IOrganizacion): Promise<IOrganizacion> {
        throw new Error("Method not implemented.");
    }

    async actualizar(entidad: IOrganizacion): Promise<IOrganizacion> {
        throw new Error("Method not implemented.");
    }

    async obtener(id: number): Promise<IOrganizacion> {
        return await firstValueFrom(this.api.get<IOrganizacion>(`${this.urlBase}/${id}`));
    }   

    async eliminar(id: number): Promise<void> {
        throw new Error("Method not implemented.");
    }

    async listar(): Promise<IOrganizacion[]> {
        throw new Error("Method not implemented.");
    }

    async obtenerParaSelector(): Promise<IOrganizacionSelector[]> {
        return await firstValueFrom(this.api.get<IOrganizacionSelector[]>(`${this.urlBase}/selector`));
    }

    async obtenerPorUsuario(): Promise<IOrganizacionSelector[]> {
        return await firstValueFrom(this.api.get<IOrganizacionSelector[]>(`${this.urlBase}/por-usuario`));
    }
}
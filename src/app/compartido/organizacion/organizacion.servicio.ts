import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { IServicioApi } from "@nucleo/interfaces";
import { IOrganizacion, IOrganizacionSelector } from "./organizacion.interface";
import { ApiServicio } from "@nucleo/servicios";
import { SILENCIAR_ERRORES } from "@nucleo/interceptores/errores.contexto";
import { SILENCIAR_CARGA } from "@nucleo/interceptores/cargando.contexto";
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
        const contexto = new HttpContext().set(SILENCIAR_ERRORES, true).set(SILENCIAR_CARGA, true);
        return await firstValueFrom(this.api.get<IOrganizacionSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }

    async obtenerPorUsuario(): Promise<IOrganizacionSelector[]> {
        const contexto = new HttpContext().set(SILENCIAR_ERRORES, true).set(SILENCIAR_CARGA, true);
        return await firstValueFrom(this.api.get<IOrganizacionSelector[]>(`${this.urlBase}/por-usuario`, undefined, contexto));
    }
}
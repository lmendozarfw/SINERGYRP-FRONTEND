import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarUnidadNegocio, ICrearUnidadNegocio, IUnidadNegocioRegistro, IUnidadNegocioSelector } from "../modelos/unidad-negocio.interface";

@Injectable({ providedIn: 'root' })
export class UnidadNegocioServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'unidades-negocio';

    async crear(datos: ICrearUnidadNegocio): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(id: number, datos: IActualizarUnidadNegocio): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${id}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IUnidadNegocioRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<IUnidadNegocioRegistro>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<IUnidadNegocioSelector[]> {
        return await  firstValueFrom(this.api.get<IUnidadNegocioSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete(`${this.urlBase}/${id}`));
    }
}

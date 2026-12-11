import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarEstado, ICrearEstado, IEstadoRegistro, IEstadoSelector } from "../modelos/estado.interface";

@Injectable({ providedIn: 'root' })
export class EstadoServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'estados';

    async crear(datos: ICrearEstado): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(id: number, datos: IActualizarEstado): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${id}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IEstadoRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<IEstadoRegistro>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(paisId?: number, contexto?: HttpContext): Promise<IEstadoSelector[]> {
        const params = paisId ? { paisId } : undefined;
        return await firstValueFrom(this.api.get<IEstadoSelector[]>(`${this.urlBase}/selector`, params, contexto));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${id}`));
    }
}

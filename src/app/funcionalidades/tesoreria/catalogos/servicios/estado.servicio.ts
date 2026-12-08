import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarEstado, ICrearEstado, IEstadoRegistro } from "../modelos/estado.interface";

export interface IEstadoSelector {
    value: number;
    label: string;
}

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

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IEstadoRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<IEstadoRegistro>>(`${this.urlBase}`, { pagina, registros }));
    }

    async obtenerParaSelector(): Promise<IEstadoSelector[]> {
        return await firstValueFrom(this.api.get<IEstadoSelector[]>(`${this.urlBase}/selector`));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${id}`));
    }
}

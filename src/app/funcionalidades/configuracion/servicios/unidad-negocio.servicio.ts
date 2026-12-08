import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarUnidadNegocio, ICrearUnidadNegocio, IUnidadNegocioRegistro } from "../modelos/unidad-negocio.interface";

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

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IUnidadNegocioRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<IUnidadNegocioRegistro>>(`${this.urlBase}`, { pagina, registros }));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete(`${this.urlBase}/${id}`));
    }
}

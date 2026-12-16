import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarTipoIva, ICrearTipoIva, ITipoIva, ITipoIvaSelector } from "../modelos/tipo-iva.interface";

@Injectable({ providedIn: 'root' })
export class TipoIvaServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'tipos-iva';

    async crear(datos: ICrearTipoIva): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(idTipoIva: number, datos: IActualizarTipoIva): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${idTipoIva}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<ITipoIva>> {
        return await firstValueFrom(this.api.get<IPaginacion<ITipoIva>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async eliminar(idTipoIva: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${idTipoIva}`));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<ITipoIvaSelector[]> {
        return await firstValueFrom(this.api.get<ITipoIvaSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }
}

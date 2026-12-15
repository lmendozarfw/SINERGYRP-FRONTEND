import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarTipoCambio, ICrearTipoCambio, ITipoCambio, ITipoCambioSelector } from "../modelos/tipo-cambio.interface";

@Injectable({ providedIn: 'root' })
export class TipoCambioServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'tipos-cambio';

    async crear(datos: ICrearTipoCambio): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(idTipoCambio: number, datos: IActualizarTipoCambio): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${idTipoCambio}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<ITipoCambio>> {
        return await firstValueFrom(this.api.get<IPaginacion<ITipoCambio>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<ITipoCambioSelector[]> {
        return await firstValueFrom(this.api.get<ITipoCambioSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }

    async eliminar(idTipoCambio: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${idTipoCambio}`));
    }
}

import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { IActualizarMoneda, ICrearMoneda, IMoneda, IMonedaSelector } from "../modelos/moneda.interface";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";

@Injectable({ providedIn: 'root' })
export class MonedaServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'monedas';
    constructor() {}

    async crear(datos: ICrearMoneda): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(idMoneda: number, datos: IActualizarMoneda): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${idMoneda}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IMoneda>> {
        return await firstValueFrom(this.api.get<IPaginacion<IMoneda>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<IMonedaSelector[]> {
        return await firstValueFrom(this.api.get<IMonedaSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }

    async eliminar(idMoneda: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${idMoneda}`));
    }
}
import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { IActualizarMoneda, ICrearMoneda, IMoneda } from "../modelos/moneda.interface";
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

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IMoneda>> {
        return await firstValueFrom(this.api.get<IPaginacion<IMoneda>>(`${this.urlBase}`, { pagina, registros }));
    }

    async eliminar(idMoneda: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${idMoneda}`));
    }
}
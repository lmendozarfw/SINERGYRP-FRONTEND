import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { ICrearMoneda, IMoneda } from "../modelos/moneda.interface";
import { firstValueFrom } from "rxjs";

@Injectable({ providedIn: 'root' })
export class MonedaServicio {
    private readonly api = inject(ApiServicio);

    constructor() {}

    async crear(datos: ICrearMoneda): Promise<number> {
        return await firstValueFrom(this.api.post<number>('monedas', datos));
    }

    async obtenerTodo(): Promise<IMoneda[]> {
        return await firstValueFrom(this.api.get<IMoneda[]>('monedas'));
    }
}
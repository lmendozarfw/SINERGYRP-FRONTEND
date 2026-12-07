import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios";
import { IActualizarPais, ICrearPais, IPais } from "../modelos/pais.interface";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";

@Injectable({providedIn: 'root'})
export class PaisServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'paises';
    constructor() {}

    async crear(datos: ICrearPais): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(idPais: number, datos: IActualizarPais): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${idPais}`, datos));
    }

    async obtenerTodo(): Promise<IPaginacion<IPais>> {
        return await firstValueFrom(this.api.get<IPaginacion<IPais>>(`${this.urlBase}`));
    }

    async eliminar(idPais: number): Promise<number> {
        return await firstValueFrom(this.api.delete(`${this.urlBase}/${idPais}`));
    }
}
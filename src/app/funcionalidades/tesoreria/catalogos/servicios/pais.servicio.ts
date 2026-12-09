import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios";
import { IActualizarPais, ICrearPais, IPais, IPaisSelector } from "../modelos/pais.interface";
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

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IPais>> {
        return await firstValueFrom(this.api.get<IPaginacion<IPais>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<IPaisSelector[]> {
        return await firstValueFrom(this.api.get<IPaisSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }

    async eliminar(idPais: number): Promise<number> {
        return await firstValueFrom(this.api.delete(`${this.urlBase}/${idPais}`));
    }
}
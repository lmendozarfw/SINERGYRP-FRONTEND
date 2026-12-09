import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarSerieFolio, ICrearSerieFolio, ISerieFolio, ISerieFolioRegistro, ISerieFolioSelector } from "@funcionalidades/tesoreria/cxc/modelos/serie-folio-documento.interface";

@Injectable({ providedIn: 'root' })
export class SerieFolioServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'series-folios';

    async crear(datos: ICrearSerieFolio): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(id: number, datos: IActualizarSerieFolio): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${id}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<ISerieFolioRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<ISerieFolioRegistro>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<ISerieFolioSelector[]> {
        return await firstValueFrom(this.api.get<ISerieFolioSelector[]>(`${this.urlBase}`, undefined, contexto));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete(`${this.urlBase}/${id}`));
    }
}

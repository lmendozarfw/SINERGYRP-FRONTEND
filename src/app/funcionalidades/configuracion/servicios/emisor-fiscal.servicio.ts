import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarEmisorFiscal, ICrearEmisorFiscal, IEmisorFiscalRegistro } from "../modelos/emisor-fiscal.interface";

@Injectable({ providedIn: 'root' })
export class EmisorFiscalServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'emisores-fiscales';

    async crear(datos: ICrearEmisorFiscal): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(id: number, datos: IActualizarEmisorFiscal): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${id}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IEmisorFiscalRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<IEmisorFiscalRegistro>>(`${this.urlBase}`, { pagina, registros }));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete(`${this.urlBase}/${id}`));
    }
}

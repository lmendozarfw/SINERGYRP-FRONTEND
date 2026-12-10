import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { IClienteRegistro, IClienteSeccionGeneral, IClienteTabla } from "../modelos";
import { HttpContext } from "@angular/common/http";
import { IPaginacion } from "@nucleo/interfaces";

@Injectable({ providedIn: 'root' })
export class ClienteServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'clientes';

    public async crear(datos: IClienteSeccionGeneral): Promise<any> {
        return await firstValueFrom(this.api.post(`${this.urlBase}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IClienteTabla>> {
        return await firstValueFrom(this.api.get<IPaginacion<IClienteTabla>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerPorId(id: number): Promise<IClienteRegistro> {
        return await firstValueFrom(this.api.get<IClienteRegistro>(`${this.urlBase}/${id}`));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${id}`));
    }
}
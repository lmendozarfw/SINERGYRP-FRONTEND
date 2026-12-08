import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IActualizarMunicipio, ICrearMunicipio, IMunicipioRegistro } from "../modelos/municipio.interface";

@Injectable({ providedIn: 'root' })
export class MunicipioServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'municipios';

    async crear(datos: ICrearMunicipio): Promise<number> {
        return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
    }

    async actualizar(id: number, datos: IActualizarMunicipio): Promise<number> {
        return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${id}`, datos));
    }

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IMunicipioRegistro>> {
        return await firstValueFrom(this.api.get<IPaginacion<IMunicipioRegistro>>(`${this.urlBase}`, { pagina, registros }));
    }

    async eliminar(id: number): Promise<number> {
        return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${id}`));
    }
}

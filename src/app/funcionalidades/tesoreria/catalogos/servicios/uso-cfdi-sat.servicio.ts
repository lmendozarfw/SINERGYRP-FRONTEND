import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IUsoCfdiSat, IUsoCfdiSatSelector } from "../modelos/uso-cfdi-sat.interface";

@Injectable({ providedIn: 'root' })
export class UsoCfdiSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'catalogos-sat/usos-cfdi';

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IUsoCfdiSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IUsoCfdiSat>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }

    async obtenerParaSelector(contexto?: HttpContext): Promise<IUsoCfdiSatSelector[]> {
        return await firstValueFrom(this.api.get<IUsoCfdiSatSelector[]>(`${this.urlBase}/selector`, undefined, contexto));
    }
}

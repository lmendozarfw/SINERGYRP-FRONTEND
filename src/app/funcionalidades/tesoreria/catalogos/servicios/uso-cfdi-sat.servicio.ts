import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IUsoCfdiSat } from "../modelos/uso-cfdi-sat.interface";

@Injectable({ providedIn: 'root' })
export class UsoCfdiSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'usos-cfdi-sat';

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IUsoCfdiSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IUsoCfdiSat>>(`${this.urlBase}`, { pagina, registros }));
    }
}

import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IRegimenFiscalSat } from "../modelos/regimen-fiscal-sat.interface";

@Injectable({ providedIn: 'root' })
export class RegimenFiscalSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'regimenes-fiscales-sat';

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IRegimenFiscalSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IRegimenFiscalSat>>(`${this.urlBase}`, { pagina, registros }));
    }
}

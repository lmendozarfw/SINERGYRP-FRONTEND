import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IFormaPagoSat } from "../modelos/forma-pago-sat.interface";

@Injectable({ providedIn: 'root' })
export class FormaPagoSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'formas-pago-sat';

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IFormaPagoSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IFormaPagoSat>>(`${this.urlBase}`, { pagina, registros }));
    }
}

import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IFormaPagoSat } from "../modelos/forma-pago-sat.interface";

@Injectable({ providedIn: 'root' })
export class FormaPagoSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'formas-pago-sat';

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IFormaPagoSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IFormaPagoSat>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }
}

import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IMetodoPagoSat } from "../modelos/metodo-pago-sat.interface";

@Injectable({ providedIn: 'root' })
export class MetodoPagoSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'metodos-pago-sat';

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IMetodoPagoSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IMetodoPagoSat>>(`${this.urlBase}`, { pagina, registros }));
    }
}

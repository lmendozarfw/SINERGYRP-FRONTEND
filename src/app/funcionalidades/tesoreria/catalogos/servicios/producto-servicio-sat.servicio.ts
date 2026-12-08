import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IProductoServicioSat } from "../modelos/producto-servicio-sat.interface";

@Injectable({ providedIn: 'root' })
export class ProductoServicioSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'productos-servicios-sat';

    async obtenerTodo(pagina = 1, registros = 10): Promise<IPaginacion<IProductoServicioSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IProductoServicioSat>>(`${this.urlBase}`, { pagina, registros }));
    }
}

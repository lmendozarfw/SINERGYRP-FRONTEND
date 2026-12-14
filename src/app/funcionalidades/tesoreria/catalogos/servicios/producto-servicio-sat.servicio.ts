import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { IPaginacion } from "@nucleo/interfaces";
import { IProductoServicioSat } from "../modelos/producto-servicio-sat.interface";

@Injectable({ providedIn: 'root' })
export class ProductoServicioSatServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'catalogos-sat/productos-servicios';

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IProductoServicioSat>> {
        return await firstValueFrom(this.api.get<IPaginacion<IProductoServicioSat>>(`${this.urlBase}`, { pagina, registros }, contexto));
    }
}

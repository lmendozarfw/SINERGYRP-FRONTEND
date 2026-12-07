import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom, Observable } from "rxjs";
import { InicioSesionComando } from "../casos-uso/inicio-sesion.caso-uso";
import { ITokenAccesoRespuesta, IYo } from "../modelos/auth";

@Injectable({ providedIn: 'root' })
export class AutenticacionServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'autenticacion';

    async iniciarSesion(request: InicioSesionComando): Promise<ITokenAccesoRespuesta> {
        return await firstValueFrom(this.api.post(`${this.urlBase}/inicio-sesion`, request));
    }

    async yo(): Promise<IYo> {
        return await firstValueFrom(this.api.get(`${this.urlBase}/yo`));
    }

    renovarTokenAcceso(): Observable<ITokenAccesoRespuesta> {
        return this.api.post(`${this.urlBase}/renovar-acceso`, void 0);
    }

    async cerrarSesion(): Promise<boolean> {
        return await firstValueFrom(this.api.post(`${this.urlBase}/cerrar-sesion`, void 0));
    }
}

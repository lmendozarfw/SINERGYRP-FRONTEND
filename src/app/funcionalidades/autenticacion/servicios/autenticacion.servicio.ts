import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom } from "rxjs";
import { InicioSesionComando } from "../casos-uso/inicio-sesion.caso-uso";
import { IInicioSesionRespuesta, IYo } from "../modelos/auth";

@Injectable({ providedIn: 'root' })
export class AutenticacionServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'autenticacion';

    async iniciarSesion(request: InicioSesionComando): Promise<IInicioSesionRespuesta> {
        return await firstValueFrom(this.api.post(`${this.urlBase}/inicio-sesion`, request));
    }

    async yo(): Promise<IYo> {
        return await firstValueFrom(this.api.get(`${this.urlBase}/yo`));
    }
}

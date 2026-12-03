import { inject, Injectable } from "@angular/core";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { firstValueFrom, Observable } from "rxjs";
import { InicioSesionComando } from "../casos-uso/inicio-sesion.caso-uso";
import { IInicioSesionRespuesta, IMiInformacion } from "../modelos/auth";

@Injectable({ providedIn: 'root' })
export class AutenticacionServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'auth';

    async iniciarSesion(request: InicioSesionComando): Promise<IInicioSesionRespuesta> {
        return await firstValueFrom(this.api.post(`${this.urlBase}/login`, request));
    }

    async yo(): Promise<IMiInformacion> {
        return await firstValueFrom(this.api.get(`${this.urlBase}/yo`));
    }
}

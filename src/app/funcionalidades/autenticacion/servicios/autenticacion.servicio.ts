import { inject, Injectable } from "@angular/core";
import { HttpContext } from "@angular/common/http";
import { ApiServicio } from "@nucleo/servicios/api.servicio";
import { SILENCIAR_ERRORES } from "@nucleo/interceptores/errores.contexto";
import { SILENCIAR_CARGA } from "@nucleo/interceptores/cargando.contexto";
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
        const contexto = new HttpContext().set(SILENCIAR_ERRORES, true).set(SILENCIAR_CARGA, true);
        return await firstValueFrom(this.api.get(`${this.urlBase}/yo`, undefined, contexto));
    }

    renovarTokenAcceso(): Observable<ITokenAccesoRespuesta> {
        return this.api.post(`${this.urlBase}/renovar-acceso`, void 0);
    }

    async cerrarSesion(): Promise<boolean> {
        return await firstValueFrom(this.api.post(`${this.urlBase}/cerrar-sesion`, void 0));
    }
}

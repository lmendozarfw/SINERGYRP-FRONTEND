import { inject, Injector } from "@angular/core";
import { IslaNotificacionesServicio } from "../isla-notificaciones/isla-notificaciones.servicio";
import { DialogoConfirmacionServicio } from "../confirmacion/confirmacion.servicio";
import { MensajeCargaServicio } from "../mensaje-carga/mensaje-carga.servicio";

export class CatalogoBase {
    protected readonly isla = inject(IslaNotificacionesServicio);
    protected readonly confirmacion = inject(DialogoConfirmacionServicio);
    protected readonly mensajeCarga = inject(MensajeCargaServicio);
    protected readonly injector = inject(Injector);
}
import { Component, inject } from "@angular/core";
import { MensajeCargaServicio } from "./mensaje-carga.servicio";

@Component({
    selector: 'app-mensaje-carga',
    template: `
        @if (servicio.visible()) {
        <div class="fixed left-0 top-0 w-full h-full bg-ds-canvas/70 z-100 flex justify-center items-center">
            <div class="bg-ds-loading-canvas p-4 rounded-ds-card flex items-center gap-2">
                <img [src]="'assets/iconos/' + servicio.temporadaActual()?.icono" alt="" class="w-10">
                <p class="text-sm text-ds-on-primary">Cargando...</p>
            </div>
        </div>
        }
    `,
    styles: [`
        :host {
            display: block;
        }    
    `],
    imports: []
})
export class MensajeCargaComponente {
    protected servicio = inject(MensajeCargaServicio);
    constructor() { }
}
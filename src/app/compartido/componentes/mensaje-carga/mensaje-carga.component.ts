import { Component, inject } from "@angular/core";
import { MensajeCargaServicio } from "./mensaje-carga.servicio";

@Component({
    selector: 'app-mensaje-carga',
    template: `
        @if (servicio.visible()) {
        <div class="fixed inset-0 z-100 flex items-center justify-center bg-ds-canvas/55 backdrop-blur-[2px]" role="status" aria-live="polite">
            <div class="carga-card flex items-center gap-4 rounded-[20px] border border-white/15 bg-ds-loading-canvas/95 px-5 py-4 shadow-[0_12px_40px_rgba(0,0,0,0.14)]">
                <div class="relative flex h-14 w-14 shrink-0 items-center justify-center">
                    <span class="carga-halo absolute inset-0 rounded-full"></span>
                    <span class="carga-anillo absolute inset-[3px] rounded-full"></span>
                    <img
                        [src]="'assets/iconos/' + servicio.temporadaActual()?.icono"
                        [alt]="servicio.temporadaActual()?.nombre ?? 'Cargando'"
                        class="carga-icono relative h-11 w-11 object-contain"
                    >
                </div>
                <div class="min-w-0">
                    <p class="text-sm font-medium tracking-[0.01em] text-ds-on-primary">Cargando...</p>
                    @if (servicio.temporadaActual()?.nombre; as nombre) {
                        <p class="mt-0.5 text-[10px] font-medium uppercase tracking-[0.22em] text-ds-on-primary/55">{{ nombre }}</p>
                    }
                </div>
            </div>
        </div>
        }
    `,
    styles: [`
        :host {
            display: block;
        }

        .carga-card {
            animation: carga-aparecer 180ms ease-out;
        }

        .carga-halo {
            background: radial-gradient(circle, rgba(255, 255, 255, 0.55) 0%, rgba(255, 255, 255, 0.12) 42%, transparent 72%);
            filter: blur(1px);
            animation: carga-respiro 2.8s ease-in-out infinite;
        }

        .carga-anillo {
            border: 1px solid rgba(255, 255, 255, 0.18);
            background: rgba(255, 255, 255, 0.06);
        }

        .carga-icono {
            filter: drop-shadow(0 4px 10px rgba(0, 0, 0, 0.18)) drop-shadow(0 0 10px rgba(255, 255, 255, 0.18));
            animation: carga-flotar 3.2s ease-in-out infinite;
        }

        @keyframes carga-aparecer {
            from {
                opacity: 0;
                transform: translateY(4px) scale(0.98);
            }
            to {
                opacity: 1;
                transform: translateY(0) scale(1);
            }
        }

        @keyframes carga-flotar {
            0%, 100% {
                transform: translateY(0) scale(1);
            }
            50% {
                transform: translateY(-2px) scale(1.03);
            }
        }

        @keyframes carga-respiro {
            0%, 100% {
                transform: scale(0.94);
                opacity: 0.75;
            }
            50% {
                transform: scale(1.06);
                opacity: 1;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            .carga-card,
            .carga-halo,
            .carga-icono {
                animation: none;
            }
        }
    `],
    imports: []
})
export class MensajeCargaComponente {
    protected servicio = inject(MensajeCargaServicio);
}
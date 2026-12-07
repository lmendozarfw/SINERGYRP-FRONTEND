
import { Injectable, signal, WritableSignal } from "@angular/core";

interface ITemporada {
    icono: string;
    nombre: string;
    inicia: Date;
    termina: Date;
}

const TEMPORADAS: Record<string, ITemporada> = {
    primavera: {
        icono: 'florecita-primavera-loading.svg',
        nombre: 'Primavera',
        inicia: new Date('2026-03-20T00:00:00'),
        termina: new Date('2026-06-20T23:59:59')
    },
    verano: {
        icono: 'sol-verano-loading.svg',
        nombre: 'Verano',
        inicia: new Date('2026-06-21T00:00:00'),
        termina: new Date('2026-09-22T23:59:59')
    },
    septiembre: {
        icono: 'fantasmita-loading.svg',
        nombre: 'Otoño',
        inicia: new Date('2026-09-23T00:00:00'),
        termina: new Date('2026-12-20T23:59:59')
    },
    otono: {
        icono: 'fantasmita-loading.svg',
        nombre: 'Otoño',
        inicia: new Date('2026-09-23T00:00:00'),
        termina: new Date('2026-12-20T23:59:59')
    },
    invierno: {
        icono: 'muneco-nieve-loading.svg',
        nombre: 'Invierno',
        inicia: new Date('2026-12-21T00:00:00'),
        termina: new Date('2027-03-19T23:59:59')
    },
    defecto: {
        icono: 'muneco-nieve-loading.svg',
        nombre: 'Invierno',
        inicia: new Date('2026-12-21T00:00:00'),
        termina: new Date('2027-03-19T23:59:59')
    }
};

@Injectable({ providedIn: 'root' })
export class MensajeCargaServicio {

    private readonly _visible = signal(false);
    private readonly _temporadaActual = signal<ITemporada | null>(null);

    readonly visible = this._visible.asReadonly();
    readonly temporadaActual = this._temporadaActual.asReadonly();

    mostrar(): void {
        if (this.visible()) {
            return;
        }

        this._temporadaActual.set(this.obtenerTemporadaActual());
        this._visible.set(true);
    }

    private obtenerTemporadaActual(): ITemporada {
        const fechaActual = new Date().getTime();

        return Object.values(TEMPORADAS).find(temporada =>
            fechaActual >= temporada.inicia.getTime() &&
            fechaActual <= temporada.termina.getTime()
        ) ?? TEMPORADAS['defecto'];
    }

    cerrar(): void {
        if (!this.visible()) {
            return;
        }

        setTimeout(() => {
            this._visible.set(false);
        }, 500);
    }
}

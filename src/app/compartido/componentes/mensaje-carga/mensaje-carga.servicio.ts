
import { Injectable, signal } from "@angular/core";

interface IMarcaTiempo {
    mes: number;
    dia: number;
    hora: number;
    minuto: number;
    segundo: number;
}

interface ITemporada {
    icono: string;
    nombre: string;
    inicia: IMarcaTiempo;
    termina: IMarcaTiempo;
}

const TEMPORADAS: Record<string, ITemporada> = {
    primavera: {
        icono: 'florecita-primavera-loading.svg',
        nombre: 'Primavera',
        inicia: { mes: 3, dia: 20, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 6, dia: 20, hora: 23, minuto: 59, segundo: 59 }
    },
    verano: {
        icono: 'sol-verano-loading.svg',
        nombre: 'Verano',
        inicia: { mes: 6, dia: 21, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 9, dia: 22, hora: 23, minuto: 59, segundo: 59 }
    },
    otono: {
        icono: 'fantasmita-loading.svg',
        nombre: 'Otoño',
        inicia: { mes: 9, dia: 23, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 12, dia: 20, hora: 23, minuto: 59, segundo: 59 }
    },
    invierno: {
        icono: 'muneco-nieve-loading.svg',
        nombre: 'Invierno',
        inicia: { mes: 12, dia: 21, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 3, dia: 19, hora: 23, minuto: 59, segundo: 59 }
    },
    defecto: {
        icono: 'muneco-nieve-loading.svg',
        nombre: 'Invierno',
        inicia: { mes: 12, dia: 21, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 3, dia: 19, hora: 23, minuto: 59, segundo: 59 }
    }
};

const RETARDO_MOSTRAR_MS = 150;
const TIEMPO_MINIMO_MS = 400;

@Injectable({ providedIn: 'root' })
export class MensajeCargaServicio {

    private readonly _visible = signal(false);
    private readonly _temporadaActual = signal<ITemporada | null>(null);

    private _pendientes = 0;
    private _timerMostrar?: ReturnType<typeof setTimeout>;
    private _timerOcultar?: ReturnType<typeof setTimeout>;
    private _mostradoEn = 0;

    readonly visible = this._visible.asReadonly();
    readonly temporadaActual = this._temporadaActual.asReadonly();

    mostrar(): void {
        this._pendientes++;

        if (this._timerOcultar) {
            clearTimeout(this._timerOcultar);
            this._timerOcultar = undefined;
        }

        if (this._visible() || this._timerMostrar) {
            return;
        }

        this._timerMostrar = setTimeout(() => {
            this._timerMostrar = undefined;
            if (this._pendientes <= 0) {
                return;
            }

            this._temporadaActual.set(this.obtenerTemporadaActual());
            this._mostradoEn = Date.now();
            this._visible.set(true);
        }, RETARDO_MOSTRAR_MS);
    }

    private obtenerTemporadaActual(): ITemporada {
        const ahora = new Date();
        const actual = this.clave({
            mes: ahora.getMonth() + 1,
            dia: ahora.getDate(),
            hora: ahora.getHours(),
            minuto: ahora.getMinutes(),
            segundo: ahora.getSeconds()
        });

        return Object.values(TEMPORADAS).find((temporada) => this.estaEnRango(actual, temporada)) ?? TEMPORADAS['defecto'];
    }

    private estaEnRango(actual: number, temporada: ITemporada): boolean {
        const inicio = this.clave(temporada.inicia);
        const fin = this.clave(temporada.termina);
        if (inicio <= fin) {
            return actual >= inicio && actual <= fin;
        }
        return actual >= inicio || actual <= fin;
    }

    private clave(marca: IMarcaTiempo): number {
        return (((((marca.mes * 100 + marca.dia) * 100) + marca.hora) * 100 + marca.minuto) * 100 + marca.segundo);
    }

    cerrar(): void {
        this._pendientes = Math.max(0, this._pendientes - 1);

        if (this._pendientes > 0) {
            return;
        }

        if (this._timerMostrar) {
            clearTimeout(this._timerMostrar);
            this._timerMostrar = undefined;
        }

        if (!this._visible()) {
            return;
        }

        const transcurrido = Date.now() - this._mostradoEn;
        const restante = Math.max(0, TIEMPO_MINIMO_MS - transcurrido);

        if (this._timerOcultar) {
            clearTimeout(this._timerOcultar);
        }

        this._timerOcultar = setTimeout(() => {
            this._timerOcultar = undefined;
            if (this._pendientes <= 0) {
                this._visible.set(false);
            }
        }, restante);
    }
}

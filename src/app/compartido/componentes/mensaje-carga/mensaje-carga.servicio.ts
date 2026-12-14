
import { Injectable, signal } from "@angular/core";

interface IMarcaTiempo {
    mes: number;
    dia: number;
    hora: number;
    minuto: number;
    segundo: number;
}

interface ITemaCarga {
    icono: string;
    nombre: string;
    inicia: IMarcaTiempo;
    termina: IMarcaTiempo;
}

const TEMAS_CARGA: ITemaCarga[] = [
    {
        icono: 'dia-reyes-loading.svg',
        nombre: 'Magia de Reyes',
        inicia: { mes: 1, dia: 5, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 1, dia: 7, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'corazon-loading.svg',
        nombre: 'Con todo el corazón',
        inicia: { mes: 2, dia: 12, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 2, dia: 14, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'dia-muertosloading.svg',
        nombre: 'Con cariño y recuerdo',
        inicia: { mes: 11, dia: 1, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 11, dia: 2, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'fusil-revolucion-loading.svg',
        nombre: 'Fuerza y orgullo',
        inicia: { mes: 11, dia: 18, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 11, dia: 20, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'campana-patria-loading.svg',
        nombre: '¡Viva México!',
        inicia: { mes: 9, dia: 1, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 9, dia: 30, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'halloween-loading.svg',
        nombre: 'Dulce o truco',
        inicia: { mes: 10, dia: 1, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 10, dia: 31, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'florecita-primavera-loading.svg',
        nombre: 'Todo florece',
        inicia: { mes: 3, dia: 20, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 6, dia: 20, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'sol-verano-loading.svg',
        nombre: 'Sol y energía',
        inicia: { mes: 6, dia: 21, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 8, dia: 31, hora: 23, minuto: 59, segundo: 59 }
    },
    {
        icono: 'navidad-loading.svg',
        nombre: 'Felices fiestas',
        inicia: { mes: 11, dia: 3, hora: 0, minuto: 0, segundo: 0 },
        termina: { mes: 3, dia: 19, hora: 23, minuto: 59, segundo: 59 }
    }
];

const TEMA_DEFECTO: ITemaCarga = {
    icono: 'florecita-primavera-loading.svg',
    nombre: 'Un momento',
    inicia: { mes: 1, dia: 1, hora: 0, minuto: 0, segundo: 0 },
    termina: { mes: 12, dia: 31, hora: 23, minuto: 59, segundo: 59 }
};

const RETARDO_MOSTRAR_MS = 150;
const TIEMPO_MINIMO_MS = 400;

@Injectable({ providedIn: 'root' })
export class MensajeCargaServicio {

    private readonly _visible = signal(false);
    private readonly _temporadaActual = signal<ITemaCarga | null>(null);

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

    private obtenerTemporadaActual(): ITemaCarga {
        const ahora = new Date();
        const actual = this.clave({
            mes: ahora.getMonth() + 1,
            dia: ahora.getDate(),
            hora: ahora.getHours(),
            minuto: ahora.getMinutes(),
            segundo: ahora.getSeconds()
        });

        return TEMAS_CARGA.find((tema) => this.estaEnRango(actual, tema)) ?? TEMA_DEFECTO;
    }

    private estaEnRango(actual: number, tema: ITemaCarga): boolean {
        const inicio = this.clave(tema.inicia);
        const fin = this.clave(tema.termina);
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

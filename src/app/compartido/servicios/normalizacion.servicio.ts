import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NormalizacionServicio {
    normalizarFecha(valor: Date | string | null | undefined): Date | null {
        if (!valor) return null;
        if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
        const fecha = new Date(valor);
        return Number.isNaN(fecha.getTime()) ? null : fecha;
    }

    aNumero(valor: unknown): number | null {
        if (valor === null || valor === undefined || valor === '') return null;
        const numero = Number(valor);
        return Number.isFinite(numero) ? numero : null;
    }
}

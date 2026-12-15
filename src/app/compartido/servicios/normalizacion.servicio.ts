import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class NormalizacionServicio {
    normalizarFecha(valor: Date | string | null | undefined): Date | null {
        if (!valor) return null;
        if (valor instanceof Date) return Number.isNaN(valor.getTime()) ? null : valor;
        const texto = String(valor);
        const fecha = new Date(/^\d{4}-\d{2}-\d{2}$/.test(texto) ? `${texto}T00:00:00` : texto);
        return Number.isNaN(fecha.getTime()) ? null : fecha;
    }

    aFechaIso(valor: Date | string | null | undefined): string | null {
        const fecha = this.normalizarFecha(valor);
        if (!fecha) return null;
        const anio = fecha.getFullYear();
        const mes = String(fecha.getMonth() + 1).padStart(2, '0');
        const dia = String(fecha.getDate()).padStart(2, '0');
        return `${anio}-${mes}-${dia}`;
    }

    aNumero(valor: unknown): number | null {
        if (valor === null || valor === undefined || valor === '') return null;
        const numero = Number(valor);
        return Number.isFinite(numero) ? numero : null;
    }
}

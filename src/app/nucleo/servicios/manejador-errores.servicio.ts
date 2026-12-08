import { Injectable } from "@angular/core";
import { HttpErrorResponse } from "@angular/common/http";
import { IErrorRespuesta } from "@nucleo/interfaces/error-respuesta.interface";

@Injectable({ providedIn: 'root' })
export class ManejadorErroresServicio {

    interpretar(error: unknown): IErrorRespuesta {
        // if (error instanceof HttpErrorResponse) {
        //     if (this.esErrorRespuesta(error.error)) {
        //         return error.error;
        //     }
        //     if (this.esProblemDetails(error.error)) {
        //         return this.desdeProblemDetails(error.error, error.status);
        //     }
        //     return {
        //         exitoso: false,
        //         mensaje: error.status === 0 ? 'No fue posible conectar con el servidor.' : 'Ocurrio un error al procesar la solicitud.',
        //         codigo: error.status,
        //         errores: null,
        //         idSeguimiento: null
        //     }
        // }
        return {
            exitoso: false,
            mensaje: 'Ocurrio un error inesperado.',
            codigo: 0,
            errores: null,
            idSeguimiento: null
        }
    }

    private esErrorRespuesta(valor: unknown): valor is IErrorRespuesta {
        if (typeof valor !== 'object' || valor === null) {
            return false;
        }

        const respuesta = valor as Record<string, unknown>;

        return (
            respuesta['exitoso'] === false &&
            typeof respuesta['mensaje'] === 'string' &&
            typeof respuesta['codigo'] === 'number'
        );
    }

    private esProblemDetails(valor: unknown): valor is Record<string, unknown> {
        if (typeof valor !== 'object' || valor === null) {
            return false;
        }

        const respuesta = valor as Record<string, unknown>;
        return (
            typeof respuesta['status'] === 'number' ||
            typeof respuesta['title'] === 'string' ||
            typeof respuesta['detail'] === 'string'
        );
    }

    private desdeProblemDetails(valor: Record<string, unknown>, statusHttp: number): IErrorRespuesta {
        const status = typeof valor['status'] === 'number' ? valor['status'] : statusHttp;
        const title = typeof valor['title'] === 'string' ? valor['title'] : null;
        const detail = typeof valor['detail'] === 'string' ? valor['detail'] : null;
        const traceId = typeof valor['traceId'] === 'string' ? valor['traceId'] : null;

        return {
            exitoso: false,
            mensaje: title ?? detail ?? (status === 0 ? 'No fue posible conectar con el servidor.' : 'Ocurrio un error al procesar la solicitud.'),
            codigo: status,
            errores: this.extraerErrores(valor['errors']),
            idSeguimiento: traceId
        };
    }

    private extraerErrores(valor: unknown): string[] | null {
        if (!valor) {
            return null;
        }
        if (Array.isArray(valor)) {
            const mensajes = valor.filter((item): item is string => typeof item === 'string');
            return mensajes.length > 0 ? mensajes : null;
        }
        if (typeof valor === 'object') {
            const mensajes = Object.values(valor as Record<string, unknown>)
                .flatMap((item) => Array.isArray(item) ? item : [item])
                .filter((item): item is string => typeof item === 'string');
            return mensajes.length > 0 ? mensajes : null;
        }
        return null;
    }
}
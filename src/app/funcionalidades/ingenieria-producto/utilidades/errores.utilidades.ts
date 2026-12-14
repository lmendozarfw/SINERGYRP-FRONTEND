import { HttpErrorResponse } from '@angular/common/http';
import { ManejadorErroresServicio } from '@nucleo/servicios';

export function mensajeDeError(error: unknown, manejador: ManejadorErroresServicio): string {
  if (error instanceof Error && !(error instanceof HttpErrorResponse)) {
    return error.message;
  }
  return manejador.interpretar(error).mensaje;
}

import { Injectable, computed, signal } from '@angular/core';

export type TipoIsla = 'exito' | 'info' | 'advertencia' | 'error' | 'carga';

export interface AccionIsla {
  etiqueta: string;
  alHacerClic: () => void;
}

export interface OpcionesIsla {
  titulo?: string;
  mensaje?: string;
  tipo?: TipoIsla;
  duracion?: number;
  icono?: string;
  accion?: AccionIsla;
  cerrable?: boolean;
  autoCerrar?: boolean;
}

export type OpcionesCortasIsla = Omit<OpcionesIsla, 'tipo' | 'titulo' | 'mensaje'>;

export interface NotificacionIsla extends Required<Omit<OpcionesIsla, 'mensaje' | 'accion'>> {
  readonly id: number;
  readonly mensaje?: string;
  readonly accion?: AccionIsla;
}

const DURACIONES: Record<TipoIsla, number> = {
  exito: 4200,
  info: 4200,
  advertencia: 5600,
  error: 6800,
  carga: 0,
};

const ICONOS: Record<TipoIsla, string> = {
  exito: 'check-circle',
  info: 'info-circle',
  advertencia: 'exclamation-triangle',
  error: 'times-circle',
  carga: 'spinner',
};

@Injectable({ providedIn: 'root' })
export class IslaNotificacionesServicio {
  private readonly _cola = signal<NotificacionIsla[]>([]);
  private readonly _secuencia = signal(0);

  readonly cola = this._cola.asReadonly();
  readonly notificacionActual = computed<NotificacionIsla | null>(() => this._cola()[0] ?? null);

  mostrar(opciones: OpcionesIsla): number {
    const id = this._secuencia() + 1;
    this._secuencia.set(id);

    const tipo = opciones.tipo ?? 'info';

    // Por defecto los errores no se cierran solos; el resto sí.
    // Pasar `duracion` activa el autocierre salvo que `autoCerrar` sea false.
    const autoCerrar =
      opciones.autoCerrar ??
      (opciones.duracion !== undefined ? opciones.duracion > 0 : tipo !== 'error');

    const notificacion: NotificacionIsla = {
      id,
      tipo,
      titulo: opciones.titulo ?? '',
      mensaje: opciones.mensaje,
      autoCerrar,
      duracion: autoCerrar ? (opciones.duracion ?? DURACIONES[tipo]) : 0,
      icono: opciones.icono ?? ICONOS[tipo],
      accion: opciones.accion,
      cerrable: opciones.cerrable ?? true,
    };

    this._cola.update((cola) => [...cola, notificacion]);
    return id;
  }

  exito(titulo: string, mensaje?: string, opciones?: OpcionesCortasIsla): number {
    return this.mostrar({ ...opciones, tipo: 'exito', titulo, mensaje });
  }

  informacion(titulo: string, mensaje?: string, opciones?: OpcionesCortasIsla): number {
    return this.mostrar({ ...opciones, tipo: 'info', titulo, mensaje });
  }

  advertencia(titulo: string, mensaje?: string, opciones?: OpcionesCortasIsla): number {
    return this.mostrar({ ...opciones, tipo: 'advertencia', titulo, mensaje });
  }

  error(titulo: string, mensaje?: string, opciones?: OpcionesCortasIsla): number {
    return this.mostrar({ ...opciones, tipo: 'error', titulo, mensaje });
  }

  carga(titulo: string, mensaje?: string, opciones?: OpcionesCortasIsla): number {
    return this.mostrar({ ...opciones, tipo: 'carga', titulo, mensaje });
  }

  actualizar(id: number, opciones: OpcionesIsla): void {
    this._cola.update((cola) =>
      cola.map((notificacion) => {
        if (notificacion.id !== id) {
          return notificacion;
        }

        const tipo = opciones.tipo ?? notificacion.tipo;
        const cambioTipo = opciones.tipo !== undefined && opciones.tipo !== notificacion.tipo;

        const autoCerrar =
          opciones.autoCerrar ??
          (opciones.duracion !== undefined
            ? opciones.duracion > 0
            : cambioTipo
              ? tipo !== 'error'
              : notificacion.autoCerrar);

        return {
          ...notificacion,
          ...opciones,
          tipo,
          titulo: opciones.titulo ?? notificacion.titulo,
          autoCerrar,
          duracion: autoCerrar ? (opciones.duracion ?? DURACIONES[tipo]) : 0,
          icono: opciones.icono ?? ICONOS[tipo],
          cerrable: opciones.cerrable ?? notificacion.cerrable,
        };
      }),
    );
  }

  cerrar(id?: number): void {
    this._cola.update((cola) => {
      if (id === undefined) {
        return cola.slice(1);
      }
      return cola.filter((notificacion) => notificacion.id !== id);
    });
  }

  cerrarTodo(): void {
    this._cola.set([]);
  }
}

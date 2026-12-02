
import {
  Component,
  DestroyRef,
  effect,
  inject,
  signal,
} from '@angular/core';
import { IslaNotificacionesServicio, NotificacionIsla } from './isla-notificaciones.servicio';
import { PIcon } from '@primeicons/angular';

@Component({
  selector: 'app-isla-notificaciones',
  standalone: true,
  imports: [PIcon],
  templateUrl: './isla-notificaciones.componente.html',
  styleUrl: './isla-notificaciones.componente.scss',
})
export class IslaNotificacionesComponente {

  private readonly servicio = inject(IslaNotificacionesServicio);
  private readonly destroyRef = inject(DestroyRef);

  readonly notificacion = this.servicio.notificacionActual;

  readonly pausada = signal(false);
  readonly saliendo = signal(false);

  private temporizador?: ReturnType<typeof setTimeout>;
  private tiempoRestante = 0;
  private inicioTemporizador = 0;
  private idActual: number | null = null;
  private cerrando = false;

  constructor() {

    effect(() => {

      const actual = this.notificacion();

      const id = actual?.id ?? null;
      const duracion = actual?.duracion ?? 0;

      // Evitar conservar temporizadores anteriores.
      this.limpiarTemporizador();

      this.idActual = id;
      this.cerrando = false;

      this.pausada.set(false);
      this.saliendo.set(false);

      if (!actual || duracion <= 0 || actual.tipo === 'carga') {
        return;
      }

      this.tiempoRestante = duracion;

      this.iniciarTemporizador(id!, duracion);
    });

    this.destroyRef.onDestroy(() => {
      this.limpiarTemporizador();
    });
  }

  // --------------------------------------------------
  // Temporizador
  // --------------------------------------------------

  private iniciarTemporizador(id: number, duracion: number): void {

    this.limpiarTemporizador();

    this.tiempoRestante = duracion;
    this.inicioTemporizador = Date.now();

    this.temporizador = setTimeout(() => {
      this.cerrar(id);
    }, duracion);
  }

  private limpiarTemporizador(): void {

    if (this.temporizador) {
      clearTimeout(this.temporizador);
      this.temporizador = undefined;
    }
  }

  // --------------------------------------------------
  // Pausar y reanudar
  // --------------------------------------------------

  pausar(): void {

    const actual = this.notificacion();

    if (
      !actual ||
      actual.duracion <= 0 ||
      actual.tipo === 'carga' ||
      this.cerrando ||
      this.pausada()
    ) {
      return;
    }

    this.limpiarTemporizador();

    const transcurrido = Date.now() - this.inicioTemporizador;

    this.tiempoRestante = Math.max(
      0,
      this.tiempoRestante - transcurrido,
    );

    this.pausada.set(true);
  }

  reanudar(): void {

    if (!this.pausada() || this.cerrando) {
      return;
    }

    this.pausada.set(false);

    const id = this.idActual;

    if (id === null) {
      return;
    }

    this.iniciarTemporizador(id, this.tiempoRestante);
  }

  // --------------------------------------------------
  // Acciones
  // --------------------------------------------------

  obtenerIcono(tipo: string): string {

    switch (tipo) {
      case 'exito':
        return 'check';

      case 'info':
        return 'info-circle';

      case 'advertencia':
        return 'exclamation-triangle';

      case 'error':
        return 'times-circle';

      case 'carga':
        return 'spinner';

      default:
        return 'info-circle';
    }
  }

  ejecutarAccion(notificacion: NotificacionIsla): void {

    if (!notificacion.accion) {
      return;
    }

    notificacion.accion.alHacerClic();

    this.cerrar(notificacion.id);
  }

  cerrar(id?: number): void {

    if (this.cerrando) {
      return;
    }

    const idCerrar = id ?? this.idActual;

    if (idCerrar === null || idCerrar === undefined) {
      return;
    }

    this.cerrando = true;

    this.limpiarTemporizador();

    this.saliendo.set(true);

    // Esperar a que termine la animación de salida.
    setTimeout(() => {
      this.servicio.cerrar(idCerrar);
    }, 220);
  }

}

import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { ConfirmacionComponente } from './compartido/componentes/confirmacion/confirmacion.componente';
import { IslaNotificacionesComponente } from './compartido/componentes/isla-notificaciones/isla-notificaciones.componente';

@Component({
  imports: [RouterOutlet, Toast, ConfirmacionComponente, IslaNotificacionesComponente],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('SINERGYRP');
}

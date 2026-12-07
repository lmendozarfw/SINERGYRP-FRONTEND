import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { ConfirmacionComponente, IslaNotificacionesComponente } from '@compartido/componentes';
import { MensajeCargaComponente } from '@compartido/componentes/mensaje-carga/mensaje-carga.component';

@Component({
  imports: [RouterOutlet, Toast, ConfirmacionComponente, IslaNotificacionesComponente, MensajeCargaComponente],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('SINERGYRP');
}

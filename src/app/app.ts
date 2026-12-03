import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Toast } from 'primeng/toast';
import { ConfirmacionComponente, IslaNotificacionesComponente } from '@compartido/componentes';

@Component({
  imports: [RouterOutlet, Toast, ConfirmacionComponente, IslaNotificacionesComponente],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {
  protected readonly title = signal('SINERGYRP');
}

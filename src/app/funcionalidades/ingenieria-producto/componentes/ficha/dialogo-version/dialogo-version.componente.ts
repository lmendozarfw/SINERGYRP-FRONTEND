import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Textarea } from 'primeng/textarea';
import { EtiquetaFormularioComponente } from '@compartido/componentes';

export interface IDialogoVersion {
  titulo: string;
  mensaje: string;
  cambios: string[];
  conMotivo: boolean;
  textoAceptar: string;
}

@Component({
  selector: 'app-dialogo-version',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, ButtonDirective, Dialog, Textarea, EtiquetaFormularioComponente],
  templateUrl: './dialogo-version.componente.html',
})
export class DialogoVersionComponente {
  readonly dialogo = input<IDialogoVersion | null>(null);
  readonly procesando = input(false);

  readonly confirmar = output<string | null>();
  readonly cancelar = output<void>();

  protected readonly motivo = signal('');

  constructor() {
    effect(() => {
      if (this.dialogo()) {
        this.motivo.set('');
      }
    });
  }

  protected alCambiarVisible(visible: boolean): void {
    if (!visible) {
      this.cancelar.emit();
    }
  }

  protected alConfirmar(): void {
    this.confirmar.emit(this.dialogo()?.conMotivo ? this.motivo().trim() || null : null);
  }
}

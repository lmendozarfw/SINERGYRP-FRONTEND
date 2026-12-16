import { ChangeDetectionStrategy, Component, effect, input, output, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonDirective } from 'primeng/button';
import { Dialog } from 'primeng/dialog';
import { Textarea } from 'primeng/textarea';
import { EtiquetaFormularioComponente, AvisoInformativoComponente } from '@compartido/componentes';
import { IDialogoVersion } from '../../../modelos/version.interface';

@Component({
  selector: 'app-dialogo-version',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, FormsModule, ButtonDirective, Dialog, Textarea, EtiquetaFormularioComponente],
  templateUrl: './dialogo-version.componente.html',
})
export class DialogoVersionComponente {
  readonly dialogo = input<IDialogoVersion | null>(null);
  readonly procesando = input(false);

  readonly confirmar = output<string | null>();
  readonly cancelar = output<void>();

  protected readonly motivo = signal('');
  protected readonly intento = signal(false);

  constructor() {
    effect(() => {
      if (this.dialogo()) {
        this.motivo.set('');
        this.intento.set(false);
      }
    });
  }

  protected alCambiarVisible(visible: boolean): void {
    if (!visible) {
      this.cancelar.emit();
    }
  }

  protected alConfirmar(): void {
    this.intento.set(true);
    if (this.dialogo()?.motivoObligatorio && !this.motivo().trim()) {
      return;
    }
    this.confirmar.emit(this.dialogo()?.conMotivo ? this.motivo().trim() || null : null);
  }
}

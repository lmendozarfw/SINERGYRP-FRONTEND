import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { InputNumber } from 'primeng/inputnumber';
import { MAXIMO_EXISTENCIA_TALLA } from '../../../constantes/ingenieria-producto.constantes';
import { existenciaValida, totalExistencia } from '../../../utilidades/horma-molde.utilidades';
import { AvisoInformativoComponente } from '@compartido/componentes';

@Component({
  selector: 'app-existencias-horma-molde',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [AvisoInformativoComponente, FormsModule, InputNumber],
  templateUrl: './existencias-horma-molde.componente.html',
})
export class ExistenciasHormaMoldeComponente {
  readonly tallas = input.required<string[]>();
  readonly existencias = input.required<number[]>();
  readonly tallaBase = input<string | null>(null);
  readonly codigoCorrida = input<string | null>(null);
  readonly mostrarErrores = input(false);

  readonly cambiar = output<number[]>();

  protected readonly maximo = MAXIMO_EXISTENCIA_TALLA;
  protected readonly total = computed(() => totalExistencia(this.existencias()));
  protected readonly resumen = computed(() => {
    const corrida = this.codigoCorrida();
    return 'Total ' + this.total() + ' pares' + (corrida ? ' · corrida ' + corrida + ' · ' + this.tallas().length + ' tallas' : '');
  });

  protected valida(indice: number): boolean {
    return existenciaValida(this.existencias()[indice] ?? 0);
  }

  protected actualizar(indice: number, valor: number | null): void {
    this.cambiar.emit(this.existencias().map((actual, posicion) => (posicion === indice ? valor ?? 0 : actual)));
  }
}

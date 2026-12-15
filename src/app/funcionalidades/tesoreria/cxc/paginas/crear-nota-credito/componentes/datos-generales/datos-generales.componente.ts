import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CopiarTextoComponente, EtiquetaFormularioComponente } from '@compartido/componentes';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import { IClienteFacturaOption } from '@funcionalidades/tesoreria/cxc/modelos/factura-catalogos';
import { INotaCreditoFormulario } from '@funcionalidades/tesoreria/cxc/modelos/nota-credito-formulario.interface';
import { DatePicker } from 'primeng/datepicker';
import { InputNumber } from 'primeng/inputnumber';
import { Select } from 'primeng/select';
import { Textarea } from 'primeng/textarea';

@Component({
  selector: 'app-nota-credito-datos-generales',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CopiarTextoComponente,
    DatePicker,
    EtiquetaFormularioComponente,
    FormsModule,
    InputNumber,
    Select,
    Textarea,
  ],
  templateUrl: './datos-generales.componente.html',
})
export class NotaCreditoDatosGeneralesComponente {
  readonly datos = input.required<INotaCreditoFormulario>();
  readonly clientes = input.required<IClienteFacturaOption[]>();
  readonly opcionesConceptoMovimiento = input.required<IOpcionSelector[]>();
  readonly opcionesMoneda = input.required<IOpcionSelector[]>();

  readonly clienteChange = output<string>();
  readonly conceptoMovimientoChange = output<string>();
  readonly monedaChange = output<string>();
  readonly tipoCambioChange = output<number>();
  readonly fechaDocumentoChange = output<Date | null>();
  readonly fechaVencimientoChange = output<Date | null>();
  readonly observacionesChange = output<string>();
}

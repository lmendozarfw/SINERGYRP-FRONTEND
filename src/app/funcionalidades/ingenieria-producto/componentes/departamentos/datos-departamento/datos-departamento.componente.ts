import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { ETIQUETAS_TIPO_UTILIDAD, MAXIMO_DIAS_PROCESO, MAXIMO_UTILIDAD_DEPARTAMENTO } from '../../../constantes/ingenieria-producto.constantes';
import { IDatosDepartamento, TipoUtilidadDepartamento } from '../../../modelos/departamento.interface';

export interface IOpcionUnidadNegocio {
  etiqueta: string;
  valor: number;
}

@Component({
  selector: 'app-datos-departamento',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormField, PIcon, ButtonDirective, InputNumber, InputText, Select, EtiquetaFormularioComponente, MensajeAyudaErrorComponente],
  templateUrl: './datos-departamento.componente.html',
})
export class DatosDepartamentoComponente {
  readonly formulario = input.required<FieldTree<IDatosDepartamento>>();
  readonly unidadesNegocio = input<IOpcionUnidadNegocio[]>([]);
  readonly errorUnidades = input<string | null>(null);
  readonly esNuevo = input(false);

  readonly reintentarUnidades = output<void>();

  protected readonly opcionesSiNo = [
    { etiqueta: 'Sí', valor: true },
    { etiqueta: 'No', valor: false },
  ];
  protected readonly opcionesEstado = [
    { etiqueta: 'Activo', valor: true },
    { etiqueta: 'Inactivo', valor: false },
  ];
  protected readonly maximoDias = MAXIMO_DIAS_PROCESO;
  protected readonly maximoUtilidad = MAXIMO_UTILIDAD_DEPARTAMENTO;
  protected readonly tiposUtilidad = (Object.keys(ETIQUETAS_TIPO_UTILIDAD) as TipoUtilidadDepartamento[]).map((valor) => ({ etiqueta: ETIQUETAS_TIPO_UTILIDAD[valor], valor }));
}

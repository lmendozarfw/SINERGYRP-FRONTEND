import { Component, inject, input, OnInit } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente, TarjetaCreditoComponente } from '@compartido/componentes';
import { MonedaStore } from '@funcionalidades/tesoreria/catalogos/stores/moneda.store';

export interface ICuentaBancariaClienteForm {
  banco: string;
  nombreCuenta: string;
  titularCuenta: string;
  numeroCuenta: string;
  clabe: string;
  monedaId: number | null;
  observaciones: string;
}

export const CUENTA_BANCARIA_FORM_VACIO: ICuentaBancariaClienteForm = {
  banco: '',
  nombreCuenta: '',
  titularCuenta: '',
  numeroCuenta: '',
  clabe: '',
  monedaId: null,
  observaciones: '',
};

@Component({
  selector: 'app-formulario-cuenta-bancaria-cliente',
  template: `
    <div class="flex flex-col gap-5 pt-2">
      <app-tarjeta-credito
        [banco]="formulario().banco().value()"
        [titular]="formulario().titularCuenta().value() || ''"
        [esSoloLectura]="false"
        [activo]="true"
        [moneda]="'MXN'"
        [numeroCuenta]="formulario().numeroCuenta().value() || ''"></app-tarjeta-credito>

      <form class="grid grid-cols-1 gap-4 md:grid-cols-2" (submit)="$event.preventDefault();">
        <div class="ds-field md:col-span-2">
          <app-etiqueta-formulario para="banco" [obligatorio]="true">Banco</app-etiqueta-formulario>
          <p-select appendTo="body" inputId="banco" [invalid]="errorBanco.errorVisible()" [formField]="formulario().banco" fluid [options]="opcionesBanco" optionLabel="label" optionValue="value" placeholder="Selecciona banco" />
          <app-mensaje-ayuda-error #errorBanco [campo]="formulario().banco"></app-mensaje-ayuda-error>
        </div>
        <div class="ds-field">
          <app-etiqueta-formulario para="nombre">Nombre cuenta</app-etiqueta-formulario>
          <input id="nombre" pInputText [formField]="formulario().nombreCuenta" fluid />
        </div>
        <div class="ds-field">
          <app-etiqueta-formulario para="titular">Titular</app-etiqueta-formulario>
          <input id="titular" pInputText [formField]="formulario().titularCuenta" fluid [class.p-invalid]="errorTitular.errorVisible()" />
          <app-mensaje-ayuda-error #errorTitular [campo]="formulario().titularCuenta"></app-mensaje-ayuda-error>
        </div>
        <div class="ds-field">
          <app-etiqueta-formulario para="num">Número de cuenta</app-etiqueta-formulario>
          <input id="num" pInputText [formField]="formulario().numeroCuenta" fluid [class.p-invalid]="errorNumeroCuenta.errorVisible()" />
          <app-mensaje-ayuda-error #errorNumeroCuenta [campo]="formulario().numeroCuenta"></app-mensaje-ayuda-error>
        </div>
        <div class="ds-field">
          <app-etiqueta-formulario para="clabe">CLABE</app-etiqueta-formulario>
          <input id="clabe" pInputText [formField]="formulario().clabe" fluid />
        </div>
        <div class="ds-field">
          <app-etiqueta-formulario para="moneda">Moneda</app-etiqueta-formulario>
          <p-select appendTo="body" inputId="moneda" [formField]="formulario().monedaId" fluid [options]="monedaStore.monedasSelector()" optionLabel="nombre" optionValue="id" placeholder="Selecciona" />
        </div>
        <div class="ds-field md:col-span-2">
          <app-etiqueta-formulario para="observaciones">Observaciones</app-etiqueta-formulario>
          <input id="observaciones" pInputText [formField]="formulario().observaciones" fluid />
        </div>
      </form>
    </div>
  `,
  imports: [EtiquetaFormularioComponente, FormField, InputText, MensajeAyudaErrorComponente, Select, TarjetaCreditoComponente],
})
export class FormularioCuentaBancariaClienteComponente implements OnInit {
  readonly formulario = input.required<FieldTree<ICuentaBancariaClienteForm>>();
  protected readonly monedaStore = inject(MonedaStore);
  readonly opcionesBanco = [
    { label: 'BBVA', value: 'BBVA' },
    { label: 'Citibanamex', value: 'Citibanamex' },
    { label: 'BanBajío', value: 'BanBajío' },
    { label: 'Otro banco', value: 'Otro' },
  ];

  ngOnInit(): void {
    this.monedaStore.obtenerParaSelector();
  }
}

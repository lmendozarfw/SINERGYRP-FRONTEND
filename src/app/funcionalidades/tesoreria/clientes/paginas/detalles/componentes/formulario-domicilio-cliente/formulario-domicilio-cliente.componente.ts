import { Component, input, output } from '@angular/core';
import { FieldTree, FormField } from '@angular/forms/signals';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from '@compartido/componentes';
import { IPaisSelector } from '@funcionalidades/tesoreria/catalogos/modelos/pais.interface';
import { IEstadoSelector } from '@funcionalidades/tesoreria/catalogos/modelos/estado.interface';
import { IMunicipioSelector } from '@funcionalidades/tesoreria/catalogos/modelos/municipio.interface';

export interface IDomicilioClienteForm {
  tipoDomicilio: string;
  alias: string;
  nombreReceptor: string;
  calle: string;
  numeroExterior: string;
  numeroInterior: string;
  colonia: string;
  codigoPostal: string;
  paisId: number | null;
  estadoId: number | null;
  municipioId: number | null;
  telefono: string;
  referencias: string;
  esPrincipal: boolean;
}

export const DOM_FORM_VACIO: IDomicilioClienteForm = {
  tipoDomicilio: '',
  alias: '',
  nombreReceptor: '',
  calle: '',
  numeroExterior: '',
  numeroInterior: '',
  colonia: '',
  codigoPostal: '',
  paisId: null,
  estadoId: null,
  municipioId: null,
  telefono: '',
  referencias: '',
  esPrincipal: false,
};

@Component({
  selector: 'app-formulario-domicilio-cliente',
  template: `
    <form class="grid grid-cols-1 gap-4 pt-2 md:grid-cols-2" (submit)="$event.preventDefault();">
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-tipo" [obligatorio]="true">Tipo domicilio</app-etiqueta-formulario>
        <p-select appendTo="body" [class.p-invalid]="errorTipoDomicilio.errorVisible()" inputId="dom-tipo" [formField]="formulario().tipoDomicilio" fluid [options]="opcionesTipoDomicilio" optionLabel="label" optionValue="value" placeholder="Selecciona" />
        <app-mensaje-ayuda-error #errorTipoDomicilio [campo]="formulario().tipoDomicilio"></app-mensaje-ayuda-error>
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-alias">Alias</app-etiqueta-formulario>
        <input id="dom-alias" pInputText [formField]="formulario().alias" fluid />
      </div>
      <div class="ds-field md:col-span-2">
        <app-etiqueta-formulario para="dom-receptor">Nombre receptor</app-etiqueta-formulario>
        <input id="dom-receptor" pInputText [formField]="formulario().nombreReceptor" fluid />
      </div>
      <div class="ds-field md:col-span-2">
        <app-etiqueta-formulario para="dom-calle">Calle</app-etiqueta-formulario>
        <input id="dom-calle" pInputText [formField]="formulario().calle" fluid />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-ext">No. exterior</app-etiqueta-formulario>
        <input id="dom-ext" pInputText [formField]="formulario().numeroExterior" fluid />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-int">No. interior</app-etiqueta-formulario>
        <input id="dom-int" pInputText [formField]="formulario().numeroInterior" fluid />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-col">Colonia</app-etiqueta-formulario>
        <input id="dom-col" pInputText [formField]="formulario().colonia" fluid />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-cp">Código postal</app-etiqueta-formulario>
        <input id="dom-cp" pInputText [formField]="formulario().codigoPostal" fluid />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-pais">País</app-etiqueta-formulario>
        <p-select appendTo="body" inputId="dom-pais" [formField]="formulario().paisId" fluid [options]="paises()" optionLabel="nombre" optionValue="id" placeholder="Selecciona" (onChange)="paisCambiado.emit($event.value)" />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-estado">Estado</app-etiqueta-formulario>
        <p-select appendTo="body" inputId="dom-estado" [formField]="formulario().estadoId" fluid [options]="estados()" optionLabel="nombre" optionValue="id" placeholder="Selecciona" [disabled]="!formulario().paisId()" (onChange)="estadoCambiado.emit($event.value)" />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-municipio">Municipio</app-etiqueta-formulario>
        <p-select appendTo="body" inputId="dom-municipio" [formField]="formulario().municipioId" fluid [options]="municipios()" optionLabel="nombre" optionValue="id" placeholder="Selecciona" [disabled]="!formulario().estadoId()" />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-tel">Teléfono</app-etiqueta-formulario>
        <input id="dom-tel" pInputText [formField]="formulario().telefono" fluid />
      </div>
      <div class="ds-field md:col-span-2">
        <app-etiqueta-formulario para="dom-ref">Referencias</app-etiqueta-formulario>
        <input id="dom-ref" pInputText [formField]="formulario().referencias" fluid />
      </div>
      <div class="ds-field">
        <app-etiqueta-formulario para="dom-principal">Principal</app-etiqueta-formulario>
        <p-select appendTo="body" inputId="dom-principal" [formField]="formulario().esPrincipal" fluid [options]="opcionesSiNo" optionLabel="label" optionValue="value" />
      </div>
    </form>
    `,
  imports: [EtiquetaFormularioComponente, FormField, InputText, MensajeAyudaErrorComponente, Select],
})
export class FormularioDomicilioClienteComponente {
  readonly formulario = input.required<FieldTree<IDomicilioClienteForm>>();
  readonly paises = input<IPaisSelector[]>([]);
  readonly estados = input<IEstadoSelector[]>([]);
  readonly municipios = input<IMunicipioSelector[]>([]);
  readonly paisCambiado = output<number | null>();
  readonly estadoCambiado = output<number | null>();

  readonly opcionesTipoDomicilio = [
    { label: 'Fiscal', value: 'Fiscal' },
    { label: 'Envío', value: 'Envío' },
    { label: 'Cobranza', value: 'Cobranza' },
  ];
  readonly opcionesSiNo = [
    { label: 'Sí', value: true },
    { label: 'No', value: false },
  ];
}

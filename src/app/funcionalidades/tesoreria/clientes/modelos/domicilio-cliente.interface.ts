import { FieldTree } from '@angular/forms/signals';

export interface IDomicilioCliente {
  idCliente: number | null;
  tipoDomicilio: string;
  alias: string | null;
  nombreReceptor: string | null;
  calle: string;
  numeroExterior: string;
  numeroInterior: string | null;
  colonia: string;
  codigoPostal: string;
  paisId: number | null;
  estadoId: number | null;
  municipioId: number | null;
  telefono: string | null;
  referencias: string | null;
  esPrincipal: boolean;
}

export const DOMICILIO_CLIENTE_VACIO: IDomicilioCliente = {
  idCliente: null,
  tipoDomicilio: '',
  alias: null,
  nombreReceptor: null,
  calle: '',
  numeroExterior: '',
  numeroInterior: null,
  colonia: '',
  codigoPostal: '',
  paisId: null,
  estadoId: null,
  municipioId: null,
  telefono: null,
  referencias: null,
  esPrincipal: false,
};

export interface IFilaDomicilioCliente extends IDomicilioCliente {
    id: number;
    formulario: FieldTree<IDomicilioCliente>;
}

export interface IFilaVistaDomicilioCliente extends IFilaDomicilioCliente {
    esNueva: boolean;
}
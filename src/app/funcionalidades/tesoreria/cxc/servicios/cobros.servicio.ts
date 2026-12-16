import { Injectable } from '@angular/core';
import { CLIENTES_FACTURA } from '../modelos/factura-catalogos';
import { ICobroListado } from '../modelos/cobro.interface';

const hoy = new Date();
const haceDias = (dias: number): Date => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - dias);

const COBROS: ICobroListado[] = [
  { id: '1', folio: 'COB-2026-0012', idCliente: '1', cliente: 'Grupo Industrial Raudal, S.A. de C.V.', fechaCobro: haceDias(2), formaPago: '03', moneda: 'MXN', tipoCambio: 1, importe: 20000, importeBase: 20000, estado: 'aplicado', referencia: 'TRF-2026-001284', cuentaBancaria: 'BBVA · Operaciones MXN' },
  { id: '2', folio: 'COB-2026-0011', idCliente: '2', cliente: 'Comercializadora Nova, S. de R.L. de C.V.', fechaCobro: haceDias(5), formaPago: '03', moneda: 'USD', tipoCambio: 17.12, importe: 1200, importeBase: 20544, estado: 'aplicado', referencia: 'WIRE-88421', cuentaBancaria: 'BanBajío · Cobros USD' },
  { id: '3', folio: 'COB-2026-0010', idCliente: '1', cliente: 'Grupo Industrial Raudal, S.A. de C.V.', fechaCobro: haceDias(12), formaPago: '01', moneda: 'MXN', tipoCambio: 1, importe: 8500, importeBase: 8500, estado: 'aplicado', referencia: 'EF-00321', cuentaBancaria: 'Caja general' },
  { id: '4', folio: 'COB-2026-0009', idCliente: '3', cliente: 'Laura Gutiérrez Méndez', fechaCobro: haceDias(18), formaPago: '04', moneda: 'MXN', tipoCambio: 1, importe: 4200, importeBase: 4200, estado: 'parcial', referencia: 'TDC-9912', cuentaBancaria: 'BBVA · Operaciones MXN' },
  { id: '5', folio: 'COB-2026-0008', idCliente: '4', cliente: 'Manufacturas del Norte, S.A. de C.V.', fechaCobro: haceDias(25), formaPago: '03', moneda: 'MXN', tipoCambio: 1, importe: 35000, importeBase: 35000, estado: 'aplicado', referencia: 'TRF-2026-000998', cuentaBancaria: 'BBVA · Operaciones MXN' },
  { id: '6', folio: 'COB-2026-0007', idCliente: '2', cliente: 'Comercializadora Nova, S. de R.L. de C.V.', fechaCobro: haceDias(35), formaPago: '03', moneda: 'MXN', tipoCambio: 1, importe: 9500, importeBase: 9500, estado: 'cancelado', referencia: 'TRF-2026-000771', cuentaBancaria: 'BBVA · Operaciones MXN' },
  { id: '7', folio: 'COB-2026-0006', idCliente: '5', cliente: 'Servicios Profesionales Ámbar, S.C.', fechaCobro: haceDias(40), formaPago: '01', moneda: 'MXN', tipoCambio: 1, importe: 3000, importeBase: 3000, estado: 'aplicado', referencia: 'EF-00288', cuentaBancaria: 'Caja general' },
  { id: '8', folio: 'COB-2026-0005', idCliente: '4', cliente: 'Manufacturas del Norte, S.A. de C.V.', fechaCobro: haceDias(52), formaPago: '03', moneda: 'USD', tipoCambio: 17.05, importe: 2500, importeBase: 42625, estado: 'aplicado', referencia: 'WIRE-77210', cuentaBancaria: 'BanBajío · Cobros USD' },
];

@Injectable({ providedIn: 'root' })
export class CobrosServicio {
  listar(): ICobroListado[] {
    return COBROS.map((c) => ({ ...c }));
  }

  clientes() {
    return CLIENTES_FACTURA.map((c) => ({ etiqueta: c.etiqueta, valor: c.valor }));
  }
}

import { MetodoPagoFactura } from './factura-formulario.interface';

export type EstadoLineaAplicacionCobro = 'pendiente' | 'parcial' | 'liquidada';

export interface IFacturaAplicableCobro {
  id: string;
  idCliente: string;
  serieFolio: string;
  fechaEmision: Date;
  fechaVencimiento: Date | null;
  moneda: string;
  tipoCambio: number;
  total: number;
  saldo: number;
  metodoPago: MetodoPagoFactura;
  parcialidadesAplicadas: number;
}

export interface IAplicacionCobroLinea {
  id: string;
  factura: IFacturaAplicableCobro;
  incluida: boolean;
  importeAplicado: number;
}

export interface IAplicacionCobroFormulario {
  idCliente: string;
  fechaCobro: Date;
  monedaPago: string;
  idTipoCambioPago: number | null;
  tipoCambioPago: number;
  importeCobro: number;
  formaPago: string;
  referencia: string;
  cuentaBancaria: string;
  observaciones: string;
  lineas: IAplicacionCobroLinea[];
}

export interface ILineaAplicacionCobroCalculada extends IAplicacionCobroLinea {
  equivalencia: number;
  importeCargo: number;
  importeBase: number;
  saldoAnterior: number;
  saldoInsoluto: number;
  numeroParcialidad: number;
  estado: EstadoLineaAplicacionCobro;
  importeMaximo: number;
}

export interface IResumenAplicacionCobro {
  lineas: ILineaAplicacionCobroCalculada[];
  importeCobrado: number;
  importeAplicado: number;
  saldoPorAplicar: number;
  importeAplicadoBase: number;
  facturasIncluidas: number;
  facturasLiquidadas: number;
  facturasParciales: number;
}

export interface IAplicacionCobroDetalleGuardar {
  idDocumentoCargo: string;
  serieFolio: string;
  monedaDocumento: string;
  tipoCambioDocumento: number;
  importeAbono: number;
  importeCargo: number;
  importeMonedaBase: number;
  equivalencia: number;
  numeroParcialidad: number;
  saldoAnterior: number;
  saldoInsoluto: number;
  metodoPago: MetodoPagoFactura;
}

export interface IAplicacionCobroGuardar {
  idCliente: string;
  fechaCobro: Date;
  monedaPago: string;
  idTipoCambioPago: number | null;
  tipoCambioPago: number;
  importeCobro: number;
  formaPago: string;
  referencia: string;
  cuentaBancaria: string;
  observaciones: string;
  aplicaciones: IAplicacionCobroDetalleGuardar[];
}

export function redondearImporte(valor: number, decimales = 2): number {
  const factor = 10 ** decimales;
  return Math.round((valor + Number.EPSILON) * factor) / factor;
}

export function crearLineaAplicacionCobro(
  factura: IFacturaAplicableCobro,
): IAplicacionCobroLinea {
  return {
    id: factura.id,
    factura,
    incluida: false,
    importeAplicado: 0,
  };
}

export function calcularLineaAplicacionCobro(
  linea: IAplicacionCobroLinea,
  formulario: IAplicacionCobroFormulario,
): ILineaAplicacionCobroCalculada {
  const saldoAnterior = redondearImporte(linea.factura.saldo);
  const tipoCambioFactura = linea.factura.tipoCambio > 0 ? linea.factura.tipoCambio : 1;
  const equivalencia = redondearImporte(formulario.tipoCambioPago / tipoCambioFactura, 6);
  const importeAplicado = linea.incluida
    ? redondearImporte(Math.max(linea.importeAplicado, 0))
    : 0;
  const importeCargo = redondearImporte(importeAplicado * equivalencia);
  const importeBase = redondearImporte(importeAplicado * formulario.tipoCambioPago);
  const saldoInsoluto = redondearImporte(Math.max(saldoAnterior - importeCargo, 0));
  const importeMaximo = equivalencia > 0
    ? Math.floor((saldoAnterior / equivalencia) * 100) / 100
    : 0;
  const estado: EstadoLineaAplicacionCobro = saldoInsoluto <= 0.005
    ? 'liquidada'
    : importeCargo > 0
      ? 'parcial'
      : 'pendiente';

  return {
    ...linea,
    importeAplicado,
    equivalencia,
    importeCargo,
    importeBase,
    saldoAnterior,
    saldoInsoluto,
    importeMaximo,
    numeroParcialidad: linea.factura.parcialidadesAplicadas + 1,
    estado,
  };
}

export function calcularResumenAplicacionCobro(
  formulario: IAplicacionCobroFormulario,
): IResumenAplicacionCobro {
  const lineas = formulario.lineas.map((linea) => calcularLineaAplicacionCobro(linea, formulario));
  const incluidas = lineas.filter((linea) => linea.incluida);
  const importeCobrado = redondearImporte(Math.max(formulario.importeCobro, 0));
  const importeAplicado = redondearImporte(
    incluidas.reduce((total, linea) => total + linea.importeAplicado, 0),
  );

  return {
    lineas,
    importeCobrado,
    importeAplicado,
    saldoPorAplicar: redondearImporte(Math.max(importeCobrado - importeAplicado, 0)),
    importeAplicadoBase: redondearImporte(
      incluidas.reduce((total, linea) => total + linea.importeBase, 0),
    ),
    facturasIncluidas: incluidas.length,
    facturasLiquidadas: incluidas.filter((linea) => linea.estado === 'liquidada').length,
    facturasParciales: incluidas.filter((linea) => linea.estado === 'parcial').length,
  };
}

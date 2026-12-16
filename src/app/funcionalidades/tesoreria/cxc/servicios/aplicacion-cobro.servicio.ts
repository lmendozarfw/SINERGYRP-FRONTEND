import { Injectable } from '@angular/core';
import {
  calcularLineaAplicacionCobro,
  crearLineaAplicacionCobro,
  IAplicacionCobroFormulario,
  IAplicacionCobroGuardar,
  IAplicacionCobroLinea,
  IFacturaAplicableCobro,
  IResumenAplicacionCobro,
  redondearImporte,
} from '../modelos/aplicacion-cobro-formulario.interface';

const hoy = new Date();
const haceDias = (dias: number): Date => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - dias);
const enDias = (dias: number): Date => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);

const FACTURAS: IFacturaAplicableCobro[] = [
  {
    id: 'FAC-001',
    idCliente: '1',
    serieFolio: 'FAC-001',
    fechaEmision: haceDias(42),
    fechaVencimiento: haceDias(12),
    moneda: 'MXN',
    tipoCambio: 1,
    total: 10000,
    saldo: 10000,
    metodoPago: 'PPD',
    parcialidadesAplicadas: 0,
  },
  {
    id: 'FAC-002',
    idCliente: '1',
    serieFolio: 'FAC-002',
    fechaEmision: haceDias(31),
    fechaVencimiento: enDias(5),
    moneda: 'MXN',
    tipoCambio: 1,
    total: 15000,
    saldo: 15000,
    metodoPago: 'PPD',
    parcialidadesAplicadas: 0,
  },
  {
    id: 'FAC-003',
    idCliente: '1',
    serieFolio: 'FAC-003',
    fechaEmision: haceDias(18),
    fechaVencimiento: enDias(20),
    moneda: 'MXN',
    tipoCambio: 1,
    total: 8000,
    saldo: 8000,
    metodoPago: 'PPD',
    parcialidadesAplicadas: 0,
  },
  {
    id: 'FAC-020',
    idCliente: '2',
    serieFolio: 'FAC-020',
    fechaEmision: haceDias(55),
    fechaVencimiento: haceDias(8),
    moneda: 'USD',
    tipoCambio: 18.4,
    total: 2000,
    saldo: 1200,
    metodoPago: 'PPD',
    parcialidadesAplicadas: 1,
  },
  {
    id: 'FAC-021',
    idCliente: '2',
    serieFolio: 'FAC-021',
    fechaEmision: haceDias(22),
    fechaVencimiento: enDias(14),
    moneda: 'MXN',
    tipoCambio: 1,
    total: 9500,
    saldo: 9500,
    metodoPago: 'PUE',
    parcialidadesAplicadas: 0,
  },
  {
    id: 'FAC-030',
    idCliente: '3',
    serieFolio: 'FAC-030',
    fechaEmision: haceDias(12),
    fechaVencimiento: enDias(18),
    moneda: 'MXN',
    tipoCambio: 1,
    total: 4200,
    saldo: 4200,
    metodoPago: 'PUE',
    parcialidadesAplicadas: 0,
  },
];

@Injectable({ providedIn: 'root' })
export class AplicacionCobroServicio {
  facturasPendientes(idCliente: string): IFacturaAplicableCobro[] {
    return FACTURAS
      .filter((factura) => factura.idCliente === idCliente && factura.saldo > 0)
      .sort((a, b) => {
        const fechaA = a.fechaVencimiento?.getTime() ?? Number.MAX_SAFE_INTEGER;
        const fechaB = b.fechaVencimiento?.getTime() ?? Number.MAX_SAFE_INTEGER;
        return fechaA - fechaB;
      });
  }

  crearLineas(idCliente: string): IAplicacionCobroLinea[] {
    return this.facturasPendientes(idCliente).map(crearLineaAplicacionCobro);
  }

  aplicarAutomaticamente(formulario: IAplicacionCobroFormulario): IAplicacionCobroLinea[] {
    return formulario.lineas.map((linea) => {
      const calculada = calcularLineaAplicacionCobro({ ...linea, incluida: true, importeAplicado: 0 }, formulario);
      return {
        ...linea,
        incluida: true,
        importeAplicado: redondearImporte(calculada.importeMaximo),
      };
    });
  }

  validar(
    formulario: IAplicacionCobroFormulario,
    resumen: IResumenAplicacionCobro,
  ): string[] {
    const errores: string[] = [];

    if (!formulario.idCliente) {
      errores.push('Selecciona el cliente del cobro.');
    }

    if (formulario.monedaPago !== 'MXN' && formulario.idTipoCambioPago === null) {
      errores.push('Selecciona un tipo de cambio del catálogo.');
    }

    if (formulario.monedaPago !== 'MXN' && formulario.tipoCambioPago <= 0) {
      errores.push('El tipo de cambio seleccionado no es válido.');
    }

    if (!formulario.formaPago) {
      errores.push('Selecciona la forma de pago.');
    }

    if (resumen.facturasIncluidas === 0) {
      errores.push('Aplica al menos una factura para registrar el cobro.');
    }

    for (const linea of resumen.lineas) {
      if (!linea.incluida) continue;

      if (linea.importeAplicado <= 0) {
        errores.push(`Captura el importe aplicado de ${linea.factura.serieFolio}.`);
      }

      if (linea.importeCargo > linea.saldoAnterior + 0.01) {
        errores.push(
          `El importe aplicado a ${linea.factura.serieFolio} supera su saldo pendiente de ${linea.saldoAnterior.toFixed(2)} ${linea.factura.moneda}.`,
        );
      }
    }

    return errores;
  }

  construirSolicitud(
    formulario: IAplicacionCobroFormulario,
    resumen: IResumenAplicacionCobro,
  ): IAplicacionCobroGuardar {
    return {
      idCliente: formulario.idCliente,
      fechaCobro: formulario.fechaCobro,
      monedaPago: formulario.monedaPago,
      idTipoCambioPago: formulario.idTipoCambioPago,
      tipoCambioPago: formulario.tipoCambioPago,
      importeCobro: resumen.importeCobrado,
      formaPago: formulario.formaPago,
      referencia: formulario.referencia,
      cuentaBancaria: formulario.cuentaBancaria,
      observaciones: formulario.observaciones,
      aplicaciones: resumen.lineas
        .filter((linea) => linea.incluida)
        .map((linea) => ({
          idDocumentoCargo: linea.factura.id,
          serieFolio: linea.factura.serieFolio,
          monedaDocumento: linea.factura.moneda,
          tipoCambioDocumento: linea.factura.tipoCambio,
          importeAbono: linea.importeAplicado,
          importeCargo: linea.importeCargo,
          importeMonedaBase: linea.importeBase,
          equivalencia: linea.equivalencia,
          numeroParcialidad: linea.numeroParcialidad,
          saldoAnterior: linea.saldoAnterior,
          saldoInsoluto: linea.saldoInsoluto,
          metodoPago: linea.factura.metodoPago,
        })),
    };
  }

  guardar(solicitud: IAplicacionCobroGuardar): IAplicacionCobroGuardar {
    return solicitud;
  }
}

import { Injectable } from '@angular/core';
import { CLIENTES_FACTURA } from '../modelos/factura-catalogos';
import {
  bucketAntiguedad,
  calcularDiasVencidos,
  IAntiguedadSaldoDocumento,
  IAntiguedadSaldosCliente,
  IAntiguedadSaldosResumen,
} from '../modelos/antiguedad-saldos.interface';

const hoy = new Date();
const haceDias = (dias: number): Date => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() - dias);
const enDias = (dias: number): Date => new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate() + dias);

interface FacturaMock {
  id: string;
  idCliente: string;
  serieFolio: string;
  fechaEmision: Date;
  fechaVencimiento: Date | null;
  moneda: string;
  tipoCambio: number;
  saldo: number;
}

const FACTURAS: FacturaMock[] = [
  { id: 'FAC-001', idCliente: '1', serieFolio: 'FAC-001', fechaEmision: haceDias(75), fechaVencimiento: haceDias(45), moneda: 'MXN', tipoCambio: 1, saldo: 10000 },
  { id: 'FAC-002', idCliente: '1', serieFolio: 'FAC-002', fechaEmision: haceDias(40), fechaVencimiento: haceDias(10), moneda: 'MXN', tipoCambio: 1, saldo: 15000 },
  { id: 'FAC-003', idCliente: '1', serieFolio: 'FAC-003', fechaEmision: haceDias(18), fechaVencimiento: enDias(12), moneda: 'MXN', tipoCambio: 1, saldo: 8000 },
  { id: 'FAC-004', idCliente: '1', serieFolio: 'FAC-004', fechaEmision: haceDias(120), fechaVencimiento: haceDias(95), moneda: 'USD', tipoCambio: 18.4, saldo: 500 },
  { id: 'FAC-020', idCliente: '2', serieFolio: 'FAC-020', fechaEmision: haceDias(55), fechaVencimiento: haceDias(8), moneda: 'USD', tipoCambio: 18.4, saldo: 1200 },
  { id: 'FAC-021', idCliente: '2', serieFolio: 'FAC-021', fechaEmision: haceDias(22), fechaVencimiento: enDias(14), moneda: 'MXN', tipoCambio: 1, saldo: 9500 },
  { id: 'FAC-022', idCliente: '2', serieFolio: 'FAC-022', fechaEmision: haceDias(95), fechaVencimiento: haceDias(65), moneda: 'MXN', tipoCambio: 1, saldo: 4200 },
  { id: 'FAC-030', idCliente: '3', serieFolio: 'FAC-030', fechaEmision: haceDias(12), fechaVencimiento: enDias(18), moneda: 'MXN', tipoCambio: 1, saldo: 4200 },
];

@Injectable({ providedIn: 'root' })
export class AntiguedadSaldosServicio {
  obtenerClientes() {
    return CLIENTES_FACTURA.map((c) => ({ etiqueta: c.etiqueta, valor: c.valor, rfc: c.rfc }));
  }

  obtenerPorCliente(idCliente: string): IAntiguedadSaldosCliente | null {
    const cliente = CLIENTES_FACTURA.find((c) => c.valor === idCliente);
    if (!cliente) return null;

    const documentos: IAntiguedadSaldoDocumento[] = FACTURAS
      .filter((f) => f.idCliente === idCliente && f.saldo > 0)
      .map((f) => {
        const diasVencidos = calcularDiasVencidos(f.fechaVencimiento, hoy);
        const saldoBase = Math.round(f.saldo * f.tipoCambio * 100) / 100;
        return {
          id: f.id,
          serieFolio: f.serieFolio,
          fechaEmision: f.fechaEmision,
          fechaVencimiento: f.fechaVencimiento,
          diasVencidos,
          moneda: f.moneda,
          saldo: f.saldo,
          saldoBase,
        };
      })
      .sort((a, b) => b.diasVencidos - a.diasVencidos);

    const resumen: IAntiguedadSaldosResumen = {
      porVencer: 0,
      vencido1a30: 0,
      vencido31a60: 0,
      vencido61a90: 0,
      vencidoMas90: 0,
      total: 0,
    };

    for (const doc of documentos) {
      resumen[bucketAntiguedad(doc.diasVencidos)] += doc.saldoBase;
      resumen.total += doc.saldoBase;
    }

    for (const key of Object.keys(resumen) as (keyof IAntiguedadSaldosResumen)[]) {
      resumen[key] = Math.round(resumen[key] * 100) / 100;
    }

    return {
      idCliente,
      cliente: cliente.etiqueta,
      rfc: cliente.rfc,
      metodoPago: cliente.metodoPago,
      formaPago: cliente.formaPago,
      usoCfdi: cliente.usoCfdi,
      documentos,
      resumen,
    };
  }
}

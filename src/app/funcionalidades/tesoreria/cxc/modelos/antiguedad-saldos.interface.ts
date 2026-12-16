export interface IAntiguedadSaldoDocumento {
  id: string;
  serieFolio: string;
  fechaEmision: Date;
  fechaVencimiento: Date | null;
  diasVencidos: number;
  moneda: string;
  saldo: number;
  saldoBase: number;
}

export interface IAntiguedadSaldosResumen {
  porVencer: number;
  vencido1a30: number;
  vencido31a60: number;
  vencido61a90: number;
  vencidoMas90: number;
  total: number;
}

export interface IAntiguedadSaldosCliente {
  idCliente: string;
  cliente: string;
  rfc: string;
  metodoPago: string;
  formaPago: string;
  usoCfdi: string;
  documentos: IAntiguedadSaldoDocumento[];
  resumen: IAntiguedadSaldosResumen;
}

export function calcularDiasVencidos(fechaVencimiento: Date | null, hoy = new Date()): number {
  if (!fechaVencimiento) return 0;
  const inicioHoy = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  const inicioVence = new Date(
    fechaVencimiento.getFullYear(),
    fechaVencimiento.getMonth(),
    fechaVencimiento.getDate(),
  ).getTime();
  return Math.floor((inicioHoy - inicioVence) / 86400000);
}

export function bucketAntiguedad(diasVencidos: number): keyof Omit<IAntiguedadSaldosResumen, 'total'> {
  if (diasVencidos <= 0) return 'porVencer';
  if (diasVencidos <= 30) return 'vencido1a30';
  if (diasVencidos <= 60) return 'vencido31a60';
  if (diasVencidos <= 90) return 'vencido61a90';
  return 'vencidoMas90';
}

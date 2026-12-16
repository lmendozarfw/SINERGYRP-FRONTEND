import { IAuditoria, IConAuditoria } from '../modelos/auditoria.interface';

const CAMPOS_AUDITORIA: (keyof IAuditoria)[] = ['creadoPor', 'creadoEn', 'modificadoPor', 'modificadoEn'];

export function auditoriaDe(entidad: IConAuditoria | null | undefined): IAuditoria | null {
  if (!entidad?.creadoPor || !entidad.creadoEn) {
    return null;
  }
  return {
    creadoPor: entidad.creadoPor,
    creadoEn: entidad.creadoEn,
    modificadoPor: entidad.modificadoPor ?? null,
    modificadoEn: entidad.modificadoEn ?? null,
  };
}

export function sinAuditoria<T extends IConAuditoria>(entidad: T): Omit<T, keyof IAuditoria> {
  const copia: Partial<T> = { ...entidad };
  CAMPOS_AUDITORIA.forEach((campo) => delete copia[campo]);
  return copia as Omit<T, keyof IAuditoria>;
}

function fechaHora(fecha: Date): string {
  const dos = (valor: number) => String(valor).padStart(2, '0');
  return dos(fecha.getDate()) + '/' + dos(fecha.getMonth() + 1) + '/' + fecha.getFullYear() + ' ' + dos(fecha.getHours()) + ':' + dos(fecha.getMinutes());
}

export function lineasAuditoria(auditoria: IAuditoria | null): string[] {
  if (!auditoria) {
    return [];
  }
  const lineas = ['Creado por ' + auditoria.creadoPor + ' el ' + fechaHora(auditoria.creadoEn)];
  if (auditoria.modificadoPor && auditoria.modificadoEn) {
    lineas.push('Modificado por ' + auditoria.modificadoPor + ' el ' + fechaHora(auditoria.modificadoEn));
  }
  return lineas;
}

export function textoAuditoria(entidad: IConAuditoria | null | undefined): string {
  return lineasAuditoria(auditoriaDe(entidad)).join(' · ') || 'Sin datos de auditoría';
}

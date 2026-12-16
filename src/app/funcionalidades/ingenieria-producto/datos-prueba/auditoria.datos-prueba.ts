import { IAuditoria } from '../modelos/auditoria.interface';

const USUARIOS_PRUEBA = ['Laura Méndez', 'Jorge Ramírez', 'Ana Torres'];
const DIA_MS = 24 * 60 * 60 * 1000;
const INICIO_PRUEBA = new Date('2026-01-05T09:00:00').getTime();

export function auditoriaPrueba(semilla: number): IAuditoria {
  const creadoEn = new Date(INICIO_PRUEBA + (semilla % 90) * DIA_MS + (semilla % 7) * 60 * 60 * 1000);
  const modificado = semilla % 3 !== 0;
  return {
    creadoPor: USUARIOS_PRUEBA[semilla % USUARIOS_PRUEBA.length],
    creadoEn,
    modificadoPor: modificado ? USUARIOS_PRUEBA[(semilla + 1) % USUARIOS_PRUEBA.length] : null,
    modificadoEn: modificado ? new Date(creadoEn.getTime() + (20 + (semilla % 40)) * DIA_MS) : null,
  };
}

export function conAuditoria<T extends { id?: number }>(lista: T[], desplazamiento = 0): (T & IAuditoria)[] {
  return lista.map((elemento, indice) => ({ ...elemento, ...auditoriaPrueba((elemento.id ?? indice) + desplazamiento) }));
}

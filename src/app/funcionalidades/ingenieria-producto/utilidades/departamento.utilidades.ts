import {
  LARGO_CODIGO_SUBDEPARTAMENTO,
  LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO,
  LARGO_NOMBRE_SUBDEPARTAMENTO,
} from '../constantes/ingenieria-producto.constantes';
import { ICentroTrabajoDepartamento, IDepartamento, IExclusionAvance, ISubdepartamento, TipoExclusionAvance } from '../modelos/departamento.interface';

export function cantidad(numero: number, singular: string, plural: string): string {
  return numero + ' ' + (numero === 1 ? singular : plural);
}

export function agregarSubdepartamento(subdepartamentos: ISubdepartamento[]): ISubdepartamento[] {
  const id = subdepartamentos.reduce((mayor, item) => Math.max(mayor, item.id), 0) + 1;
  return [...subdepartamentos, { id, codigo: '', nombreCorto: '', nombre: '' }];
}

export function erroresSubdepartamento(subdepartamento: ISubdepartamento, todos: ISubdepartamento[]): string[] {
  const errores: string[] = [];
  const codigo = subdepartamento.codigo.trim().toUpperCase();
  if (!codigo) {
    errores.push('El código es obligatorio.');
  } else if (codigo.length > LARGO_CODIGO_SUBDEPARTAMENTO) {
    errores.push('El código es de máximo ' + LARGO_CODIGO_SUBDEPARTAMENTO + ' caracteres.');
  } else if (todos.some((item) => item.id !== subdepartamento.id && item.codigo.trim().toUpperCase() === codigo)) {
    errores.push('El código ' + codigo + ' ya está en otro subdepartamento.');
  }
  if (!subdepartamento.nombreCorto.trim()) {
    errores.push('El nombre corto es obligatorio.');
  } else if (subdepartamento.nombreCorto.trim().length > LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO) {
    errores.push('El nombre corto es de máximo ' + LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO + ' caracteres.');
  }
  if (!subdepartamento.nombre.trim()) {
    errores.push('El nombre es obligatorio.');
  } else if (subdepartamento.nombre.trim().length > LARGO_NOMBRE_SUBDEPARTAMENTO) {
    errores.push('El nombre es de máximo ' + LARGO_NOMBRE_SUBDEPARTAMENTO + ' caracteres.');
  }
  return errores;
}

export function erroresCentroTrabajo(centro: ICentroTrabajoDepartamento): string[] {
  const errores: string[] = [];
  if (!Number.isFinite(centro.porcentaje) || centro.porcentaje < 0 || centro.porcentaje > 100) {
    errores.push('El porcentaje debe ser de 0 a 100.');
  }
  if (!Number.isInteger(centro.pares) || centro.pares < 0) {
    errores.push('Los pares deben ser un número entero.');
  }
  return errores;
}

export function porcentajeAsignado(centros: ICentroTrabajoDepartamento[]): number {
  return Math.round(centros.reduce((total, centro) => total + (centro.porcentaje || 0), 0) * 100) / 100;
}

export function agregarCentroTrabajo(centros: ICentroTrabajoDepartamento[], idCentroTrabajo: number): ICentroTrabajoDepartamento[] {
  if (centros.some((centro) => centro.idCentroTrabajo === idCentroTrabajo)) {
    return centros;
  }
  return [...centros, { idCentroTrabajo, porcentaje: centros.length ? 0 : 100, pares: 0 }];
}

export function agregarExclusion(exclusiones: IExclusionAvance[], tipo: TipoExclusionAvance, idReferencia: number): IExclusionAvance[] {
  if (exclusiones.some((exclusion) => exclusion.tipo === tipo && exclusion.idReferencia === idReferencia)) {
    return exclusiones;
  }
  return [...exclusiones, { tipo, idReferencia }];
}

export function contarExclusiones(exclusiones: IExclusionAvance[], tipo: TipoExclusionAvance): number {
  return exclusiones.filter((exclusion) => exclusion.tipo === tipo).length;
}

export function erroresDepartamento(departamento: IDepartamento): string[] {
  const errores: string[] = [];
  const subdepartamentosConError = departamento.subdepartamentos.filter((item) => erroresSubdepartamento(item, departamento.subdepartamentos).length).length;
  if (subdepartamentosConError) {
    errores.push('Revisa ' + cantidad(subdepartamentosConError, 'subdepartamento', 'subdepartamentos') + ' en la pestaña Subdepartamentos.');
  }
  const centrosConError = departamento.centrosTrabajo.filter((centro) => erroresCentroTrabajo(centro).length).length;
  if (centrosConError) {
    errores.push('Revisa ' + cantidad(centrosConError, 'centro de trabajo', 'centros de trabajo') + ' en la pestaña Centros de trabajo.');
  }
  return errores;
}

export function normalizarDepartamento(departamento: IDepartamento): IDepartamento {
  return {
    ...departamento,
    codigo: departamento.codigo.trim().toUpperCase(),
    descripcion: departamento.descripcion.trim(),
    nombreCorto: departamento.nombreCorto.trim().toUpperCase(),
    cuentaContable: departamento.cuentaContable.trim(),
    cuentaManoObra: departamento.cuentaManoObra.trim(),
    tipoUtilidad: departamento.generaUtilidad ? departamento.tipoUtilidad : 'porcentaje',
    utilidad: departamento.generaUtilidad ? departamento.utilidad || 0 : 0,
    subdepartamentos: departamento.subdepartamentos.map((item) => ({
      ...item,
      codigo: item.codigo.trim().toUpperCase(),
      nombreCorto: item.nombreCorto.trim().toUpperCase(),
      nombre: item.nombre.trim(),
    })),
  };
}

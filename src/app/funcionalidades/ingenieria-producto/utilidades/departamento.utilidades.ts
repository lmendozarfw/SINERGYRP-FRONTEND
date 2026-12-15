import {
  LARGO_CODIGO_DEPARTAMENTO,
  LARGO_CODIGO_SUBDEPARTAMENTO,
  MAXIMO_PARES_CENTRO_TRABAJO,
  LARGO_NOMBRE_CORTO_SUBDEPARTAMENTO,
  LARGO_NOMBRE_SUBDEPARTAMENTO,
} from '../constantes/ingenieria-producto.constantes';
import { ICentroTrabajoDepartamento, IDepartamento, IExclusionAvance, ISubdepartamento, TipoExclusionAvance } from '../modelos/departamento.interface';

export function normalizarCodigoNumerico(valor: string, largo: number): string {
  const codigo = valor.trim();
  return /^\d+$/.test(codigo) ? codigo.padStart(largo, '0') : codigo;
}

export function cantidad(numero: number, singular: string, plural: string): string {
  return numero + ' ' + (numero === 1 ? singular : plural);
}

export function agregarSubdepartamento(subdepartamentos: ISubdepartamento[]): ISubdepartamento[] {
  const id = subdepartamentos.reduce((mayor, item) => Math.max(mayor, item.id), 0) + 1;
  return [...subdepartamentos, { id, codigo: '', nombreCorto: '', nombre: '' }];
}

export function erroresSubdepartamento(subdepartamento: ISubdepartamento, todos: ISubdepartamento[]): string[] {
  const errores: string[] = [];
  const codigo = normalizarCodigoNumerico(subdepartamento.codigo, LARGO_CODIGO_SUBDEPARTAMENTO);
  if (!codigo) {
    errores.push('El código es obligatorio.');
  } else if (!/^\d+$/.test(codigo)) {
    errores.push('El código solo lleva números.');
  } else if (codigo.length > LARGO_CODIGO_SUBDEPARTAMENTO) {
    errores.push('El código es de máximo ' + LARGO_CODIGO_SUBDEPARTAMENTO + ' dígitos.');
  } else if (todos.some((item) => item.id !== subdepartamento.id && normalizarCodigoNumerico(item.codigo, LARGO_CODIGO_SUBDEPARTAMENTO) === codigo)) {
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
  if (!Number.isInteger(centro.porcentaje) || centro.porcentaje < 0 || centro.porcentaje > 100) {
    errores.push('El porcentaje debe ser un entero de 0 a 100.');
  }
  if (!Number.isInteger(centro.pares) || centro.pares < 0 || centro.pares > MAXIMO_PARES_CENTRO_TRABAJO) {
    errores.push('Los pares deben ser un entero de 0 a ' + MAXIMO_PARES_CENTRO_TRABAJO.toLocaleString('es-MX') + '.');
  }
  return errores;
}

export function porcentajeAsignado(centros: ICentroTrabajoDepartamento[]): number {
  return centros.reduce((total, centro) => total + (centro.porcentaje || 0), 0);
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
    codigo: normalizarCodigoNumerico(departamento.codigo, LARGO_CODIGO_DEPARTAMENTO),
    descripcion: departamento.descripcion.trim(),
    nombreCorto: departamento.nombreCorto.trim().toUpperCase(),
    cuentaContable: departamento.cuentaContable.trim(),
    cuentaManoObra: departamento.cuentaManoObra.trim(),
    tipoUtilidad: departamento.generaUtilidad ? departamento.tipoUtilidad : 'porcentaje',
    utilidad: departamento.generaUtilidad ? departamento.utilidad || 0 : 0,
    subdepartamentos: departamento.subdepartamentos.map((item) => ({
      ...item,
      codigo: normalizarCodigoNumerico(item.codigo, LARGO_CODIGO_SUBDEPARTAMENTO),
      nombreCorto: item.nombreCorto.trim().toUpperCase(),
      nombre: item.nombre.trim(),
    })),
  };
}

import { inject, Injectable } from '@angular/core';
import { IDepartamento } from '../../modelos/departamento.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { DepartamentosServicio } from '../departamentos.servicio';

@Injectable({ providedIn: 'root' })
export class DepartamentosServicioPrueba implements DepartamentosServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IDepartamento[]> {
    return this.datos.responder(this.datos.departamentos);
  }

  obtener(id: number): Promise<IDepartamento> {
    const encontrado = this.datos.departamentos.find((item) => item.id === id);
    return encontrado ? this.datos.responder(encontrado) : this.datos.rechazar('El departamento ya no existe.');
  }

  crear(entidad: IDepartamento): Promise<IDepartamento> {
    if (this.codigoOcupado(entidad)) {
      return this.datos.rechazar('Ya existe un departamento con el código ' + entidad.codigo + '.');
    }
    const nuevo = this.datos.alta({ ...entidad, id: this.datos.siguienteId(this.datos.departamentos) });
    this.datos.departamentos = [...this.datos.departamentos, nuevo];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: IDepartamento): Promise<IDepartamento> {
    if (!this.datos.departamentos.some((item) => item.id === entidad.id)) {
      return this.datos.rechazar('El departamento ya no existe.');
    }
    if (this.codigoOcupado(entidad)) {
      return this.datos.rechazar('Ya existe un departamento con el código ' + entidad.codigo + '.');
    }
    const actualizado = this.datos.cambio(this.datos.departamentos.find((item) => item.id === entidad.id), entidad);
    this.datos.departamentos = this.datos.departamentos.map((item) => (item.id === entidad.id ? actualizado : item));
    return this.datos.responder(actualizado);
  }

  cambiarActivo(id: number, activo: boolean): Promise<IDepartamento> {
    const actual = this.datos.departamentos.find((item) => item.id === id);
    if (!actual) {
      return this.datos.rechazar('El departamento ya no existe.');
    }
    const actualizado = this.datos.cambio(actual, { ...actual, activo });
    this.datos.departamentos = this.datos.departamentos.map((item) => (item.id === id ? actualizado : item));
    return this.datos.responder(actualizado);
  }

  private codigoOcupado(entidad: IDepartamento): boolean {
    return this.datos.departamentos.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase());
  }
}

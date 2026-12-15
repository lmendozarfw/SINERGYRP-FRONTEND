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
    const nuevo = { ...entidad, id: this.datos.siguienteId(this.datos.departamentos) };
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
    this.datos.departamentos = this.datos.departamentos.map((item) => (item.id === entidad.id ? { ...entidad } : item));
    return this.datos.responder(entidad);
  }

  async eliminar(id: number): Promise<void> {
    const piezas = this.datos.piezas.filter((pieza) => pieza.idDepartamento === id).length;
    const piezasModelo = this.datos.modelos.reduce((total, modelo) => total + modelo.piezas.filter((pieza) => pieza.idDepartamento === id).length, 0);
    if (piezas || piezasModelo) {
      return this.datos.rechazar('El departamento está asignado a ' + (piezas + piezasModelo) + ' piezas del catálogo o de modelos.');
    }
    this.datos.departamentos = this.datos.departamentos.filter((item) => item.id !== id);
    await this.datos.responder(null);
  }

  private codigoOcupado(entidad: IDepartamento): boolean {
    return this.datos.departamentos.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase());
  }
}

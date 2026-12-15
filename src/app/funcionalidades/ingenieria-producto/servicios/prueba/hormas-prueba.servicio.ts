import { inject, Injectable } from '@angular/core';
import { IHorma, IModeloUso } from '../../modelos/horma-molde.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { HormasServicio } from '../hormas.servicio';

@Injectable({ providedIn: 'root' })
export class HormasServicioPrueba implements HormasServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IHorma[]> {
    return this.datos.responder(this.datos.hormas);
  }

  obtener(id: number): Promise<IHorma> {
    const encontrado = this.datos.hormas.find((item) => item.id === id);
    return encontrado ? this.datos.responder(encontrado) : this.datos.rechazar('La horma ya no existe.');
  }

  crear(entidad: IHorma): Promise<IHorma> {
    if (this.codigoOcupado(entidad)) {
      return this.datos.rechazar('Ya existe una horma con el código ' + entidad.codigo + '.');
    }
    const nuevo = { ...entidad, id: this.datos.siguienteId(this.datos.hormas) };
    this.datos.hormas = [...this.datos.hormas, nuevo];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: IHorma): Promise<IHorma> {
    if (!this.datos.hormas.some((item) => item.id === entidad.id)) {
      return this.datos.rechazar('La horma ya no existe.');
    }
    if (this.codigoOcupado(entidad)) {
      return this.datos.rechazar('Ya existe una horma con el código ' + entidad.codigo + '.');
    }
    this.datos.hormas = this.datos.hormas.map((item) => (item.id === entidad.id ? { ...entidad } : item));
    return this.datos.responder(entidad);
  }

  async eliminar(id: number): Promise<void> {
    const usos = this.datos.modelos.filter((modelo) => modelo.idHorma === id).length;
    if (usos) {
      return this.datos.rechazar('La horma la usa' + (usos === 1 ? ' 1 modelo.' : 'n ' + usos + ' modelos.'));
    }
    this.datos.hormas = this.datos.hormas.filter((item) => item.id !== id);
    await this.datos.responder(null);
  }

  modelosQueUsan(id: number): Promise<IModeloUso[]> {
    return this.datos.responder(this.datos.modelos
      .filter((modelo) => modelo.idHorma === id)
      .map((modelo) => ({ id: modelo.id, codigo: modelo.codigo, descripcion: modelo.descripcion, activo: modelo.activo })));
  }

  private codigoOcupado(entidad: IHorma): boolean {
    return this.datos.hormas.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase());
  }
}

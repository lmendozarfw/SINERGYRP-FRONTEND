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
    const nuevo = this.datos.alta({ ...entidad, id: this.datos.siguienteId(this.datos.hormas) });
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
    const actualizado = this.datos.cambio(this.datos.hormas.find((item) => item.id === entidad.id), entidad);
    this.datos.hormas = this.datos.hormas.map((item) => (item.id === entidad.id ? actualizado : item));
    return this.datos.responder(actualizado);
  }

  cambiarActivo(id: number, activo: boolean): Promise<IHorma> {
    const actual = this.datos.hormas.find((item) => item.id === id);
    if (!actual) {
      return this.datos.rechazar('La horma ya no existe.');
    }
    const actualizado = this.datos.cambio(actual, { ...actual, activo });
    this.datos.hormas = this.datos.hormas.map((item) => (item.id === id ? actualizado : item));
    return this.datos.responder(actualizado);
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

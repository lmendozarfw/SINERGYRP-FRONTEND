import { inject, Injectable } from '@angular/core';
import { IFamiliaMaterial } from '../../modelos/catalogo.interface';
import { IMaterial } from '../../modelos/material.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { MaterialesServicio } from '../materiales.servicio';

@Injectable({ providedIn: 'root' })
export class MaterialesServicioPrueba implements MaterialesServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IMaterial[]> {
    return this.datos.responder(this.datos.materiales);
  }

  obtener(id: number): Promise<IMaterial> {
    const encontrado = this.datos.materiales.find((item) => item.id === id);
    return encontrado ? this.datos.responder(encontrado) : this.datos.rechazar('El registro ya no existe.');
  }

  crear(entidad: IMaterial): Promise<IMaterial> {
    if (this.datos.materiales.some((item) => item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe un material con ese código.');
    }
    const nuevo = { ...entidad, id: this.datos.siguienteId(this.datos.materiales) };
    this.datos.materiales = [nuevo, ...this.datos.materiales];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: IMaterial): Promise<IMaterial> {
    if (this.datos.materiales.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe un material con ese código.');
    }
    this.datos.materiales = this.datos.materiales.map((item) => (item.id === entidad.id ? { ...entidad } : item));
    return this.datos.responder(entidad);
  }

  async eliminar(id: number): Promise<void> {
    this.datos.materiales = this.datos.materiales.filter((item) => item.id !== id);
    await this.datos.responder(null);
  }

  listarFamilias(): Promise<IFamiliaMaterial[]> {
    return this.datos.responder(this.datos.familias);
  }
}

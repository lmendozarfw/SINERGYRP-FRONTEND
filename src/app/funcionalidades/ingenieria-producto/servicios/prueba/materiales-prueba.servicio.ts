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

  listarFamilias(): Promise<IFamiliaMaterial[]> {
    return this.datos.responder(this.datos.familias);
  }
}

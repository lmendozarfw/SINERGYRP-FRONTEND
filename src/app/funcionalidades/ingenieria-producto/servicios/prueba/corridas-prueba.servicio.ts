import { inject, Injectable } from '@angular/core';
import { ICorrida } from '../../modelos/corrida.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { CorridasServicio } from '../corridas.servicio';

@Injectable({ providedIn: 'root' })
export class CorridasServicioPrueba implements CorridasServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<ICorrida[]> {
    return this.datos.responder(this.datos.corridas);
  }

  obtener(id: number): Promise<ICorrida> {
    const encontrado = this.datos.corridas.find((item) => item.id === id);
    return encontrado ? this.datos.responder(encontrado) : this.datos.rechazar('El registro ya no existe.');
  }

  crear(entidad: ICorrida): Promise<ICorrida> {
    if (this.datos.corridas.some((item) => item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe una corrida con ese código.');
    }
    const nuevo = this.datos.alta({ ...entidad, id: this.datos.siguienteId(this.datos.corridas) });
    this.datos.corridas = [nuevo, ...this.datos.corridas];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: ICorrida): Promise<ICorrida> {
    if (this.datos.corridas.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe una corrida con ese código.');
    }
    const actualizado = this.datos.cambio(this.datos.corridas.find((item) => item.id === entidad.id), entidad);
    this.datos.corridas = this.datos.corridas.map((item) => (item.id === entidad.id ? actualizado : item));
    return this.datos.responder(actualizado);
  }

  cambiarActivo(id: number, activo: boolean): Promise<ICorrida> {
    const actual = this.datos.corridas.find((item) => item.id === id);
    if (!actual) {
      return this.datos.rechazar('La corrida ya no existe.');
    }
    const actualizado = this.datos.cambio(actual, { ...actual, activo });
    this.datos.corridas = this.datos.corridas.map((item) => (item.id === id ? actualizado : item));
    return this.datos.responder(actualizado);
  }
}

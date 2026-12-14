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
    const nuevo = { ...entidad, id: this.datos.siguienteId(this.datos.corridas) };
    this.datos.corridas = [nuevo, ...this.datos.corridas];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: ICorrida): Promise<ICorrida> {
    if (this.datos.corridas.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe una corrida con ese código.');
    }
    this.datos.corridas = this.datos.corridas.map((item) => (item.id === entidad.id ? { ...entidad } : item));
    return this.datos.responder(entidad);
  }

  async eliminar(id: number): Promise<void> {
    this.datos.corridas = this.datos.corridas.filter((item) => item.id !== id);
    await this.datos.responder(null);
  }
}

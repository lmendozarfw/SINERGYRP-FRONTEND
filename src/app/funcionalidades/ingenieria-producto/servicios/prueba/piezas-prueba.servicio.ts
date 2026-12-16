import { inject, Injectable } from '@angular/core';
import { IPieza } from '../../modelos/pieza.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { PiezasServicio } from '../piezas.servicio';

@Injectable({ providedIn: 'root' })
export class PiezasServicioPrueba implements PiezasServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IPieza[]> {
    return this.datos.responder(this.datos.piezas);
  }

  obtener(id: number): Promise<IPieza> {
    const encontrado = this.datos.piezas.find((item) => item.id === id);
    return encontrado ? this.datos.responder(encontrado) : this.datos.rechazar('El registro ya no existe.');
  }

  crear(entidad: IPieza): Promise<IPieza> {
    if (this.datos.piezas.some((item) => item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe una pieza con ese número.');
    }
    const nuevo = this.datos.alta({ ...entidad, id: this.datos.siguienteId(this.datos.piezas) });
    this.datos.piezas = [nuevo, ...this.datos.piezas];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: IPieza): Promise<IPieza> {
    if (this.datos.piezas.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe una pieza con ese número.');
    }
    const actualizado = this.datos.cambio(this.datos.piezas.find((item) => item.id === entidad.id), entidad);
    this.datos.piezas = this.datos.piezas.map((item) => (item.id === entidad.id ? actualizado : item));
    return this.datos.responder(actualizado);
  }

  cambiarActivo(id: number, activo: boolean): Promise<IPieza> {
    const actual = this.datos.piezas.find((item) => item.id === id);
    if (!actual) {
      return this.datos.rechazar('La pieza ya no existe.');
    }
    const actualizado = this.datos.cambio(actual, { ...actual, activo });
    this.datos.piezas = this.datos.piezas.map((item) => (item.id === id ? actualizado : item));
    return this.datos.responder(actualizado);
  }
}

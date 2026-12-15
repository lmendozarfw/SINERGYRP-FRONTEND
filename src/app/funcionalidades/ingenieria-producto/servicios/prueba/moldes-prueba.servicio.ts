import { inject, Injectable } from '@angular/core';
import { IMolde, IModeloUso } from '../../modelos/horma-molde.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { MoldesServicio } from '../moldes.servicio';

@Injectable({ providedIn: 'root' })
export class MoldesServicioPrueba implements MoldesServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(): Promise<IMolde[]> {
    return this.datos.responder(this.datos.moldes);
  }

  obtener(id: number): Promise<IMolde> {
    const encontrado = this.datos.moldes.find((item) => item.id === id);
    return encontrado ? this.datos.responder(encontrado) : this.datos.rechazar('El molde ya no existe.');
  }

  crear(entidad: IMolde): Promise<IMolde> {
    if (this.codigoOcupado(entidad)) {
      return this.datos.rechazar('Ya existe un molde con el código ' + entidad.codigo + '.');
    }
    const nuevo = { ...entidad, id: this.datos.siguienteId(this.datos.moldes) };
    this.datos.moldes = [...this.datos.moldes, nuevo];
    return this.datos.responder(nuevo);
  }

  actualizar(entidad: IMolde): Promise<IMolde> {
    if (!this.datos.moldes.some((item) => item.id === entidad.id)) {
      return this.datos.rechazar('El molde ya no existe.');
    }
    if (this.codigoOcupado(entidad)) {
      return this.datos.rechazar('Ya existe un molde con el código ' + entidad.codigo + '.');
    }
    this.datos.moldes = this.datos.moldes.map((item) => (item.id === entidad.id ? { ...entidad } : item));
    return this.datos.responder(entidad);
  }

  async eliminar(id: number): Promise<void> {
    const usos = this.datos.modelos.filter((modelo) => modelo.idMolde === id).length;
    if (usos) {
      return this.datos.rechazar('El molde lo usa' + (usos === 1 ? ' 1 modelo.' : 'n ' + usos + ' modelos.'));
    }
    this.datos.moldes = this.datos.moldes.filter((item) => item.id !== id);
    await this.datos.responder(null);
  }

  modelosQueUsan(id: number): Promise<IModeloUso[]> {
    return this.datos.responder(this.datos.modelos
      .filter((modelo) => modelo.idMolde === id)
      .map((modelo) => ({ id: modelo.id, codigo: modelo.codigo, descripcion: modelo.descripcion, activo: modelo.activo })));
  }

  private codigoOcupado(entidad: IMolde): boolean {
    return this.datos.moldes.some((item) => item.id !== entidad.id && item.codigo.toUpperCase() === entidad.codigo.toUpperCase());
  }
}

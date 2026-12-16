import { inject, Injectable } from '@angular/core';
import { ClaveCatalogoSimple, IRegistroCatalogo } from '../../modelos/catalogo.interface';
import { AlmacenDatosPrueba } from '../../datos-prueba/almacen-datos-prueba';
import type { CatalogosIngenieriaServicio } from '../catalogos-ingenieria.servicio';

@Injectable({ providedIn: 'root' })
export class CatalogosIngenieriaServicioPrueba implements CatalogosIngenieriaServicio {
  private readonly datos = inject(AlmacenDatosPrueba);

  listar(clave: ClaveCatalogoSimple): Promise<IRegistroCatalogo[]> {
    return this.datos.responder(this.datos.registros[clave]);
  }

  crear(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<IRegistroCatalogo> {
    const lista = this.datos.registros[clave];
    if (lista.some((item) => item.codigo.toUpperCase() === registro.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe un registro con el código ' + registro.codigo + '.');
    }
    const nuevo = this.datos.alta({ ...registro, id: this.datos.siguienteId(lista) });
    lista.unshift(nuevo);
    return this.datos.responder(nuevo);
  }

  actualizar(clave: ClaveCatalogoSimple, registro: IRegistroCatalogo): Promise<IRegistroCatalogo> {
    const lista = this.datos.registros[clave];
    const indice = lista.findIndex((item) => item.id === registro.id);
    if (indice < 0) {
      return this.datos.rechazar('El registro ya no existe.');
    }
    if (lista.some((item) => item.id !== registro.id && item.codigo.toUpperCase() === registro.codigo.toUpperCase())) {
      return this.datos.rechazar('Ya existe un registro con el código ' + registro.codigo + '.');
    }
    lista[indice] = this.datos.cambio(lista[indice], registro);
    return this.datos.responder(lista[indice]);
  }

  cambiarActivo(clave: ClaveCatalogoSimple, id: number, activo: boolean): Promise<IRegistroCatalogo> {
    const lista = this.datos.registros[clave];
    const indice = lista.findIndex((item) => item.id === id);
    if (indice < 0) {
      return this.datos.rechazar('El registro ya no existe.');
    }
    lista[indice] = this.datos.cambio(lista[indice], { ...lista[indice], activo });
    return this.datos.responder(lista[indice]);
  }
}

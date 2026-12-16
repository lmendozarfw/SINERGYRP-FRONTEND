import { inject, Injectable } from '@angular/core';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';
import { IAuditoria, IConAuditoria } from '../modelos/auditoria.interface';
import { ClaveCatalogoSimple, IRegistroCatalogo } from '../modelos/catalogo.interface';
import { ICorrida } from '../modelos/corrida.interface';
import { IDepartamento } from '../modelos/departamento.interface';
import { IHorma, IMolde } from '../modelos/horma-molde.interface';
import { IMaterial } from '../modelos/material.interface';
import { IModelo } from '../modelos/modelo.interface';
import { IParametroCombinacion } from '../modelos/parametro-combinacion.interface';
import { IPieza } from '../modelos/pieza.interface';
import { ITipoCambioPrecosto } from '../modelos/tipo-cambio.interface';
import {
  CORRIDAS_PRUEBA,
  DEPARTAMENTOS_PRUEBA,
  FAMILIAS_MATERIAL_PRUEBA,
  HORMAS_PRUEBA,
  MATERIALES_PRUEBA,
  MOLDES_PRUEBA,
  PARAMETROS_COMBINACION_PRUEBA,
  PIEZAS_PRUEBA,
  REGISTROS_CATALOGO_PRUEBA,
  TIPOS_CAMBIO_PRUEBA,
} from './catalogos.datos-prueba';
import { MODELOS_PRUEBA } from './modelos.datos-prueba';

@Injectable({ providedIn: 'root' })
export class AlmacenDatosPrueba {
  private readonly autenticacion = inject(AutenticacionStore);
  readonly latenciaMs = 350;
  readonly registros: Record<ClaveCatalogoSimple, IRegistroCatalogo[]> = structuredClone(REGISTROS_CATALOGO_PRUEBA);
  corridas: ICorrida[] = structuredClone(CORRIDAS_PRUEBA);
  departamentos: IDepartamento[] = structuredClone(DEPARTAMENTOS_PRUEBA);
  hormas: IHorma[] = structuredClone(HORMAS_PRUEBA);
  moldes: IMolde[] = structuredClone(MOLDES_PRUEBA);
  piezas: IPieza[] = structuredClone(PIEZAS_PRUEBA);
  materiales: IMaterial[] = structuredClone(MATERIALES_PRUEBA);
  readonly familias = structuredClone(FAMILIAS_MATERIAL_PRUEBA);
  readonly tiposCambio: ITipoCambioPrecosto[] = structuredClone(TIPOS_CAMBIO_PRUEBA);
  parametros: IParametroCombinacion[] = structuredClone(PARAMETROS_COMBINACION_PRUEBA);
  modelos: IModelo[] = structuredClone(MODELOS_PRUEBA);

  async responder<T>(valor: T): Promise<T> {
    await new Promise((resolver) => setTimeout(resolver, this.latenciaMs));
    return structuredClone(valor);
  }

  async rechazar(mensaje: string): Promise<never> {
    await new Promise((resolver) => setTimeout(resolver, this.latenciaMs));
    throw new Error(mensaje);
  }

  usuarioActual(): string {
    const usuario = this.autenticacion.usuario();
    return usuario?.nombre || usuario?.codigo || 'Usuario de prueba';
  }

  alta<T extends object>(entidad: T): T & IAuditoria {
    return { ...entidad, creadoPor: this.usuarioActual(), creadoEn: new Date(), modificadoPor: null, modificadoEn: null };
  }

  cambio<T extends IConAuditoria>(anterior: IConAuditoria | undefined, entidad: T): T {
    return {
      ...entidad,
      creadoPor: anterior?.creadoPor ?? entidad.creadoPor,
      creadoEn: anterior?.creadoEn ?? entidad.creadoEn,
      modificadoPor: this.usuarioActual(),
      modificadoEn: new Date(),
    };
  }

  siguienteId(elementos: { id?: number }[]): number {
    return elementos.reduce((mayor, elemento) => Math.max(mayor, elemento.id ?? 0), 0) + 1;
  }
}

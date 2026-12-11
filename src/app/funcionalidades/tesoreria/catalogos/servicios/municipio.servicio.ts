import { inject, Injectable } from '@angular/core';
import { HttpContext } from '@angular/common/http';
import { ApiServicio } from '@nucleo/servicios/api.servicio';
import { firstValueFrom } from 'rxjs';
import { IPaginacion } from '@nucleo/interfaces';
import {
  IActualizarMunicipio,
  ICrearMunicipio,
  IMunicipioRegistro,
  IMunicipioSelector,
} from '../modelos/municipio.interface';

@Injectable({ providedIn: 'root' })
export class MunicipioServicio {
  private readonly api = inject(ApiServicio);
  private readonly urlBase = 'municipios';

  async crear(datos: ICrearMunicipio): Promise<number> {
    return await firstValueFrom(this.api.post<number>(`${this.urlBase}`, datos));
  }

  async actualizar(id: number, datos: IActualizarMunicipio): Promise<number> {
    return await firstValueFrom(this.api.put<number>(`${this.urlBase}/${id}`, datos));
  }

  async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<IMunicipioRegistro>> {
    return await firstValueFrom(this.api.get<IPaginacion<IMunicipioRegistro>>(`${this.urlBase}`, { pagina, registros }, contexto));
  }

  async obtenerParaSelector(estadoId?: number, contexto?: HttpContext): Promise<IMunicipioSelector[]> {
    const params = estadoId ? { estadoId } : undefined;
    return await firstValueFrom(this.api.get<IMunicipioSelector[]>(`${this.urlBase}/selector`, params, contexto));
  }

  async eliminar(id: number): Promise<number> {
    return await firstValueFrom(this.api.delete<number>(`${this.urlBase}/${id}`));
  }
}

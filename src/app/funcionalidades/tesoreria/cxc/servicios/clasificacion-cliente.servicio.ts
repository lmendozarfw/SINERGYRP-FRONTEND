import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';

export interface IClasificacionClienteApi {
    id: number;
    codigo: string;
    descripcion: string;
    activo: boolean;
}

@Injectable({ providedIn: 'root' })
export class ClasificacionClienteServicio {
    private readonly api = inject(ApiServicio);
    private readonly url = 'cxc/clasificaciones-cliente';

    listar(): Promise<IClasificacionClienteApi[]> {
        return firstValueFrom(this.api.get<IClasificacionClienteApi[]>(this.url));
    }

    crear(datos: { codigo: string; descripcion: string }): Promise<IClasificacionClienteApi> {
        return firstValueFrom(this.api.post<IClasificacionClienteApi>(this.url, datos));
    }

    actualizar(id: number, datos: { codigo: string; descripcion: string; activo: boolean }): Promise<IClasificacionClienteApi> {
        return firstValueFrom(this.api.put<IClasificacionClienteApi>(`${this.url}/${id}`, datos));
    }

    eliminar(id: number): Promise<number> {
        return firstValueFrom(this.api.delete<number>(`${this.url}/${id}`));
    }
}

import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';
import { IConceptoMovimientoCxc, IGuardarConceptoMovimientoCxc } from '../modelos/concepto-movimiento-cxc.interface';

@Injectable({ providedIn: 'root' })
export class ConceptoMovimientoCxcServicio {
    private readonly api = inject(ApiServicio);
    private readonly url = 'cxc/conceptos-movimiento';

    listar(): Promise<IConceptoMovimientoCxc[]> {
        return firstValueFrom(this.api.get<IConceptoMovimientoCxc[]>(this.url));
    }

    crear(datos: Omit<IGuardarConceptoMovimientoCxc, 'activo'>): Promise<IConceptoMovimientoCxc> {
        return firstValueFrom(this.api.post<IConceptoMovimientoCxc>(this.url, datos));
    }

    actualizar(id: number, datos: IGuardarConceptoMovimientoCxc): Promise<IConceptoMovimientoCxc> {
        return firstValueFrom(this.api.put<IConceptoMovimientoCxc>(`${this.url}/${id}`, datos));
    }

    eliminar(id: number): Promise<number> {
        return firstValueFrom(this.api.delete<number>(`${this.url}/${id}`));
    }
}

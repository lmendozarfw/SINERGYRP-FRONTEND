import { HttpContext } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';
import { IPaginacion } from '@nucleo/interfaces';
import { ISesionUsuario } from '../modelos/sesion-usuario.interface';

@Injectable({ providedIn: 'root' })
export class SesionUsuarioServicio {
    private readonly api = inject(ApiServicio);
    private readonly urlBase = 'sesiones';

    async obtenerTodo(pagina = 1, registros = 10, contexto?: HttpContext): Promise<IPaginacion<ISesionUsuario>> {
        return await firstValueFrom(
            this.api.get<IPaginacion<ISesionUsuario>>(this.urlBase, { pagina, registros }, contexto)
        );
    }

    async revocar(id: string): Promise<void> {
        await firstValueFrom(this.api.put<void>(`${this.urlBase}/${id}/revocar`, {}));
    }

    async revocarVarios(ids: string[]): Promise<void> {
        await Promise.all(ids.map((id) => this.revocar(id)));
    }

    async revocarTodas(idUsuario?: number): Promise<void> {
        const cuerpo = idUsuario ? { idUsuario } : {};
        await firstValueFrom(this.api.put<void>(`${this.urlBase}/revocar-todas`, cuerpo));
    }
}

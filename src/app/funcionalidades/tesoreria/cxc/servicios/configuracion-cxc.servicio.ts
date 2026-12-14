import { inject, Injectable } from '@angular/core';
import { ApiServicio } from '@nucleo/servicios';
import { firstValueFrom } from 'rxjs';
import { IPaginacion } from '@nucleo/interfaces';
import { IMoneda } from '@funcionalidades/tesoreria/catalogos/modelos/moneda.interface';
import { IConfiguracionCxc, IGuardarConfiguracionCxc } from '../modelos/configuracion-cxc.interface';

export interface IOpcionCatalogo {
    id: number;
    codigo: string;
    descripcion: string;
}

@Injectable({ providedIn: 'root' })
export class ConfiguracionCxcServicio {
    private readonly api = inject(ApiServicio);

    obtener(): Promise<IConfiguracionCxc> {
        return firstValueFrom(this.api.get<IConfiguracionCxc>('cxc/configuracion'));
    }

    guardar(datos: IGuardarConfiguracionCxc): Promise<IConfiguracionCxc> {
        return firstValueFrom(this.api.put<IConfiguracionCxc>('cxc/configuracion', datos));
    }

    async monedas(): Promise<IMoneda[]> {
        const pagina = await firstValueFrom(this.api.get<IPaginacion<IMoneda>>('monedas', { pagina: 1, registros: 100 }));
        return (pagina.elementos ?? []).filter(moneda => moneda.activo);
    }

    catalogoSat(catalogo: 'formas-pago' | 'metodos-pago' | 'usos-cfdi'): Promise<IOpcionCatalogo[]> {
        return firstValueFrom(this.api.get<IOpcionCatalogo[]>(`catalogos-sat/${catalogo}/selector`));
    }
}

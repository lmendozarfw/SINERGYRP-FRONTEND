import { inject, Injectable } from "@angular/core";
import { AutenticacionServicio } from "../servicios/autenticacion.servicio";
import { Comando } from "@nucleo/interfaces/comando.interface";
import { AlmacenamientoLocalServicio } from "@nucleo/servicios/almacenamiento.servicio";

export interface InicioSesionComando {
    codigo: string;
    contrasena: string;
    organizacionCodigo: string;
}

@Injectable({ providedIn: 'root' })
export class InicioSesionCasoUso implements Comando<InicioSesionComando, string> {
    private readonly authService = inject(AutenticacionServicio);
    private readonly almacenamiento = inject(AlmacenamientoLocalServicio);

    async ejecutar(comando: InicioSesionComando): Promise<string> {
        if (!comando.organizacionCodigo) {
            throw new Error('La empresa es obligatoria.');
        }
        if (!comando.codigo || !comando.contrasena) {
            throw new Error('El nombre de usuario y la contraseña son obligatorios.');
        }

        const respuesta = await this.authService.iniciarSesion(comando);
        this.almacenamiento.establecer('token_acceso', respuesta.tokenAcceso);
        return respuesta.tokenAcceso;
    }
}

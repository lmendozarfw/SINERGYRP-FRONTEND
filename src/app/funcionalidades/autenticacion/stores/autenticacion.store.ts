import { patchState, signalStore, withComputed, withMethods, withState } from "@ngrx/signals";
import { computed, inject } from "@angular/core";
import { InicioSesionCasoUso, InicioSesionComando } from "../casos-uso/inicio-sesion.caso-uso";
import { IYo } from "../modelos/auth";
import { AlmacenamientoLocalServicio, TipoAlmacenamientoLocalEnum } from "@nucleo/servicios/almacenamiento.servicio";
import { ManejadorErroresServicio } from "@nucleo/servicios/manejador-errores.servicio";
import { AutenticacionServicio } from "../servicios/autenticacion.servicio";

type AutenticacionEstado = {
  usuario: IYo | null;
  permisos: string[];
  roles: string[];
  token: string | null;
  cargando: boolean;
  error: string | null;
};

const AutenticacionEstadoInicial: AutenticacionEstado = {
  usuario: null,
  permisos: [],
  roles: [],
  token: null,
  cargando: false,
  error: null,
};

export const AutenticacionStore = signalStore(

  { providedIn: 'root' },

  withState<AutenticacionEstado>(() => {
    const almacenamientoServicio = inject(AlmacenamientoLocalServicio);
    return {
      usuario: almacenamientoServicio.obtener<IYo>(TipoAlmacenamientoLocalEnum.USUARIO),
      permisos: almacenamientoServicio.obtener<string[]>(TipoAlmacenamientoLocalEnum.PERMISOS) ?? [],
      roles: almacenamientoServicio.obtener<string[]>(TipoAlmacenamientoLocalEnum.ROLES) ?? [],
      token: almacenamientoServicio.obtener<string>(TipoAlmacenamientoLocalEnum.TOKEN_ACCESO) ?? null,
      cargando: false,
      error: null,
    };
  }),
  withComputed(({ usuario: user, permisos, token }) => ({
    isAuthenticated: computed(() => !!user() && !!permisos() && !!token()),
  })),
  withMethods(
    (
      store,
      almacenamientoServicio = inject(AlmacenamientoLocalServicio),
      iniciarSesionCasoUso = inject(InicioSesionCasoUso),
      manejadorErroresServicio = inject(ManejadorErroresServicio),
      autenticacionServicio = inject(AutenticacionServicio)
    ) => ({

      almacenarToken(token: string) {
        patchState(store, { token });
      },

      almacenarPermisos(permisos: string[]) {
        patchState(store, { permisos });
      },

      async cerrarSesion() {
        patchState(store, {cargando: true});
        await autenticacionServicio.cerrarSesion();
        patchState(store, AutenticacionEstadoInicial);
        almacenamientoServicio.limpiar();
      },

      almacenarUsuario(usuario: IYo) {
        patchState(store, {usuario});
      },

      almacenarRoles(roles: string[]) {
        patchState(store, { roles });
      }
      ,
      async inicioSesion(comando: InicioSesionComando) {
        patchState(store, {
          cargando: true,
          error: null,
        });

        try {
          const token = await iniciarSesionCasoUso.ejecutar(comando);
          this.almacenarToken(token);
          patchState(store, {
            cargando: false,
          });
        } catch (error: unknown) {
          const respuesError = manejadorErroresServicio.interpretar(error);
          patchState(store, {
            cargando: false,
            error: respuesError.mensaje
          });
        }
      },

      async yo() {
        patchState(store, {
          cargando: true,
          error: null,
        });

        try {
          const respuesta = await autenticacionServicio.yo();
          console.log({respuesta});
          // const user: IUserAuth = response.user;

          this.almacenarUsuario(respuesta);
          this.almacenarPermisos(respuesta.permisos);
          this.almacenarRoles(respuesta.roles);

          almacenamientoServicio.establecer(TipoAlmacenamientoLocalEnum.USUARIO, respuesta);
          almacenamientoServicio.establecer(TipoAlmacenamientoLocalEnum.PERMISOS, respuesta.permisos);
          almacenamientoServicio.establecer(TipoAlmacenamientoLocalEnum.ROLES, respuesta.roles);

          patchState(store, {
            cargando: false,
          });
        } catch (error: any) {
          const respuesError = manejadorErroresServicio.interpretar(error);
          patchState(store, {
            cargando: false,
            error: respuesError.mensaje
          });
        }
      },
    }),
  ),
);

import { Component, computed, effect, inject, OnInit, signal, untracked, viewChild } from '@angular/core';
import { FieldTree, FormField, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputPassword } from 'primeng/inputpassword';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { PIcon } from '@primeicons/angular';
import { DialogoConfirmacionServicio, EtiquetaFormularioComponente, IslaNotificacionesServicio, MensajeAyudaErrorComponente, QrScannerComponente } from '@compartido/componentes';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';
import { InicioSesionComando } from '@funcionalidades/autenticacion/casos-uso/inicio-sesion.caso-uso';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';
import { IOrganizacionSelector, OrganizacionStore } from '@compartido/organizacion';
import { AlmacenamientoLocalServicio, TipoAlmacenamientoLocalEnum } from '@nucleo/servicios';

export interface ICredencialQR {
  usuario: string;
  contrasena: string;
}

export interface IInicioSesionModelo {
  empresa: string;
  usuario: string;
  contrasena: string;
}

export function interpretarQR(raw: string): ICredencialQR | null {
  const texto = raw.trim();
  if (!texto) return null;
  // El codigo QR del gafete tiene solo el numero de empleado
  return convertirACredenciales(texto, texto);
}

function convertirACredenciales(usuario: unknown, contrasena: unknown): ICredencialQR | null {
  const nombreUsuario = String(usuario ?? '').trim();
  const secreto = String(contrasena ?? '');
  return nombreUsuario && secreto ? { usuario: nombreUsuario, contrasena: secreto } : null;
}

@Component({
  selector: 'app-login-page',
  templateUrl: './inicio-sesion.pagina.html',
  imports: [
    FormField,
    EtiquetaFormularioComponente,
    MensajeAyudaErrorComponente,
    QrScannerComponente,
    InputText,
    InputPassword,
    IconField,
    InputIcon,
    Select,
    ButtonDirective,
    PIcon
  ],
})
export class InicioSesionPagina implements OnInit {
  authStore = inject(AutenticacionStore);
  organizacionStore = inject(OrganizacionStore);
  almacenamientoServicio = inject(AlmacenamientoLocalServicio);
  confirmacionServicio = inject(DialogoConfirmacionServicio);
  rutas = inject(Router);
  private readonly notificaciones = inject(IslaNotificacionesServicio);
  private readonly qrScanner = viewChild(QrScannerComponente);

  readonly formulario: FieldTree<IInicioSesionModelo> = form(
    signal<IInicioSesionModelo>({
      empresa: '',
      usuario: '',
      contrasena: ''
    }),
    (campo) => {
      required(campo.empresa, { message: 'Selecciona una empresa' });
      required(campo.usuario, { message: 'El usuario es obligatorio' });
      required(campo.contrasena, { message: 'La contraseña es obligatoria' });
    },
  );

  readonly mode = signal<'qr' | 'manual'>('qr');
  readonly badgeCredentials = signal<ICredencialQR | null>(null);
  readonly passwordMask = signal(true);

  readonly organizacionesSelector = computed<IOpcionSelector[]>(() =>
    this.organizacionStore.organizacionesSelector().map(organizacion => ({
      etiqueta: `${organizacion.nombre}`,
      valor: String(organizacion.id),
    })),
  );

  constructor() {
    effect(() => {
      const organizaciones: IOrganizacionSelector[] = this.organizacionStore.organizacionesSelector();
      if (organizaciones.length === 0 || organizaciones.length > 1) return;

      untracked(() => {
        if (!this.formulario.empresa().value()) {
          this.formulario.empresa().value.set(String(organizaciones[0].id));
        }
      });
    });
  }

  ngOnInit(): void {
    this.organizacionStore.obtenerParaSelector();
    this.comprobarTokenAccesoAlmacenado();
  }

  toggleMode(): void {
    this.badgeCredentials.set(null);
    this.mode.update((mode) => (mode === 'qr' ? 'manual' : 'qr'));
  }

  togglePasswordMask(): void {
    this.passwordMask.update((mask) => !mask);
  }

  recoverPassword(): void {
    this.notificaciones.informacion(
      'Recuperación de contraseña',
      'Contacta al administrador de tu espacio corporativo.',
    );
  }

  async onBadgeScanned(decodedText: string): Promise<void> {
    if (this.authStore.cargando()) return;
    const credentials = interpretarQR(decodedText);
    if (!credentials) {
      this.notificaciones.advertencia('El QR escaneado no contiene credenciales válidas');
      this.resumeScanner();
      return;
    }
    this.badgeCredentials.set(credentials);
    await this.entrar();
  }

  async onSubmit(): Promise<void> {
    if (this.authStore.cargando()) return;

    this.formulario().markAsTouched();
    if (this.formulario().invalid()) {
      return;
    }

    await this.entrar();
  }

  private resumeScanner(): void {
    this.qrScanner()?.resume();
  }

  private comandoActual(): InicioSesionComando | null {
    const empresa = this.formulario.empresa().value();

    if (!empresa) {
      this.formulario.empresa().markAsTouched();
      this.notificaciones.advertencia('Selecciona una empresa');
      if (this.mode() === 'qr') this.resumeScanner();
      return null;
    }

    if (this.mode() === 'qr') {
      const credenciales = this.badgeCredentials();
      if (!credenciales) {
        this.notificaciones.advertencia('Escanea el QR de tu gafete');
        this.resumeScanner();
        return null;
      }
      return { codigo: credenciales.usuario, contrasena: credenciales.contrasena, idOrganizacion: empresa };
    }

    return {
      codigo: this.formulario.usuario().value() ?? '',
      contrasena: this.formulario.contrasena().value() ?? '',
      idOrganizacion: empresa
    };
  }

  private async entrar(): Promise<void> {
    const comando = this.comandoActual();
    if (!comando) return;

    await this.authStore.inicioSesion(comando);

    const error = this.authStore.error();
    if (error) {
      if (this.mode() === 'qr') {
        this.badgeCredentials.set(null);
        this.resumeScanner();
      }
      this.notificaciones.error('No se pudo iniciar sesión', error);
      return;
    }

    await this.rutas.navigate(['/app/inicio']);
  }

  comprobarTokenAccesoAlmacenado() {
    const tokenAcceso = this.almacenamientoServicio.obtener<string>(TipoAlmacenamientoLocalEnum.TOKEN_ACCESO);
    if (!tokenAcceso) {
      return;
    }
    setTimeout(() => {
      this.confirmacionServicio.mostrar({
        titulo: 'Sesión guardada',
        mensaje: 'Se ha detectado una sesión almacenada. ¿Deseas ingresar automaticamente?',
        textoAceptar: 'Aceptar',
        textoCancelar: 'Cancelar',
        tipo: 'pregunta',
        alConfirmar: () => {
          this.rutas.navigate(['app', 'inicio']);
        },
      });
    }, 1000);
  }
}

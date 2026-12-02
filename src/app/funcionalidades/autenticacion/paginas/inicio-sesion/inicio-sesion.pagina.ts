import { Component, inject, signal, viewChild } from '@angular/core';
import { FieldTree, FormField, form, required } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { ButtonDirective } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputPassword } from 'primeng/inputpassword';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { PIcon } from '@primeicons/angular';
import { EtiquetaFormularioComponente } from '@compartido/componentes/etiqueta-formulario/etiqueta-formulario.componente';
import { MensajeAyudaErrorComponente } from '@compartido/componentes/mesaje-ayuda-error/mensaje-ayuda-error.componente';
import { QrScannerComponente } from '@compartido/componentes/qr-scanner/qr-scanner.componente';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';
import { AvisosServicio } from '@nucleo/servicios/aviso.servicio';
import { InicioSesionComando } from '@funcionalidades/autenticacion/casos-uso/inicio-sesion.caso-uso';
import { IOpcionSelector } from '@compartido/interfaces/selector.interface';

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
    Checkbox,
    ButtonDirective,
    PIcon
  ],
})
export class InicioSesionPagina {
  authStore = inject(AutenticacionStore);
  rutas = inject(Router);
  private readonly avisos = inject(AvisosServicio);
  private readonly qrScanner = viewChild(QrScannerComponente);

  readonly empresas: IOpcionSelector[] = [
    { etiqueta: 'Grupo Raudal', valor: 'grupo-raudal' },
    { etiqueta: 'Industrias del Norte', valor: 'industrias-norte' },
    { etiqueta: 'Comercial Delta', valor: 'comercial-delta' },
    { etiqueta: 'Organización Vertice', valor: 'organizacion-vertice' },
  ];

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

  toggleMode(): void {
    this.badgeCredentials.set(null);
    this.mode.update((mode) => (mode === 'qr' ? 'manual' : 'qr'));
  }

  togglePasswordMask(): void {
    this.passwordMask.update((mask) => !mask);
  }

  recoverPassword(): void {
    this.avisos.informacion(
      'Recuperación de contraseña',
      'Contacta al administrador de tu espacio corporativo.',
    );
  }

  async onBadgeScanned(decodedText: string): Promise<void> {
    if (this.authStore.cargando()) return;
    const credentials = interpretarQR(decodedText);
    if (!credentials) {
      this.avisos.advertencia('El QR escaneado no contiene credenciales válidas');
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
      this.avisos.advertencia('Selecciona una empresa');
      if (this.mode() === 'qr') this.resumeScanner();
      return null;
    }

    if (this.mode() === 'qr') {
      const credenciales = this.badgeCredentials();
      if (!credenciales) {
        this.avisos.advertencia('Escanea el QR de tu gafete');
        this.resumeScanner();
        return null;
      }
      return { nombreUsuario: credenciales.usuario, contrasena: credenciales.contrasena };
    }

    return {
      nombreUsuario: this.formulario.usuario().value() ?? '',
      contrasena: this.formulario.contrasena().value() ?? '',
    };
  }

  private async entrar(): Promise<void> {
    const comando = this.comandoActual();
    if (!comando) return;

    // await this.authStore.inicioSesion(comando);

    // const error = this.authStore.error();
    // if (error) {
    //   if (this.mode() === 'qr') {
    //     this.badgeCredentials.set(null);
    //     this.resumeScanner();
    //   }
    //   this.avisos.error('No se pudo iniciar sesión', error);
    //   return;
    // }

    await this.rutas.navigate(['/app/inicio']);
  }
}

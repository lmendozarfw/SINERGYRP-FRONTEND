import { computed, inject, Injectable, signal } from '@angular/core';
import { Router } from '@angular/router';
import { AutenticacionStore } from '@funcionalidades/autenticacion/stores/autenticacion.store';

export interface ElementoMenu {
  id?: string;
  etiqueta: string;
  icono: string;
  ruta?: string;
  distintivo?: string;
  hijos?: ElementoMenu[];
}

export interface SeccionMenu {
  titulo: string;
  elementos: ElementoMenu[];
}

export interface AccionUsuarioMenu {
  clave: string;
  etiqueta: string;
  icono: string;
  peligro?: boolean;
}

const SECCIONES_MENU: SeccionMenu[] = [
  {
    titulo: 'Principal',
    elementos: [
      { id: 'inicio', etiqueta: 'Inicio', icono: 'home', ruta: '/app/inicio' },
      {
        etiqueta: 'Producción',
        icono: 'hammer',
        hijos: [
          { etiqueta: 'Órdenes de producción', icono: 'clipboard', ruta: '/app/configuration' },
          { etiqueta: 'Programación', icono: 'calendar', ruta: '/app/configuration' },
          { etiqueta: 'Control de calidad', icono: 'shield', ruta: '/app/configuration' },
          { etiqueta: 'Registro de mermas', icono: 'box', ruta: '/app/configuration' },
          { etiqueta: 'Tiempos y operarios', icono: 'clock', ruta: '/app/configuration' },
        ],
      },
      {
        etiqueta: 'Ingeniería de producto',
        icono: 'wrench',
        hijos: [
          { etiqueta: 'Nuevo producto', icono: 'file-plus', ruta: '/app/ingenieria-producto/modelos/nuevo' },
          { etiqueta: 'Modelos y colecciones', icono: 'palette', ruta: '/app/ingenieria-producto/modelos' },
          { etiqueta: 'Combinaciones', icono: 'th-large', ruta: '/app/ingenieria-producto/combinaciones' },
          { etiqueta: 'Versiones', icono: 'history', ruta: '/app/ingenieria-producto/versiones' },
          { etiqueta: 'Catálogos de ingeniería', icono: 'list', ruta: '/app/ingenieria-producto/catalogos' },
        ],
      },
      { etiqueta: 'Diseño y desarrollo', icono: 'inbox', ruta: '/app/configuration', distintivo: '3' },
      {
        etiqueta: 'Inventarios y almacenes',
        icono: 'warehouse',
        hijos: [
          { etiqueta: 'Stock por almacén', icono: 'box', ruta: '/app/configuration' },
          { etiqueta: 'Movimientos', icono: 'sync', ruta: '/app/configuration' },
          { etiqueta: 'Recepciones', icono: 'truck', ruta: '/app/configuration' },
          { etiqueta: 'Transferencias', icono: 'truck', ruta: '/app/configuration' },
          { etiqueta: 'Conteos físicos', icono: 'clipboard', ruta: '/app/configuration' },
        ],
      },
      {
        etiqueta: 'Tesorería',
        icono: 'wallet',
        hijos: [
          { etiqueta: 'Catálogos', icono: 'list', ruta: '/app/tesoreria/catalogos' },
        ],
      },
      {
        etiqueta: 'Cuentas por cobrar',
        icono: 'credit-card',
        hijos: [
          { etiqueta: 'Configuración', icono: 'cog', ruta: '/app/tesoreria/cuentas-por-cobrar/configuracion' },
          { etiqueta: 'Documentos', icono: 'file', ruta: '/app/tesoreria/cuentas-por-cobrar/documentos' },
          { etiqueta: 'Clientes', icono: 'users', ruta: '/app/clientes' },
          { etiqueta: 'Cobros', icono: 'money-bill', ruta: '' },
          { etiqueta: 'Nueva factura', icono: 'receipt', ruta: '/app/tesoreria/cuentas-por-cobrar/documentos/nueva-factura' },
          { etiqueta: 'Nueva nota de cargo', icono: 'plus', ruta: '/app/tesoreria/cuentas-por-cobrar/documentos/nueva-nota-cargo' },
          { etiqueta: 'Nueva nota de crédito', icono: 'minus', ruta: '/app/tesoreria/cuentas-por-cobrar/documentos/nueva-nota-credito' },
          { etiqueta: 'Aplicaciones de cobros', icono: 'credit-card', ruta: '/app/tesoreria/cuentas-por-cobrar/aplicaciones-cobro' },
        ],
      },
      {
        etiqueta: 'Cuentas por pagar',
        icono: 'credit-card',
        hijos: [
          { etiqueta: 'Configuración', icono: 'cog', ruta: '/app/tesoreria/cuentas-por-pagar/configuracion' },
          { etiqueta: 'Proveedores', icono: 'users', ruta: '/app/proveedores' },
          { etiqueta: 'Pagos', icono: 'money-bill', ruta: '' },
          { etiqueta: 'Aplicaciones de pagos', icono: 'credit-card', ruta: '' },
        ],
      },
      {
        etiqueta: 'Reportes',
        icono: 'chart-bar',
        hijos: [
          { etiqueta: 'Ventas', icono: 'chart-line', ruta: '/app/configuration' },
          { etiqueta: 'Producción', icono: 'chart-bar', ruta: '/app/configuration' },
          { etiqueta: 'Inventarios', icono: 'warehouse', ruta: '/app/configuration' },
          { etiqueta: 'Financieros', icono: 'dollar', ruta: '/app/configuration' },
          { etiqueta: 'Dashboard ejecutivo', icono: 'th-large', ruta: '/app/configuration' },
        ],
      },
      { etiqueta: 'Búsquedas', icono: 'search', ruta: '/app/configuration' },
    ],
  },
  {
    titulo: 'Administración',
    elementos: [
      {
        etiqueta: 'Recursos humanos',
        icono: 'users',
        hijos: [
          { etiqueta: 'Empleados', icono: 'user', ruta: '/app/configuration' },
          { etiqueta: 'Asistencias', icono: 'calendar', ruta: '/app/configuration' },
          { etiqueta: 'Nóminas', icono: 'money-bill', ruta: '/app/configuration' },
          { etiqueta: 'Vacaciones', icono: 'calendar', ruta: '/app/configuration' },
          { etiqueta: 'Capacitación', icono: 'book', ruta: '/app/configuration' },
        ],
      },
      {
        etiqueta: 'Administración',
        icono: 'briefcase',
        hijos: [
          { etiqueta: 'Usuarios y roles', icono: 'user', ruta: '/app/configuration' },
          { etiqueta: 'Permisos', icono: 'key', ruta: '/app/configuration' },
          { etiqueta: 'Parámetros', icono: 'sliders-h', ruta: '/app/configuration' },
          { etiqueta: 'Sucursales', icono: 'building', ruta: '/app/configuration' },
          { etiqueta: 'Calendario laboral', icono: 'calendar', ruta: '/app/configuration' },
        ],
      },
      {
        etiqueta: 'Seguridad',
        icono: 'shield',
        hijos: [
          { etiqueta: 'Auditoría', icono: 'eye', ruta: '/app/configuration' },
          { etiqueta: 'Respaldos', icono: 'sync', ruta: '/app/configuration' },
          { etiqueta: 'Políticas de acceso', icono: 'lock', ruta: '/app/configuration' },
        ],
      },
      {
        etiqueta: 'Documentos',
        icono: 'file',
        hijos: [
          { etiqueta: 'Expedientes', icono: 'file', ruta: '/app/configuration' },
          { etiqueta: 'Contratos', icono: 'file', ruta: '/app/configuration' },
          { etiqueta: 'Manuales', icono: 'book', ruta: '/app/configuration' },
        ],
      },
    ],
  },
  {
    titulo: 'Sistema',
    elementos: [
      {
        etiqueta: 'Configuración',
        ruta: '/app/configuracion',
        icono: 'cog',
        hijos: [
          { etiqueta: 'Unidades de negocio', icono: 'building', ruta: '/app/configuracion/unidades-negocio' },
          { etiqueta: 'Emisores fiscales', icono: 'bell', ruta: '/app/configuracion/emisores-fiscales' },
          { etiqueta: 'Series y folios', icono: 'asterisk', ruta: '/app/configuracion/series-folios' },
          {
            etiqueta: 'Restricciones de acceso',
            icono: 'lock',
            ruta: '/app/configuracion/restricciones-acceso'
          },
          {
            etiqueta: 'Sesiones de usuarios',
            icono: 'sign-in',
            ruta: '/app/configuracion/sesiones-usuarios'
          }
        ],
      },
      { etiqueta: 'Componentes', icono: 'question-circle', ruta: '/design-system' },
      { etiqueta: 'Ayuda', icono: 'question-circle', ruta: '/design-system' },
    ],
  },
];

const ACCIONES_USUARIO: AccionUsuarioMenu[] = [
  { clave: 'perfil', etiqueta: 'Mi perfil', icono: 'user' },
  { clave: 'configuracion', etiqueta: 'Configuración', icono: 'cog' },
  {
    clave: 'cerrar-sesion', etiqueta: 'Cerrar sesión', icono: 'sign-out', peligro: true
  },
];

const RUTA_INICIAL = '/app/inicio';

@Injectable({ providedIn: 'root' })
export class MenuServicio {
  private readonly autenticacionStore = inject(AutenticacionStore);
  private readonly rutas = inject(Router);

  private readonly estadoElementoActivo = signal(RUTA_INICIAL);
  private readonly estadoElementosExpandidos = signal<ReadonlySet<string>>(new Set());

  readonly secciones = SECCIONES_MENU;
  readonly accionesUsuario = ACCIONES_USUARIO;
  readonly elementoActivo = this.estadoElementoActivo.asReadonly();

  estaSubmenuAbierto(titulo: string): boolean {
    return this.estadoElementosExpandidos().has(titulo);
  }

  estaElementoActivo(elemento: ElementoMenu): boolean {
    const activo = this.estadoElementoActivo();
    return activo === elemento.ruta || !!elemento.hijos?.some((hijo) => hijo.ruta === activo);
  }

  alternarSubmenu(elemento: ElementoMenu): boolean {
    const navega = !!elemento.ruta;

    if (navega) {
      this.abrir(elemento);
    }

    this.estadoElementosExpandidos.update((expandidos) => {
      const siguientes = new Set(expandidos);
      if (siguientes.has(elemento.etiqueta)) {
        siguientes.delete(elemento.etiqueta);
      } else {
        siguientes.add(elemento.etiqueta);
      }
      return siguientes;
    });

    return navega;
  }

  abrir(elemento: ElementoMenu): void {
    this.estadoElementoActivo.set(elemento.ruta ?? '');

    if (elemento.ruta) {
      void this.rutas.navigateByUrl(elemento.ruta);
    }
  }

  async ejecutarAccionUsuario(accion: AccionUsuarioMenu): Promise<void> {
    switch (accion.clave) {
      case 'perfil':
      case 'configuracion':
        void this.rutas.navigateByUrl('/app/configuracion');
        break;
      case 'ayuda':
        void this.rutas.navigateByUrl('/design-system');
        break;
      case 'cerrar-sesion':
        await this.cerrarSesion();
        break;
    }
  }

  async cerrarSesion(): Promise<void> {
    await this.autenticacionStore.cerrarSesion();
    await this.rutas.navigate(['/', 'auth', 'inicio-sesion']);
  }
}

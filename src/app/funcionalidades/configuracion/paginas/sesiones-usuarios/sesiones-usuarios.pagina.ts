import { DatePipe } from '@angular/common';
import { Component, computed, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { Paginator, PaginatorState } from 'primeng/paginator';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { BarraAccionesMasivasComponente, DialogoConfirmacionServicio, EncabezadoPaginaComponente } from '@compartido/componentes';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { EstadoSesionUsuario, IResumenSesionesUsuario, ISesionUsuario } from '../../modelos/sesion-usuario.interface';
import { SesionUsuarioStore } from '../../stores/sesion-usuario.store';

@Component({
    selector: 'app-sesiones-usuarios-pagina',
    templateUrl: './sesiones-usuarios.pagina.html',
    imports: [
        BarraAccionesMasivasComponente,
        ButtonDirective,
        DatePipe,
        EncabezadoPaginaComponente,
        FormsModule,
        IconField,
        InputIcon,
        InputText,
        PIcon,
        Paginator,
        Select,
        TableModule,
        Tag
    ]
})
export class SesionesUsuariosPagina implements OnInit, OnDestroy {
    private readonly breadcrumbServicio = inject(BreadcrumbServicio);
    private readonly dialogoConfirmacion = inject(DialogoConfirmacionServicio);
    protected readonly store = inject(SesionUsuarioStore);

    readonly busqueda = signal('');
    readonly filtroEstado = signal<EstadoSesionUsuario | null>(null);
    readonly seleccion = signal<ISesionUsuario[]>([]);

    readonly opcionesEstado = [
        { label: 'Activa', value: 'activa' as EstadoSesionUsuario },
        { label: 'Expirada', value: 'expirada' as EstadoSesionUsuario },
        { label: 'Revocada', value: 'revocada' as EstadoSesionUsuario }
    ];

    private fechaHace(horas: number): string {
        return new Date(Date.now() - horas * 3_600_000).toISOString();
    }

    private fechaEn(dias: number): string {
        return new Date(Date.now() + dias * 86_400_000).toISOString();
    }

    private readonly sesionesEjemplo = signal<ISesionUsuario[]>([
        {
            id: '8d5b2f3a-1f6e-4a2c-9d7b-1a2b3c4d5e6f',
            idUsuario: 1,
            nombreUsuario: 'Luis Mendoza',
            correoUsuario: 'luis.mendoza@sinergy.mx',
            rolUsuario: 'Sistemas',
            idOrganizacion: 1,
            nombreOrganizacion: 'Organización principal',
            fechaCreacion: this.fechaHace(30),
            fechaExpiracion: this.fechaEn(6),
            fechaRevocacion: null,
            fechaUltimaActividad: this.fechaHace(1),
            direccionIp: '187.190.45.21',
            nombreDispositivo: 'Chrome en Windows',
            navegador: 'Chrome 126',
            sistemaOperativo: 'Windows 11',
            tipoDispositivo: 'desktop',
            ubicacionAproximada: 'León, Guanajuato',
            esSesionActual: true
        },
        {
            id: '1a2b3c4d-1111-4222-8333-abcdef123456',
            idUsuario: 2,
            nombreUsuario: 'Ana Torres',
            correoUsuario: 'ana.torres@sinergy.mx',
            rolUsuario: 'Administración',
            idOrganizacion: 1,
            nombreOrganizacion: 'Organización principal',
            fechaCreacion: this.fechaHace(52),
            fechaExpiracion: this.fechaEn(4),
            fechaRevocacion: null,
            fechaUltimaActividad: this.fechaHace(5),
            direccionIp: '201.141.18.9',
            nombreDispositivo: 'Safari en iPhone',
            navegador: 'Safari 17',
            sistemaOperativo: 'iOS 17',
            tipoDispositivo: 'mobile',
            ubicacionAproximada: 'CDMX',
            esSesionActual: false
        },
        {
            id: '2b3c4d5e-2222-4333-9444-bcdef1234567',
            idUsuario: 3,
            nombreUsuario: 'Carlos Medina',
            correoUsuario: 'carlos.medina@sinergy.mx',
            rolUsuario: 'Almacén',
            idOrganizacion: 1,
            nombreOrganizacion: 'Organización principal',
            fechaCreacion: this.fechaHace(96),
            fechaExpiracion: this.fechaEn(1),
            fechaRevocacion: null,
            fechaUltimaActividad: this.fechaHace(12),
            direccionIp: '189.201.77.3',
            nombreDispositivo: 'Edge en Windows',
            navegador: 'Edge 126',
            sistemaOperativo: 'Windows 10',
            tipoDispositivo: 'desktop',
            ubicacionAproximada: 'Querétaro',
            esSesionActual: false
        },
        {
            id: '3c4d5e6f-3333-4444-a555-cdef12345678',
            idUsuario: 4,
            nombreUsuario: 'Daniela Ríos',
            correoUsuario: 'daniela.rios@sinergy.mx',
            rolUsuario: 'Contabilidad',
            idOrganizacion: 1,
            nombreOrganizacion: 'Organización principal',
            fechaCreacion: this.fechaHace(70),
            fechaExpiracion: this.fechaEn(3),
            fechaRevocacion: this.fechaHace(48),
            fechaUltimaActividad: this.fechaHace(50),
            direccionIp: '10.0.0.55',
            nombreDispositivo: 'Firefox en macOS',
            navegador: 'Firefox 127',
            sistemaOperativo: 'macOS Sonoma',
            tipoDispositivo: 'desktop',
            ubicacionAproximada: 'Monterrey',
            esSesionActual: false
        }
    ]);

    protected readonly sesiones = computed(() => {
        const delStore = this.store.sesiones();
        return delStore.length ? delStore : this.sesionesEjemplo();
    });

    protected readonly sesionesFiltradas = computed(() => {
        const termino = this.busqueda().trim().toLowerCase();
        const estado = this.filtroEstado();
        return this.sesiones().filter((sesion) => {
            const coincideBusqueda = !termino || [
                sesion.nombreUsuario,
                sesion.correoUsuario,
                sesion.direccionIp,
                sesion.nombreDispositivo,
                sesion.ubicacionAproximada,
                sesion.navegador,
                sesion.sistemaOperativo
            ].some((valor) => (valor ?? '').toLowerCase().includes(termino));
            const coincideEstado = !estado || this.estadoDe(sesion) === estado;
            return coincideBusqueda && coincideEstado;
        });
    });

    protected readonly seleccionRevocable = computed(() => this.seleccion().filter((sesion) => this.puedeRevocar(sesion)));

    protected readonly resumen = computed<IResumenSesionesUsuario[]>(() => {
        const lista = this.sesiones();
        const activas = lista.filter((s) => this.estadoDe(s) === 'activa').length;
        return [
            { etiqueta: 'Sesiones activas', valor: activas, icono: 'shield', claseIcono: 'bg-ds-success-soft text-ds-success' },
            { etiqueta: 'Revocadas', valor: lista.filter((s) => this.estadoDe(s) === 'revocada').length, icono: 'ban', claseIcono: 'bg-ds-danger-soft text-ds-danger' },
            { etiqueta: 'Expiradas', valor: lista.filter((s) => this.estadoDe(s) === 'expirada').length, icono: 'clock', claseIcono: 'bg-ds-canvas-strong text-ds-muted' },
            { etiqueta: 'Total visibles', valor: lista.length, icono: 'users', claseIcono: 'bg-ds-primary-soft text-ds-primary' }
        ];
    });

    protected readonly paginacion = computed(() => this.store.paginacion());
    protected readonly primeraFila = computed(() => {
        const p = this.paginacion();
        if (!p) return 0;
        return (p.paginaActual - 1) * p.numeroRegistros;
    });
    protected readonly registrosPorPagina = computed(() => this.paginacion()?.numeroRegistros ?? 10);
    protected readonly totalRegistros = computed(() => this.paginacion()?.totalRegistros ?? this.sesionesFiltradas().length);

    constructor() {
        this.breadcrumbServicio.configurar([
            { etiqueta: 'Configuración', llave: 'configuracion', ruta: '/app/configuracion' },
            { etiqueta: 'Sesiones de usuarios', llave: 'sesiones-usuarios', deshabilitado: true }
        ]);
    }

    async ngOnInit(): Promise<void> {
        // await this.store.listar();
    }

    ngOnDestroy(): void {
        this.store.reiniciar();
    }

    async cambiarPagina(evento: PaginatorState): Promise<void> {
        this.limpiarSeleccion();
        const pagina = (evento.page ?? 0) + 1;
        const registros = evento.rows ?? this.registrosPorPagina();
        await this.store.listar(pagina, registros);
    }

    limpiarFiltros(): void {
        this.busqueda.set('');
        this.filtroEstado.set(null);
    }

    limpiarSeleccion(): void {
        this.seleccion.set([]);
    }

    confirmarRevocarSeleccionadas(): void {
        const seleccionadas = this.seleccionRevocable();
        if (!seleccionadas.length) return;

        this.dialogoConfirmacion.mostrar({
            titulo: '¿Revocar sesiones seleccionadas?',
            mensaje: `Se cerrarán ${seleccionadas.length} ${seleccionadas.length === 1 ? 'sesión activa' : 'sesiones activas'}. Los usuarios deberán iniciar sesión de nuevo.`,
            tipo: 'peligro',
            textoAceptar: seleccionadas.length === 1 ? 'Revocar sesión' : 'Revocar sesiones',
            textoCancelar: 'Cancelar',
            alConfirmar: () => { void this.revocarSeleccionadas(); }
        });
    }

    confirmarRevocarTodas(): void {
        this.dialogoConfirmacion.mostrar({
            titulo: '¿Revocar todas las sesiones?',
            mensaje: 'Se cerrarán todas las sesiones activas de los usuarios (excepto las que defina el backend). Esta acción no se puede deshacer.',
            tipo: 'peligro',
            textoAceptar: 'Revocar todas',
            textoCancelar: 'Cancelar',
            alConfirmar: () => { void this.store.revocarTodas(); }
        });
    }

    estadoDe(sesion: ISesionUsuario): EstadoSesionUsuario {
        if (sesion.fechaRevocacion) return 'revocada';
        const expira = new Date(sesion.fechaExpiracion).getTime();
        if (!Number.isNaN(expira) && expira < Date.now()) return 'expirada';
        return 'activa';
    }

    etiquetaEstado(estado: EstadoSesionUsuario): string {
        switch (estado) {
            case 'activa': return 'Activa';
            case 'expirada': return 'Expirada';
            case 'revocada': return 'Revocada';
        }
    }

    severidadEstado(estado: EstadoSesionUsuario): 'success' | 'danger' | 'secondary' {
        switch (estado) {
            case 'activa': return 'success';
            case 'revocada': return 'danger';
            case 'expirada': return 'secondary';
        }
    }

    iconoDispositivo(tipo: ISesionUsuario['tipoDispositivo']): string {
        if (tipo === 'mobile' || tipo === 'tablet') return 'mobile';
        return 'desktop';
    }

    nombreDispositivo(sesion: ISesionUsuario): string {
        if (sesion.nombreDispositivo) return sesion.nombreDispositivo;
        const partes = [sesion.navegador, sesion.sistemaOperativo].filter(Boolean);
        return partes.length ? partes.join(' en ') : 'Dispositivo desconocido';
    }

    iniciales(nombre: string): string {
        return nombre.split(' ').filter(Boolean).slice(0, 2).map((p) => p[0]!.toUpperCase()).join('');
    }

    puedeRevocar(sesion: ISesionUsuario): boolean {
        return this.estadoDe(sesion) === 'activa';
    }

    private async revocarSeleccionadas(): Promise<void> {
        const ids = this.seleccionRevocable().map((sesion) => sesion.id);
        if (!ids.length) return;

        const ok = await this.store.revocarVarios(ids);
        if (ok) this.limpiarSeleccion();
    }
}

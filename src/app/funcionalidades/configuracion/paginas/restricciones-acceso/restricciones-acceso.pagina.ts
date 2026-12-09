import { DatePipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { FieldTree, FormField, form, maxLength, required, validate } from '@angular/forms/signals';
import { BreadcrumbServicio } from '@compartido/componentes/breadcrumb/breadcrumb.servicio';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { DatePicker } from 'primeng/datepicker';
import { Drawer } from 'primeng/drawer';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputText } from 'primeng/inputtext';
import { MultiSelect } from 'primeng/multiselect';
import { Select } from 'primeng/select';
import { TableModule } from 'primeng/table';
import { Tag } from 'primeng/tag';
import { Textarea } from 'primeng/textarea';
import {
    DialogoConfirmacionServicio,
    EncabezadoPaginaComponente,
    EtiquetaFormularioComponente,
    MensajeAyudaErrorComponente
} from '@compartido/componentes';
import {
    IRestriccionAccesoForm,
    IRestriccionAccesoRegistro,
    IResumenRestriccionAcceso,
    IUsuarioRestringible,
    RESTRICCION_ACCESO_FORM_VACIO
} from '@funcionalidades/configuracion/modelos/restriccion-acceso.interface';
import {
    AlcanceRestriccionAccesoEnum,
    EstadoRestriccionAccesoEnum
} from '@funcionalidades/configuracion/enumerables/restriccion-acceso.enum';

@Component({
    selector: 'app-restricciones-acceso-pagina',
    templateUrl: './restricciones-acceso.pagina.html',
    imports: [
        ButtonDirective,
        DatePicker,
        DatePipe,
        Drawer,
        EncabezadoPaginaComponente,
        EtiquetaFormularioComponente,
        FormField,
        FormsModule,
        IconField,
        InputIcon,
        InputText,
        MensajeAyudaErrorComponente,
        MultiSelect,
        PIcon,
        Select,
        TableModule,
        Tag,
        Textarea
    ]
})
export class RestriccionesAccesoPagina {
    private readonly breadcrumbServicio = inject(BreadcrumbServicio);
    private readonly dialogoConfirmacion = inject(DialogoConfirmacionServicio);

    readonly titulo = 'Restricciones de acceso';
    readonly descripcion =
        'Programa periodos en los que el acceso al sistema queda limitado. Úsalo durante inventarios, mantenimientos o auditorías para evitar movimientos no autorizados.';

    protected readonly alcanceTodos = AlcanceRestriccionAccesoEnum.TODOS;

    readonly usuarios: IUsuarioRestringible[] = [
        { id: 1, nombre: 'Ana Torres', correo: 'ana.torres@sinergy.mx', rol: 'Administración' },
        { id: 2, nombre: 'Carlos Medina', correo: 'carlos.medina@sinergy.mx', rol: 'Almacén' },
        { id: 3, nombre: 'Daniela Ríos', correo: 'daniela.rios@sinergy.mx', rol: 'Contabilidad' },
        { id: 4, nombre: 'Luis Mendoza', correo: 'luis.mendoza@sinergy.mx', rol: 'Sistemas' },
        { id: 5, nombre: 'Mariana Salas', correo: 'mariana.salas@sinergy.mx', rol: 'Compras' },
        { id: 6, nombre: 'Rodrigo Pérez', correo: 'rodrigo.perez@sinergy.mx', rol: 'Producción' }
    ];

    readonly opcionesAlcance = [
        { label: 'Todos los usuarios', value: AlcanceRestriccionAccesoEnum.TODOS },
        { label: 'Todos excepto algunos usuarios', value: AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO },
        { label: 'Solo usuarios específicos', value: AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS }
    ];

    readonly opcionesEstado = [
        { label: 'Activo', value: EstadoRestriccionAccesoEnum.ACTIVO },
        { label: 'Programado', value: EstadoRestriccionAccesoEnum.PROGRAMADO },
        { label: 'Finalizado', value: EstadoRestriccionAccesoEnum.FINALIZADO }
    ];

    readonly busqueda = signal('');
    readonly filtroEstado = signal<EstadoRestriccionAccesoEnum | null>(null);
    readonly filtroAlcance = signal<AlcanceRestriccionAccesoEnum | null>(null);

    protected readonly restricciones = signal<IRestriccionAccesoRegistro[]>([
        {
            id: 1,
            idOrganizacion: 1,
            nombre: 'Inventario físico anual',
            mensaje:
                'El sistema permanecerá en modo consulta durante el conteo físico. No se podrán registrar movimientos de inventario.',
            inicio: new Date('2026-12-01T08:00:00'),
            fin: new Date('2026-12-05T18:00:00'),
            estado: EstadoRestriccionAccesoEnum.ACTIVO,
            alcance: AlcanceRestriccionAccesoEnum.TODOS,
            creadoPorId: 1,
            actualizadoPorId: 1,
            creadoEn: new Date('2026-11-24T10:15:00'),
            actualizadoEn: new Date('2026-11-24T10:15:00'),
            excepciones: [],
            usuarios: []
        },
        {
            id: 2,
            idOrganizacion: 1,
            nombre: 'Mantenimiento de bodega central',
            mensaje:
                'La bodega central estará fuera de operación por mantenimiento. Solo el personal autorizado podrá consultar existencias.',
            inicio: new Date('2026-12-02T07:00:00'),
            fin: new Date('2026-12-04T20:00:00'),
            estado: EstadoRestriccionAccesoEnum.ACTIVO,
            alcance: AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO,
            creadoPorId: 4,
            actualizadoPorId: 4,
            creadoEn: new Date('2026-11-28T16:40:00'),
            actualizadoEn: new Date('2026-11-30T09:12:00'),
            excepciones: [
                { id: 1, restriccionAccesoId: 2, usuarioId: 1 },
                { id: 2, restriccionAccesoId: 2, usuarioId: 4 }
            ],
            usuarios: []
        },
        {
            id: 3,
            idOrganizacion: 1,
            nombre: 'Auditoría de sistemas',
            mensaje:
                'Durante la auditoría solo el equipo de sistemas podrá iniciar sesión para revisar configuraciones críticas.',
            inicio: new Date('2026-12-10T09:00:00'),
            fin: new Date('2026-12-12T19:00:00'),
            estado: EstadoRestriccionAccesoEnum.PROGRAMADO,
            alcance: AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS,
            creadoPorId: 1,
            actualizadoPorId: 1,
            creadoEn: new Date('2026-12-01T11:05:00'),
            actualizadoEn: new Date('2026-12-01T11:05:00'),
            excepciones: [],
            usuarios: [
                { id: 1, restriccionAccesoId: 3, usuarioId: 2 },
                { id: 2, restriccionAccesoId: 3, usuarioId: 5 }
            ]
        },
        {
            id: 4,
            idOrganizacion: 1,
            nombre: 'Cierre contable mensual',
            mensaje:
                'Se bloqueó la captura de movimientos para los usuarios de contabilidad mientras se realizó el cierre del periodo.',
            inicio: new Date('2026-11-27T08:00:00'),
            fin: new Date('2026-11-30T22:00:00'),
            estado: EstadoRestriccionAccesoEnum.FINALIZADO,
            alcance: AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS,
            creadoPorId: 3,
            actualizadoPorId: 1,
            creadoEn: new Date('2026-11-20T14:30:00'),
            actualizadoEn: new Date('2026-11-30T22:05:00'),
            excepciones: [],
            usuarios: [
                { id: 1, restriccionAccesoId: 4, usuarioId: 3 },
                { id: 2, restriccionAccesoId: 4, usuarioId: 6 }
            ]
        },
        {
            id: 5,
            idOrganizacion: 1,
            nombre: 'Migración de base de datos',
            mensaje:
                'Acceso suspendido para todos los usuarios durante la ventana de migración del servidor principal.',
            inicio: new Date('2026-11-15T22:00:00'),
            fin: new Date('2026-11-16T04:00:00'),
            estado: EstadoRestriccionAccesoEnum.FINALIZADO,
            alcance: AlcanceRestriccionAccesoEnum.TODOS,
            creadoPorId: 4,
            actualizadoPorId: 4,
            creadoEn: new Date('2026-11-10T09:00:00'),
            actualizadoEn: new Date('2026-11-16T04:10:00'),
            excepciones: [],
            usuarios: []
        },
        {
            id: 6,
            idOrganizacion: 1,
            nombre: 'Capacitación de seguridad',
            mensaje:
                'El acceso se limitará mientras se imparte la capacitación de seguridad. Los facilitadores conservarán el acceso.',
            inicio: new Date('2026-12-18T08:00:00'),
            fin: new Date('2026-12-19T17:00:00'),
            estado: EstadoRestriccionAccesoEnum.PROGRAMADO,
            alcance: AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO,
            creadoPorId: 1,
            actualizadoPorId: 1,
            creadoEn: new Date('2026-12-02T13:20:00'),
            actualizadoEn: new Date('2026-12-02T13:20:00'),
            excepciones: [
                { id: 1, restriccionAccesoId: 6, usuarioId: 1 },
                { id: 2, restriccionAccesoId: 6, usuarioId: 2 },
                { id: 3, restriccionAccesoId: 6, usuarioId: 3 }
            ],
            usuarios: []
        }
    ]);

    protected readonly formulario: FieldTree<IRestriccionAccesoForm> = this.crearFormulario();
    protected readonly drawerVisible = signal(false);
    protected readonly editandoId = signal<number | null>(null);
    protected readonly tituloDrawer = computed(() =>
        this.editandoId() ? 'Editar restricción de acceso' : 'Nueva restricción de acceso'
    );

    protected readonly alcanceSeleccionado = computed(() => this.formulario.alcance().value());
    protected readonly esAlcanceTodos = computed(
        () => this.alcanceSeleccionado() === AlcanceRestriccionAccesoEnum.TODOS
    );
    protected readonly etiquetaUsuarios = computed(() => {
        switch (this.alcanceSeleccionado()) {
            case AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO:
                return 'Usuarios con acceso permitido';
            case AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS:
                return 'Usuarios afectados';
            default:
                return 'Usuarios';
        }
    });
    protected readonly ayudaUsuarios = computed(() => {
        switch (this.alcanceSeleccionado()) {
            case AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO:
                return 'Estos usuarios podrán seguir ingresando al sistema durante la restricción.';
            case AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS:
                return 'Solo estos usuarios verán denegado el acceso durante la restricción.';
            default:
                return '';
        }
    });
    protected readonly resumenAlcance = computed(() => {
        switch (this.alcanceSeleccionado()) {
            case AlcanceRestriccionAccesoEnum.TODOS:
                return 'La restricción aplica a todos los usuarios de la organización.';
            case AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO:
                return 'La restricción aplica a todos los usuarios, excepto a los que selecciones.';
            case AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS:
                return 'La restricción aplica únicamente a los usuarios que selecciones.';
            default:
                return 'Selecciona un alcance para ver cómo se aplicará la restricción.';
        }
    });
    protected readonly cantidadUsuariosSeleccionados = computed(
        () => this.formulario.usuariosSeleccionados().value()?.length ?? 0
    );

    protected readonly resumen = computed<IResumenRestriccionAcceso[]>(() => {
        const registros = this.restricciones();
        return [
            {
                etiqueta: 'Total de restricciones',
                valor: registros.length,
                icono: 'shield',
                claseIcono: 'bg-ds-canvas-strong text-ds-muted'
            },
            {
                etiqueta: 'Programadas',
                valor: registros.filter((item) => item.estado === EstadoRestriccionAccesoEnum.PROGRAMADO).length,
                icono: 'clock',
                claseIcono: 'bg-ds-primary-soft text-ds-primary'
            },
            {
                etiqueta: 'Finalizadas',
                valor: registros.filter((item) => item.estado === EstadoRestriccionAccesoEnum.FINALIZADO).length,
                icono: 'check',
                claseIcono: 'bg-ds-canvas-strong text-ds-muted'
            }
        ];
    });

    protected readonly restriccionesFiltradas = computed(() => {
        const termino = this.busqueda().trim().toLowerCase();
        const estado = this.filtroEstado();
        const alcance = this.filtroAlcance();

        return this.restricciones().filter((restriccion) => {
            const coincideBusqueda =
                !termino ||
                restriccion.nombre.toLowerCase().includes(termino) ||
                restriccion.mensaje.toLowerCase().includes(termino);
            const coincideEstado = !estado || restriccion.estado === estado;
            const coincideAlcance = !alcance || restriccion.alcance === alcance;
            return coincideBusqueda && coincideEstado && coincideAlcance;
        });
    });

    private siguienteId = 7;

    constructor() {
        this.breadcrumbServicio.configurar([
            {
                etiqueta: 'Configuración',
                llave: 'configuracion',
                ruta: '/app/configuracion'
            },
            {
                etiqueta: 'Restricciones de acceso',
                llave: 'restricciones-acceso',
                deshabilitado: true
            }
        ]);
    }

    abrirNuevo(): void {
        this.editandoId.set(null);
        this.reiniciarFormulario(this.formulario);
        this.drawerVisible.set(true);
    }

    editar(restriccion: IRestriccionAccesoRegistro): void {
        this.editandoId.set(restriccion.id);
        this.formulario().reset(this.aFormulario(restriccion));
        this.drawerVisible.set(true);
    }

    cerrarDrawer(): void {
        this.drawerVisible.set(false);
        this.editandoId.set(null);
        this.reiniciarFormulario(this.formulario);
    }

    guardar(): void {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;

        const id = this.editandoId() ?? this.siguienteId++;
        const existente = this.restricciones().find((item) => item.id === id);
        const registro = this.construirRegistro(id, existente);

        if (existente) {
            this.restricciones.update((items) => items.map((item) => (item.id === id ? registro : item)));
        } else {
            this.restricciones.update((items) => [registro, ...items]);
        }

        this.cerrarDrawer();
    }

    eliminar(restriccion: IRestriccionAccesoRegistro): void {
        this.dialogoConfirmacion.mostrar({
            titulo: '¿Eliminar restricción de acceso?',
            mensaje: `Se eliminará "${restriccion.nombre}". Esta acción no se puede deshacer.`,
            tipo: 'peligro',
            textoAceptar: 'Eliminar',
            textoCancelar: 'Cancelar',
            alConfirmar: () => {
                this.restricciones.update((items) => items.filter((item) => item.id !== restriccion.id));
            }
        });
    }

    limpiarFiltros(): void {
        this.busqueda.set('');
        this.filtroEstado.set(null);
        this.filtroAlcance.set(null);
    }

    etiquetaEstado(estado: EstadoRestriccionAccesoEnum): string {
        switch (estado) {
            case EstadoRestriccionAccesoEnum.ACTIVO:
                return 'Activa';
            case EstadoRestriccionAccesoEnum.PROGRAMADO:
                return 'Programada';
            case EstadoRestriccionAccesoEnum.FINALIZADO:
                return 'Finalizada';
        }
    }

    severidadEstado(estado: EstadoRestriccionAccesoEnum): 'success' | 'info' | 'secondary' {
        switch (estado) {
            case EstadoRestriccionAccesoEnum.ACTIVO:
                return 'success';
            case EstadoRestriccionAccesoEnum.PROGRAMADO:
                return 'info';
            case EstadoRestriccionAccesoEnum.FINALIZADO:
                return 'secondary';
        }
    }

    claseIconoEstado(estado: EstadoRestriccionAccesoEnum): string {
        switch (estado) {
            case EstadoRestriccionAccesoEnum.ACTIVO:
                return 'bg-ds-success-soft text-ds-success';
            case EstadoRestriccionAccesoEnum.PROGRAMADO:
                return 'bg-ds-primary-soft text-ds-primary';
            case EstadoRestriccionAccesoEnum.FINALIZADO:
                return 'bg-ds-canvas-strong text-ds-muted';
        }
    }

    etiquetaAlcance(alcance: AlcanceRestriccionAccesoEnum): string {
        switch (alcance) {
            case AlcanceRestriccionAccesoEnum.TODOS:
                return 'Todos los usuarios';
            case AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO:
                return 'Todos excepto algunos';
            case AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS:
                return 'Usuarios específicos';
        }
    }

    iconoAlcance(alcance: AlcanceRestriccionAccesoEnum): string {
        switch (alcance) {
            case AlcanceRestriccionAccesoEnum.TODOS:
                return 'users';
            case AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO:
                return 'user';
            case AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS:
                return 'users';
        }
    }

    usuariosAsignados(restriccion: IRestriccionAccesoRegistro): IUsuarioRestringible[] {
        const ids =
            restriccion.alcance === AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO
                ? restriccion.excepciones.map((excepcion) => excepcion.usuarioId)
                : restriccion.usuarios.map((usuario) => usuario.usuarioId);

        return ids
            .map((id) => this.usuarios.find((usuario) => usuario.id === id))
            .filter((usuario): usuario is IUsuarioRestringible => !!usuario);
    }

    usuariosVisibles(restriccion: IRestriccionAccesoRegistro): IUsuarioRestringible[] {
        return this.usuariosAsignados(restriccion).slice(0, 3);
    }

    textoUsuarios(restriccion: IRestriccionAccesoRegistro): string {
        if (restriccion.alcance === AlcanceRestriccionAccesoEnum.TODOS) {
            return 'Todos los usuarios';
        }

        const total = this.usuariosAsignados(restriccion).length;
        return restriccion.alcance === AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO
            ? `${total} ${total === 1 ? 'exceptuado' : 'exceptuados'}`
            : `${total} ${total === 1 ? 'usuario' : 'usuarios'}`;
    }

    iniciales(nombre: string): string {
        return nombre
            .split(' ')
            .filter((parte) => !!parte)
            .slice(0, 2)
            .map((parte) => parte.charAt(0).toUpperCase())
            .join('');
    }

    private crearFormulario(restriccion?: IRestriccionAccesoRegistro): FieldTree<IRestriccionAccesoForm> {
        const modelo = signal<IRestriccionAccesoForm>(
            restriccion ? this.aFormulario(restriccion) : { ...RESTRICCION_ACCESO_FORM_VACIO }
        );

        return form(modelo, (campo) => {
            required(campo.nombre, { message: 'El nombre de la restricción es obligatorio.' });
            maxLength(campo.nombre, 120, { message: 'Usa máximo 120 caracteres.' });
            required(campo.mensaje, { message: 'El mensaje para el usuario es obligatorio.' });
            maxLength(campo.mensaje, 280, { message: 'Usa máximo 280 caracteres.' });
            required(campo.inicio, { message: 'La fecha de inicio es obligatoria.' });
            required(campo.fin, { message: 'La fecha de fin es obligatoria.' });
            required(campo.alcance, { message: 'Selecciona un alcance para la restricción.' });
            validate(campo.usuariosSeleccionados, ({ value, valueOf }) => {
                const alcance = valueOf(campo.alcance);
                if (!alcance || alcance === AlcanceRestriccionAccesoEnum.TODOS) return null;

                return value().length > 0
                    ? null
                    : { kind: 'usuarios-requeridos', message: 'Selecciona al menos un usuario.' };
            });
            validate(campo.fin, ({ value, valueOf }) => {
                const fechaFin = value();
                const fechaInicio = valueOf(campo.inicio);
                if (!fechaFin || !fechaInicio) return null;

                return fechaFin <= fechaInicio
                    ? { kind: 'rango-fechas', message: 'La fecha de fin debe ser posterior a la fecha de inicio.' }
                    : null;
            });
        });
    }

    private aFormulario(restriccion: IRestriccionAccesoRegistro): IRestriccionAccesoForm {
        const usuariosSeleccionados =
            restriccion.alcance === AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO
                ? restriccion.excepciones.map((excepcion) => excepcion.usuarioId)
                : restriccion.usuarios.map((usuario) => usuario.usuarioId);

        return {
            nombre: restriccion.nombre,
            mensaje: restriccion.mensaje,
            inicio: new Date(restriccion.inicio),
            fin: new Date(restriccion.fin),
            alcance: restriccion.alcance,
            usuariosSeleccionados
        };
    }

    private construirRegistro(
        id: number,
        existente?: IRestriccionAccesoRegistro
    ): IRestriccionAccesoRegistro {
        const formulario = this.formulario;
        const inicio = formulario.inicio().value() ?? new Date();
        const fin = formulario.fin().value() ?? new Date();
        const alcance = formulario.alcance().value() ?? AlcanceRestriccionAccesoEnum.TODOS;
        const usuariosSeleccionados = formulario.usuariosSeleccionados().value() ?? [];

        return {
            id,
            idOrganizacion: existente?.idOrganizacion ?? 1,
            nombre: String(formulario.nombre().value() ?? '').trim(),
            mensaje: String(formulario.mensaje().value() ?? '').trim(),
            inicio,
            fin,
            estado: this.calcularEstado(inicio, fin),
            alcance,
            creadoPorId: existente?.creadoPorId ?? 1,
            actualizadoPorId: 1,
            creadoEn: existente?.creadoEn ?? new Date(),
            actualizadoEn: new Date(),
            excepciones:
                alcance === AlcanceRestriccionAccesoEnum.TODOS_EXCEPTO
                    ? usuariosSeleccionados.map((usuarioId, index) => ({
                          id: index + 1,
                          restriccionAccesoId: id,
                          usuarioId
                      }))
                    : [],
            usuarios:
                alcance === AlcanceRestriccionAccesoEnum.SOLO_ESPECIFICOS
                    ? usuariosSeleccionados.map((usuarioId, index) => ({
                          id: index + 1,
                          restriccionAccesoId: id,
                          usuarioId
                      }))
                    : []
        };
    }

    private calcularEstado(inicio: Date, fin: Date): EstadoRestriccionAccesoEnum {
        const ahora = new Date();
        if (ahora < inicio) return EstadoRestriccionAccesoEnum.PROGRAMADO;
        if (ahora >= fin) return EstadoRestriccionAccesoEnum.FINALIZADO;
        return EstadoRestriccionAccesoEnum.ACTIVO;
    }

    private reiniciarFormulario(formulario: FieldTree<IRestriccionAccesoForm>): void {
        formulario().reset({ ...RESTRICCION_ACCESO_FORM_VACIO, usuariosSeleccionados: [] });
    }
}

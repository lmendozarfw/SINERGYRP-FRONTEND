import { computed, Directive, effect, inject, Injector, OnDestroy, OnInit, Signal, signal } from "@angular/core";
import { FieldTree } from "@angular/forms/signals";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IFilaCatalogo, IFilaVistaCatalogo } from "./catalogo-fila.interface";
import { IslaNotificacionesServicio } from "../isla-notificaciones/isla-notificaciones.servicio";
import { DialogoConfirmacionServicio } from "../confirmacion/confirmacion.servicio";
import { MensajeCargaServicio } from "../mensaje-carga/mensaje-carga.servicio";

@Directive()
export abstract class CatalogoCrudComponente<TForm, TRegistro extends { id?: number }> implements OnInit, OnDestroy {
    protected readonly isla = inject(IslaNotificacionesServicio);
    protected readonly confirmacion = inject(DialogoConfirmacionServicio);
    protected readonly mensajeCarga = inject(MensajeCargaServicio);
    protected readonly injector = inject(Injector);
    protected abstract readonly nombreSingular: string;
    protected abstract readonly nombrePlural: string;
    protected abstract readonly valorVacio: TForm;
    protected abstract readonly articulo: string;

    protected abstract obtenerItems(): TRegistro[];
    protected abstract obtenerError(): string | null;
    protected abstract listar(pagina?: number, registros?: number): Promise<void>;
    protected abstract crear(datos: unknown): Promise<void>;
    protected abstract actualizar(id: number, datos: unknown): Promise<void>;
    protected abstract eliminar(id: number): Promise<void>;
    protected abstract construirFormulario(valor?: TForm): FieldTree<TForm>;
    protected abstract obtenerValores(formulario: FieldTree<TForm>): TForm;
    protected abstract valoresCrear(valores: TForm): unknown;
    protected abstract valoresActualizar(valores: TForm): unknown;
    protected abstract obtenerPaginacion(): IDatosPaginacion | null;
    protected abstract reiniciarStore(): void;

    protected abstract readonly formulario: FieldTree<TForm>;

    protected readonly registrosPorPagina = signal(10);

    protected readonly paginaActual = computed(() => this.obtenerPaginacion()?.paginaActual ?? 1);
    protected readonly totalRegistros = computed(() => this.obtenerPaginacion()?.totalRegistros ?? 0);
    protected readonly primeraFila = computed(() => (this.paginaActual() - 1) * this.registrosPorPagina());

    protected readonly filasEdicion = signal<IFilaCatalogo<TForm>[]>([]);
    protected readonly filas: Signal<IFilaVistaCatalogo<TForm>[]> = computed<IFilaVistaCatalogo<TForm>[]>(() => {
        const filaNueva: IFilaVistaCatalogo<TForm>[] = this.paginaActual() === 1
            ? [{ id: 0, formulario: this.formulario, esNueva: true }]
            : [];
        return [
            ...filaNueva,
            ...this.filasEdicion().map((fila) => ({ ...fila, esNueva: false }))
        ];
    });

    async ngOnInit(): Promise<void> {
        effect(() => {
            const error = this.obtenerError();
            if (error) {
                this.isla.error(`Error al obtener ${this.nombrePlural}`, error);
            }
        }, { injector: this.injector });

        this.mensajeCarga.mostrar();
        await this.listar();
        this.sincronizarFilas();
        this.mensajeCarga.cerrar();
    }

    ngOnDestroy(): void {
        this.reiniciarStore();
    }

    async cambiarPagina(evento: { page?: number; rows?: number }): Promise<void> {
        const registros = evento.rows ?? this.registrosPorPagina();
        this.registrosPorPagina.set(registros);
        this.mensajeCarga.mostrar();
        try {
            await this.listar((evento.page ?? 0) + 1, registros);
            this.sincronizarFilas();
        } finally {
            this.mensajeCarga.cerrar();
        }
    }

    async guardarNuevo(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) {
            this.isla.advertencia('Revisa los campos', `Corrige los datos de ${this.nombreSingular.toLowerCase()} antes de guardar.`);
            return;
        }

        const valores = this.obtenerValores(this.formulario);
        try {
            await this.crear(this.valoresCrear(valores));
            this.reiniciarFormulario(this.formulario);
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", `${this.nombreSingular} registrado correctamente.`);
        } catch {
            this.isla.error("Error", `No se pudo registrar ${this.articulo} ${this.nombreSingular.toLowerCase()}.`);
        }
    }

    async guardarCambios(fila: IFilaCatalogo<TForm>): Promise<void> {
        fila.formulario().markAsTouched();
        if (fila.formulario().invalid()) {
            this.isla.advertencia('Revisa los campos', `Corrige los datos de ${this.nombreSingular.toLowerCase()} antes de guardar.`);
            return;
        }

        const valores = this.obtenerValores(fila.formulario);
        try {
            await this.actualizar(fila.id, this.valoresActualizar(valores));
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", `Registro actualizado correctamente.`);
        } catch {
            this.isla.error("Error", `No se pudo actualizar ${this.articulo} ${this.nombreSingular.toLowerCase()}.`);
        }
    }

    confirmarEliminar(fila: IFilaCatalogo<TForm>): void {
        this.confirmacion.mostrar({
            titulo: `¿Eliminar ${this.nombreSingular.toLowerCase()}?`,
            mensaje: 'Esta acción no se podrá deshacer. ¿Desea continuar?',
            tipo: 'peligro',
            textoAceptar: 'Eliminar',
            textoCancelar: 'Cancelar',
            alConfirmar: async () => {
                try {
                    await this.eliminar(fila.id);
                    this.sincronizarFilas();
                    this.isla.exito("Operación exitosa", `Registro eliminado correctamente.`);
                } catch {
                    this.isla.error("Error", `No se pudo eliminar ${this.articulo} ${this.nombreSingular.toLowerCase()}.`);
                }
            }
        });
    }

    protected crearFila(id: number, valor: TRegistro): IFilaCatalogo<TForm> {
        return { id, formulario: this.construirFormulario(valor as unknown as TForm) };
    }

    protected sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is TRegistro & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(item as any);
                    return fila;
                })
        );
    }

    protected reiniciarFormulario(formulario: FieldTree<TForm>): void {
        formulario().reset({ ...this.valorVacio } as any);
    }
}

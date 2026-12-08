import { computed, Directive, effect, inject, Injector, OnInit, Signal, signal } from "@angular/core";
import { FieldTree } from "@angular/forms/signals";
import { CatalogoBase } from "./catalogo-base";
import { IFilaCatalogo, IFilaVistaCatalogo } from "./catalogo-fila.interface";

@Directive()
export abstract class CatalogoCrudComponente<T extends { id?: number }> extends CatalogoBase implements OnInit {
    protected readonly injector = inject(Injector);
    protected abstract readonly nombreSingular: string;
    protected abstract readonly nombrePlural: string;
    protected abstract readonly valorVacio: T;
    protected abstract readonly articulo: string;

    protected abstract obtenerItems(): T[];
    protected abstract obtenerError(): string | null;
    protected abstract listar(): Promise<void>;
    protected abstract crear(datos: unknown): Promise<void>;
    protected abstract actualizar(id: number, datos: unknown): Promise<void>;
    protected abstract eliminar(id: number): Promise<void>;
    protected abstract construirFormulario(valor?: T): FieldTree<T>;
    protected abstract obtenerValores(formulario: FieldTree<T>): T;
    protected abstract valoresCrear(valores: T): unknown;
    protected abstract valoresActualizar(valores: T): unknown;

    protected abstract readonly formulario: FieldTree<T>;

    protected readonly filasEdicion = signal<IFilaCatalogo<T>[]>([]);
    protected readonly filas: Signal<IFilaVistaCatalogo<T>[]> = computed<IFilaVistaCatalogo<T>[]>(() => [
        { id: 0, formulario: this.formulario, esNueva: true },
        ...this.filasEdicion().map((fila) => ({ ...fila, esNueva: false }))
    ]);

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

    async guardarNuevo(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;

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

    async guardarCambios(fila: IFilaCatalogo<T>): Promise<void> {
        fila.formulario().markAsTouched();
        if (fila.formulario().invalid()) {
            this.isla.advertencia('Revisa los campos', `Corrige los datos de ${this.nombreSingular.toLowerCase()} antes de guardar.`);
            return;
        }

        const valores = this.obtenerValores(fila.formulario);
        try {
            await this.actualizar(fila.id, this.valoresActualizar(valores));
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", `${this.nombreSingular} actualizado correctamente.`);
        } catch {
            this.isla.error("Error", `No se pudo actualizar ${this.articulo} ${this.nombreSingular.toLowerCase()}.`);
        }
    }

    confirmarEliminar(fila: IFilaCatalogo<T>): void {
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
                    this.isla.exito("Operación exitosa", `${this.nombreSingular} eliminado correctamente.`);
                } catch {
                    this.isla.error("Error", `No se pudo eliminar ${this.articulo} ${this.nombreSingular.toLowerCase()}.`);
                }
            }
        });
    }

    protected crearFila(id: number, valor: T): IFilaCatalogo<T> {
        return { id, formulario: this.construirFormulario(valor) };
    }

    protected sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is T & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(item as any);
                    return fila;
                })
        );
    }

    protected reiniciarFormulario(formulario: FieldTree<T>): void {
        formulario().reset({ ...this.valorVacio } as any);
    }
}

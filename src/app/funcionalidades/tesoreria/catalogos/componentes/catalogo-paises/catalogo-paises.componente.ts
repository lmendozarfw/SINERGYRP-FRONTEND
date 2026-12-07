import { Component, computed, effect, inject, OnInit, signal } from "@angular/core";
import { FieldTree, form, FormField, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { IFilaPais, IFilaVistaPais, IPais, PAIS_VACIO } from "../../modelos/pais.interface";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { CatalogoBase } from "@compartido/componentes/catalogo/catalogo-base";
import { PaisStore } from "../../stores/pais.store";

@Component({
    selector: 'app-catalogo-paises',
    imports: [
        ButtonDirective,
        CellEditor,
        EditableColumn,
        FormField,
        InputText,
        PIcon,
        Table,
        MensajeAyudaErrorComponente,
        CatalogoVacioComponente
    ],
    templateUrl: './catalogo-paises.componente.html'
})
export class CatalogoPaisesComponente extends CatalogoBase implements OnInit {
    readonly titulo = 'Países';
    readonly descripcion = 'Mantén el catálogo de países utilizado en direcciones, proveedores y datos fiscales.';
    // Servicios
    protected readonly paisStore = inject(PaisStore);
    protected readonly formulario: FieldTree<IPais> = this.crearFormulario();

    protected readonly filasPaises = signal<IFilaPais[]>([]);

    protected readonly filas = computed<IFilaVistaPais[]>(() => [
        { id: 0, formulario: this.formulario, esNueva: true },
        ...this.filasPaises().map(fila => ({ ...fila, esNueva: false }))
    ]);

    constructor() {
        super()
        effect(() => {
            const error = this.paisStore.error();
            if (error) {
                this.isla.error('Error al obtener países', error);
            }
        });
    }

    async ngOnInit(): Promise<void> {
        this.mensajeCarga.mostrar();
        await this.paisStore.listar();
        this.sincronizarFilas();
        this.mensajeCarga.cerrar();
    }

    async guardarPais(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;

        const { codigo, nombre } = this.obtenerValores(this.formulario);
        try {
            await this.paisStore.crear({ codigo, nombre });
            this.reiniciarFormulario(this.formulario);
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", "País registrado correctamente.");
        } catch {
            this.isla.error("Error", "No se pudo registrar el país.");
        }
    }

    async guardarCambios(pais: IFilaPais): Promise<void> {
        pais.formulario().markAsTouched();
        if (pais.formulario().invalid()) return;

        const { codigo, nombre } = this.obtenerValores(pais.formulario);
        try {
            await this.paisStore.actualizar(pais.id, { codigo, nombre });
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", "País actualizado correctamente.");
        } catch {
            this.isla.error("Error", "No se pudo actualizar el país.");
        }
    }

    async eliminarPais(pais: IFilaPais): Promise<void> {
        this.confirmacion.mostrar({
            titulo: '¿Eliminar país?',
            mensaje: 'Esta acción no se podrá deshacer. ¿Desea continuar?',
            tipo: 'peligro',
            textoAceptar: 'Eliminar',
            textoCancelar: 'Cancelar',
            alConfirmar: async () => {
                try {
                    await this.paisStore.eliminar(pais.id);
                    this.sincronizarFilas();
                    this.isla.exito("Operación exitosa", "País eliminado correctamente.");
                } catch {
                    this.isla.error("Error", "No se pudo eliminar el país.");
                }
            }
        });
    }

    private crearFormulario(pais?: IPais): FieldTree<IPais> {
        const modelo = signal<IPais>({ ...PAIS_VACIO, ...pais });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 letras.' });
            maxLength(campo.codigo, 5, { message: 'Usa máximo 5 letras.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Solo letras, de 2 a 5 caracteres.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
        }, { injector: this.injector });
    }

    private crearFila(id: number, pais: IPais): IFilaPais {
        return { id, formulario: this.crearFormulario(pais) };
    }

    private sincronizarFilas(): void {
        const existentes = new Map(this.filasPaises().map(fila => [fila.id, fila]));
        this.filasPaises.set(
            (this.paisStore.paises() ?? [])
                .filter((pais): pais is IPais & { id: number } => pais.id != null)
                .map(pais => {
                    const fila = existentes.get(pais.id);
                    if (!fila) return this.crearFila(pais.id, pais);
                    fila.formulario().reset(pais);
                    return fila;
                })
        );
    }

    private obtenerValores(formulario: FieldTree<IPais>): IPais {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
        };
    }

    private reiniciarFormulario(formulario: FieldTree<IPais>): void {
        formulario().reset({ ...PAIS_VACIO });
    }
}

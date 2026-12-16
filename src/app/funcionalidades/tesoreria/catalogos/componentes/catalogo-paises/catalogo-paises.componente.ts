import { Component, inject, signal } from "@angular/core";
import { FieldTree, form, FormField, maxLength, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { IActualizarPais, ICrearPais, IPais, IPaisRegistro, PAIS_VACIO } from "../../modelos/pais.interface";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { PaisStore } from "../../stores/pais.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";

@Component({
    selector: 'app-catalogo-paises',
    imports: [
        ButtonDirective,
        CellEditor,
        EditableColumn,
        FormField,
        InputText,
        Paginator,
        PIcon,
        Table,
        MensajeAyudaErrorComponente,
        CatalogoVacioComponente
    ],
    templateUrl: './catalogo-paises.componente.html'
})
export class CatalogoPaisesComponente extends CatalogoCrudComponente<IPaisRegistro, IPais, ICrearPais, IActualizarPais> {
    protected readonly nombreSingular = 'País';
    protected readonly nombrePlural = 'países';
    protected readonly valorVacio = PAIS_VACIO;
    protected readonly articulo = 'el';

    protected readonly paisStore = inject(PaisStore);
    protected override readonly formulario: FieldTree<IPaisRegistro> = this.construirFormulario();

    protected obtenerItems(): IPais[] {
        return this.paisStore.paises() ?? [];
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.paisStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.paisStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.paisStore.listar(pagina, registros);
    }

    protected async crear(datos: ICrearPais): Promise<boolean> {
        return this.paisStore.crear(datos);
    }

    protected async actualizar(id: number, datos: IActualizarPais): Promise<boolean> {
        return this.paisStore.actualizar(id, datos);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.paisStore.eliminar(id);
    }

    protected construirFormulario(pais?: IPaisRegistro): FieldTree<IPaisRegistro> {
        const modelo = signal<IPaisRegistro>(this.aRegistro(pais));
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 letras.' });
            maxLength(campo.codigo, 5, { message: 'Usa máximo 5 letras.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Solo letras, de 2 a 5 caracteres.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IPaisRegistro>): IPaisRegistro {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
        };
    }

    protected valoresCrear(valores: IPaisRegistro): ICrearPais {
        return { codigo: valores.codigo, nombre: valores.nombre };
    }

    protected valoresActualizar(valores: IPaisRegistro): IActualizarPais {
        return { codigo: valores.codigo, nombre: valores.nombre };
    }

    protected override crearFila(id: number, valor: IPais): { id: number; formulario: FieldTree<IPaisRegistro> } {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is IPais & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    private aRegistro(pais?: IPais | IPaisRegistro): IPaisRegistro {
        if (!pais) return { ...PAIS_VACIO };
        return { codigo: pais.codigo ?? '', nombre: pais.nombre ?? '' };
    }
}

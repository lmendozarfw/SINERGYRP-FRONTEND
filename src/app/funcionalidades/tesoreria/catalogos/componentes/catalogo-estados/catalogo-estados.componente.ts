import { Component, computed, inject, OnInit, signal } from "@angular/core";
import { FieldTree, form, minLength, pattern, required, FormField } from "@angular/forms/signals";
import { Table, EditableColumn, CellEditor } from "primeng/table";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { IActualizarEstado, ICrearEstado, IEstado, IEstadoRegistro, ESTADO_VACIO } from "../../modelos/estado.interface";
import { EstadoStore } from "../../stores/estado.store";
import { PaisStore } from "../../stores/pais.store";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { NormalizacionServicio } from "@compartido/servicios";

@Component({
    selector: 'app-catalogo-estados',
    imports: [
        CatalogoVacioComponente,
        Table,
        MensajeAyudaErrorComponente,
        EditableColumn,
        CellEditor,
        FormField,
        Paginator,
        PIcon,
        ButtonDirective,
        InputText,
        Select
    ],
    templateUrl: './catalogo-estados.componente.html'
})
export class CatalogoEstadosComponente extends CatalogoCrudComponente<IEstadoRegistro, IEstado, ICrearEstado, IActualizarEstado> implements OnInit {
    protected readonly nombreSingular = 'Estado';
    protected readonly nombrePlural = 'estados';
    protected readonly valorVacio = ESTADO_VACIO;
    protected readonly articulo = 'el';

    protected readonly estadoStore = inject(EstadoStore);
    protected readonly paisStore = inject(PaisStore);
    private readonly normalizacion = inject(NormalizacionServicio);
    protected override readonly formulario: FieldTree<IEstadoRegistro> = this.construirFormulario();

    readonly paisesPorId = computed(() => {
        const paises = this.paisStore.paisesSelector() ?? [];
        return new Map(paises.map(pais => [pais.id, pais.nombre]));
    });

    override async ngOnInit(): Promise<void> {
        await this.paisStore.obtenerParaSelector();
        await super.ngOnInit();
    }

    protected obtenerItems(): IEstado[] {
        return this.estadoStore.estados() ?? [];
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.estadoStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.estadoStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.estadoStore.listar(pagina, registros);
    }

    protected async crear(datos: ICrearEstado): Promise<boolean> {
        return this.estadoStore.crear(datos);
    }

    protected async actualizar(id: number, datos: IActualizarEstado): Promise<boolean> {
        return this.estadoStore.actualizar(id, datos);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.estadoStore.eliminar(id);
    }

    protected construirFormulario(estado?: IEstadoRegistro): FieldTree<IEstadoRegistro> {
        const modelo = signal<IEstadoRegistro>(this.aRegistro(estado));
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código de estado es obligatorio.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Usa de 2 a 5 letras.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
            required(campo.idPais, { message: 'El país es obligatorio.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<IEstadoRegistro>): IEstadoRegistro {
        return {
            idPais: this.normalizacion.aNumero(formulario.idPais().value()),
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim()
        };
    }

    protected valoresCrear(valores: IEstadoRegistro): ICrearEstado {
        return this.aPayload(valores);
    }

    protected valoresActualizar(valores: IEstadoRegistro): IActualizarEstado {
        return this.aPayload(valores);
    }

    protected override crearFila(id: number, valor: IEstado): { id: number; formulario: FieldTree<IEstadoRegistro> } {
        return { id, formulario: this.construirFormulario(this.aRegistro(valor)) };
    }

    protected override sincronizarFilas(): void {
        const existentes = new Map(this.filasEdicion().map((fila) => [fila.id, fila]));
        this.filasEdicion.set(
            this.obtenerItems()
                .filter((item): item is IEstado & { id: number } => item.id != null)
                .map((item) => {
                    const fila = existentes.get(item.id);
                    if (!fila) return this.crearFila(item.id, item);
                    fila.formulario().reset(this.aRegistro(item) as any);
                    return fila;
                })
        );
    }

    private aRegistro(estado?: IEstado | IEstadoRegistro): IEstadoRegistro {
        if (!estado) return { ...ESTADO_VACIO };
        return {
            idPais: estado.idPais ?? null,
            codigo: estado.codigo ?? '',
            nombre: estado.nombre ?? '',
        };
    }

    private aPayload(valores: IEstadoRegistro): ICrearEstado {
        return { idPais: valores.idPais!, codigo: valores.codigo, nombre: valores.nombre };
    }

    obtenerNombrePais(idPais: number | null): string {
        if (idPais == null) return 'Sin país';
        return this.paisesPorId().get(idPais) ?? 'Sin país';
    }
}

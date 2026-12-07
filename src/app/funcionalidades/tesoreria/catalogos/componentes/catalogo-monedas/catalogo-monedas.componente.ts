import { Component, computed, effect, inject, Injector, OnInit, signal } from "@angular/core";
import { FieldTree, form, FormField, max, maxLength, min, minLength, pattern, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { InputNumber } from "primeng/inputnumber";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { Tag } from "primeng/tag";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { IFilaMoneda, IFilaVistaMoneda, IMoneda, MONEDA_VACIA } from "../../modelos/moneda.interface";
import { MensajeAyudaErrorComponente, IslaNotificacionesServicio, DialogoConfirmacionServicio } from "@compartido/componentes";
import { MonedaStore } from "../../stores/moneda.store";
import { MensajeCargaServicio } from "@compartido/componentes/mensaje-carga/mensaje-carga.servicio";

@Component({
    selector: 'app-catalogo-monedas',
    templateUrl: './catalogo-monedas.componente.html',
    imports: [
        ButtonDirective,
        CatalogoVacioComponente,
        CellEditor,
        EditableColumn,
        FormField,
        InputNumber,
        InputText,
        MensajeAyudaErrorComponente,
        PIcon,
        Select,
        Table,
        Tag
    ]
})
export class CatalogoMonedasComponente implements OnInit {
    readonly titulo = 'Monedas';
    // Servicios
    protected readonly monedaStore = inject(MonedaStore);
    private readonly isla = inject(IslaNotificacionesServicio);
    private readonly confirmacion = inject(DialogoConfirmacionServicio);
    private readonly mensajeCarga = inject(MensajeCargaServicio);
    private readonly injector = inject(Injector);

    readonly estadosMoneda = [
        { label: 'Activo', value: true },
        { label: 'Inactivo', value: false }
    ];

    protected readonly formulario: FieldTree<IMoneda> = this.crearFormulario();

    protected readonly filasMonedas = signal<IFilaMoneda[]>([]);

    protected readonly filas = computed<IFilaVistaMoneda[]>(() => [
        { id: 0, formulario: this.formulario, esNueva: true },
        ...this.filasMonedas().map(fila => ({ ...fila, esNueva: false }))
    ]);

    constructor() {
        effect(() => {
            const error = this.monedaStore.error();
            if (error) {
                this.isla.error('Error al obtener monedas', error);
            }
        });
    }

    async ngOnInit(): Promise<void> {
        this.mensajeCarga.mostrar();
        await this.monedaStore.listar();
        this.sincronizarFilas();
        setTimeout(() => {
            this.mensajeCarga.cerrar();
        }, 1300);
    }

    async guardarMoneda(): Promise<void> {
        this.formulario().markAsTouched();
        if (this.formulario().invalid()) return;

        const { codigo, nombre, decimales } = this.obtenerValores(this.formulario);
        try {
            await this.monedaStore.crear({ codigo, nombre, decimales: decimales ?? 0 });
            this.reiniciarFormulario(this.formulario);
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", "Moneda registrada correctamente.");
        } catch {
            this.isla.error("Error", "No se pudo registrar la moneda.");
        }
    }

    async guardarCambios(moneda: IFilaMoneda): Promise<void> {
        moneda.formulario().markAsTouched();
        if (moneda.formulario().invalid()) return;

        const { codigo, nombre, decimales, activo } = this.obtenerValores(moneda.formulario);
        try {
            await this.monedaStore.actualizar(moneda.id, { codigo, nombre, decimales: decimales ?? 0, activo });
            this.sincronizarFilas();
            this.isla.exito("Operación exitosa", "Moneda actualizada correctamente.");
        } catch {
            this.isla.error("Error", "No se pudo actualizar la moneda.");
        }
    }

    async eliminarMoneda(moneda: IFilaMoneda): Promise<void> {
        this.confirmacion.mostrar({
            titulo: '¿Eliminar moneda?',
            mensaje: 'Esta acción no se podrá deshacer. ¿Desea continuar?',
            tipo: 'peligro',
            textoAceptar: 'Eliminar',
            textoCancelar: 'Cancelar',
            alConfirmar: async () => {
                try {
                    await this.monedaStore.eliminar(moneda.id);
                    this.sincronizarFilas();
                    this.isla.exito("Operación exitosa", "Moneda eliminada correctamente.");
                } catch {
                    this.isla.error("Error", "No se pudo eliminar la moneda.");
                }
            }
        });
    }

    private crearFormulario(moneda?: IMoneda): FieldTree<IMoneda> {
        const modelo = signal<IMoneda>({ ...MONEDA_VACIA, ...moneda });
        return form(modelo, (campo) => {
            required(campo.codigo, { message: 'El código es obligatorio.' });
            minLength(campo.codigo, 2, { message: 'Usa al menos 2 letras.' });
            maxLength(campo.codigo, 5, { message: 'Usa máximo 5 letras.' });
            pattern(campo.codigo, /^[A-Za-z]{2,5}$/, { message: 'Solo letras, de 2 a 5 caracteres.' });
            required(campo.nombre, { message: 'El nombre es obligatorio.' });
            minLength(campo.nombre, 2, { message: 'Escribe al menos 2 caracteres.' });
            required(campo.decimales, { message: 'Indica el número de decimales.' });
            min(campo.decimales, 0, { message: 'El mínimo es 0.' });
            max(campo.decimales, 6, { message: 'El máximo es 6.' });
        }, { injector: this.injector });
    }

    private crearFila(id: number, moneda: IMoneda): IFilaMoneda {
        return { id, formulario: this.crearFormulario(moneda) };
    }

    private sincronizarFilas(): void {
        const existentes = new Map(this.filasMonedas().map(fila => [fila.id, fila]));
        this.filasMonedas.set(
            (this.monedaStore.monedas() ?? [])
                .filter((moneda): moneda is IMoneda & { id: number } => moneda.id != null)
                .map(moneda => {
                    const fila = existentes.get(moneda.id);
                    if (!fila) return this.crearFila(moneda.id, moneda);
                    fila.formulario().reset(moneda);
                    return fila;
                })
        );
    }

    private obtenerValores(formulario: FieldTree<IMoneda>): IMoneda {
        return {
            codigo: String(formulario.codigo().value() ?? '').trim().toUpperCase(),
            nombre: String(formulario.nombre().value() ?? '').trim(),
            decimales: Number(formulario.decimales().value() ?? 0),
            activo: formulario.activo().value() === true
        };
    }

    private reiniciarFormulario(formulario: FieldTree<IMoneda>): void {
        formulario().reset({ ...MONEDA_VACIA });
    }
}

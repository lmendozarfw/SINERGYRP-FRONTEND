import { Component, inject, signal } from "@angular/core";
import { FieldTree, form, FormField, min, required } from "@angular/forms/signals";
import { PIcon } from "@primeicons/angular";
import { ButtonDirective } from "primeng/button";
import { DatePicker } from "primeng/datepicker";
import { InputNumber } from "primeng/inputnumber";
import { Paginator } from "primeng/paginator";
import { Select } from "primeng/select";
import { CellEditor, EditableColumn, Table } from "primeng/table";
import { IDatosPaginacion } from "@nucleo/interfaces";
import { CatalogoVacioComponente } from "../catalogo-vacio/catalogo-vacio.componente";
import { MensajeAyudaErrorComponente } from "@compartido/componentes";
import { CatalogoCrudComponente } from "@compartido/componentes/catalogo/catalogo-crud.componente";
import { IActualizarTipoCambio, ICrearTipoCambio, ITipoCambio, TIPO_CAMBIO_VACIO } from "../../modelos/tipo-cambio.interface";
import { TipoCambioStore } from "../../stores/tipo-cambio.store";
import { MonedaStore } from "../../stores/moneda.store";
import { NormalizacionServicio } from "@compartido/servicios";

@Component({
    selector: 'app-catalogo-tipo-cambio',
    templateUrl: './catalogo-tipo-cambio.componente.html',
    imports: [
        ButtonDirective,
        CatalogoVacioComponente,
        CellEditor,
        DatePicker,
        EditableColumn,
        FormField,
        InputNumber,
        MensajeAyudaErrorComponente,
        Paginator,
        PIcon,
        Select,
        Table
    ]
})
export class CatalogoTipoCambioComponente extends CatalogoCrudComponente<ITipoCambio, ITipoCambio> {
    protected readonly nombreSingular = 'Tipo de cambio';
    protected readonly nombrePlural = 'tipos de cambio';
    protected readonly valorVacio = TIPO_CAMBIO_VACIO;
    protected readonly articulo = 'el';

    protected readonly tipoCambioStore = inject(TipoCambioStore);
    protected readonly monedaStore = inject(MonedaStore);
    private readonly normalizacion = inject(NormalizacionServicio);
    protected override readonly formulario: FieldTree<ITipoCambio> = this.construirFormulario();

    override async ngOnInit(): Promise<void> {
        await this.monedaStore.obtenerParaSelector();
        await super.ngOnInit();
    }

    protected obtenerItems(): ITipoCambio[] {
        return this.tipoCambioStore.tiposCambio() ?? [];
    }

    protected obtenerPaginacion(): IDatosPaginacion | null {
        return this.tipoCambioStore.paginacion();
    }

    protected reiniciarStore(): void {
        this.tipoCambioStore.reiniciar();
    }

    protected async listar(pagina?: number, registros?: number): Promise<void> {
        await this.tipoCambioStore.listar(pagina, registros);
    }

    protected async crear(datos: unknown): Promise<boolean> {
        return this.tipoCambioStore.crear(datos as ICrearTipoCambio);
    }

    protected async actualizar(id: number, datos: unknown): Promise<boolean> {
        return this.tipoCambioStore.actualizar(id, datos as IActualizarTipoCambio);
    }

    protected async eliminar(id: number): Promise<boolean> {
        return this.tipoCambioStore.eliminar(id);
    }

    protected construirFormulario(tipoCambio?: ITipoCambio): FieldTree<ITipoCambio> {
        const modelo = signal<ITipoCambio>({
            ...TIPO_CAMBIO_VACIO,
            ...tipoCambio,
            fecha: this.normalizacion.normalizarFecha(tipoCambio?.fecha ?? null),
        });
        return form(modelo, (campo) => {
            required(campo.idMonedaOrigen, { message: 'La moneda origen es obligatoria.' });
            required(campo.idMonedaDestino, { message: 'La moneda destino es obligatoria.' });
            required(campo.fecha, { message: 'La fecha es obligatoria.' });
            required(campo.tipoCambio, { message: 'El tipo de cambio es obligatorio.' });
            min(campo.tipoCambio, 0.000001, { message: 'El valor debe ser mayor a 0.' });
        }, { injector: this.injector });
    }

    protected obtenerValores(formulario: FieldTree<ITipoCambio>): ITipoCambio {
        return {
            idMonedaOrigen: this.normalizacion.aNumero(formulario.idMonedaOrigen().value()),
            idMonedaDestino: this.normalizacion.aNumero(formulario.idMonedaDestino().value()),
            fecha: this.normalizacion.normalizarFecha(formulario.fecha().value() as Date | string | null),
            tipoCambio: Number(formulario.tipoCambio().value() ?? 0),
            fuente: ''
        };
    }

    protected valoresCrear(valores: ITipoCambio): ICrearTipoCambio {
        return {
            idMonedaOrigen: valores.idMonedaOrigen!,
            idMonedaDestino: valores.idMonedaDestino!,
            fecha: valores.fecha!,
            tipoCambio: valores.tipoCambio
        };
    }

    protected valoresActualizar(valores: ITipoCambio): IActualizarTipoCambio {
        return {
            idMonedaOrigen: valores.idMonedaOrigen!,
            idMonedaDestino: valores.idMonedaDestino!,
            fecha: valores.fecha!,
            tipoCambio: valores.tipoCambio,
            activo: true
        };
    }

    obtenerNombreMoneda(idMoneda: number | null): string {
        if (idMoneda == null) return 'Sin moneda';
        const moneda = (this.monedaStore.monedasSelector() ?? []).find((item) => item.id === idMoneda);
        return moneda ? `${moneda.codigo} - ${moneda.nombre}` : 'Sin moneda';
    }

    formatearFecha(valor: Date | string | null): string {
        const fecha = this.normalizacion.normalizarFecha(valor);
        if (!fecha) return '—';
        return new Intl.DateTimeFormat('es-MX', { day: '2-digit', month: '2-digit', year: 'numeric' }).format(fecha);
    }
}

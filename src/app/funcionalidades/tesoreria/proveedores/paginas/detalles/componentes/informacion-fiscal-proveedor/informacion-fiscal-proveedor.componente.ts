import { Component, computed, effect, inject, signal, untracked } from "@angular/core";
import { ApiServicio, AvisosServicio } from "@nucleo/servicios";
import { firstValueFrom } from "rxjs";
import { ProveedorStore } from "../../../../stores/proveedor.store";
import { FieldTree, FormField, form } from "@angular/forms/signals";
import { ButtonDirective } from "primeng/button";
import { InputText } from "primeng/inputtext";
import { Select } from "primeng/select";
import { EtiquetaFormularioComponente, MensajeAyudaErrorComponente } from "@compartido/componentes";
import { IOpcionSelector } from "@compartido/interfaces/selector.interface";

interface IInformacionFiscalProveedorForm {
    idRegimenFiscal: number | null;
    idTipoIva: string;
    cuentaContable: string;
}

const INFORMACION_FISCAL_VACIO: IInformacionFiscalProveedorForm = {
    idRegimenFiscal: null,
    idTipoIva: '',
    cuentaContable: ''
};

@Component({
    selector: 'app-informacion-fiscal-proveedor',
    templateUrl: './informacion-fiscal-proveedor.componente.html',
    imports: [ButtonDirective, EtiquetaFormularioComponente, FormField, InputText, MensajeAyudaErrorComponente, Select]
})
export class InformacionFiscalProveedorComponente {
    private readonly store = inject(ProveedorStore);
    private readonly avisos = inject(AvisosServicio);
    private readonly api = inject(ApiServicio);
    readonly opcionesRegimen = signal<{ etiqueta: string; valor: number }[]>([]);
    readonly opcionesIva: IOpcionSelector[] = [
        { etiqueta: 'IVA 16%', valor: 'IVA 16%' },
        { etiqueta: 'IVA 8%', valor: 'IVA 8%' },
        { etiqueta: 'Exento', valor: 'Exento' }
    ];

    protected readonly formulario: FieldTree<IInformacionFiscalProveedorForm> = this.crearFormulario();
    readonly tieneInformacionPendiente = computed(() => this.formulario().dirty());

    constructor() {
        void firstValueFrom(this.api.get<{ id: number; codigo: string; descripcion: string }[]>('catalogos-sat/regimenes-fiscales/selector'))
            .then(opciones => this.opcionesRegimen.set(opciones.map(opcion => ({ valor: opcion.id, etiqueta: `${opcion.codigo} · ${opcion.descripcion}` }))))
            .catch(() => undefined);
        effect(() => {
            const proveedor = this.store.detalle();
            if (!proveedor || untracked(() => this.formulario().dirty())) return;
            untracked(() => this.formulario().reset({
                idRegimenFiscal: proveedor.regimenFiscalId,
                idTipoIva: String(this.formulario.idTipoIva().value() ?? ''),
                cuentaContable: proveedor.cuentaContable ?? ''
            }));
        });
    }

    async guardar(): Promise<void> {
        const regimen = Number(this.formulario.idRegimenFiscal().value());
        if (!regimen) return;
        const cuenta = String(this.formulario.cuentaContable().value() ?? '').trim();
        const guardado = await this.store.guardarCabecera({ regimenFiscalId: regimen, cuentaContable: cuenta || null });
        if (!guardado) return;
        this.formulario().reset({ idRegimenFiscal: regimen, idTipoIva: String(this.formulario.idTipoIva().value() ?? ''), cuentaContable: cuenta });
        this.avisos.exito('Información fiscal guardada');
    }

    private crearFormulario(): FieldTree<IInformacionFiscalProveedorForm> {
        const modelo = signal<IInformacionFiscalProveedorForm>({ ...INFORMACION_FISCAL_VACIO });
        return form(modelo, () => {});
    }
}

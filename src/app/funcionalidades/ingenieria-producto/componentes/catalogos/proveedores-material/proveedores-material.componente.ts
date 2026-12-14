import { ChangeDetectionStrategy, Component, computed, input, output } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { PIcon } from '@primeicons/angular';
import { ButtonDirective } from 'primeng/button';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import { Tag } from 'primeng/tag';
import { LARGO_MAXIMO_PROVEEDOR, LARGO_MAXIMO_UNIDAD_COMPRA, MONEDA_PRECOSTO, MONEDAS_PRECIO } from '../../../constantes/ingenieria-producto.constantes';
import { IProveedorMaterial } from '../../../modelos/material.interface';
import { agregarProveedor, erroresProveedor, hacerPrincipal, quitarProveedor } from '../../../utilidades/proveedores.utilidades';

@Component({
  selector: 'app-proveedores-material',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [FormsModule, PIcon, ButtonDirective, InputNumber, InputText, Select, Tag],
  templateUrl: './proveedores-material.componente.html',
})
export class ProveedoresMaterialComponente {
  readonly proveedores = input.required<IProveedorMaterial[]>();
  readonly mostrarErrores = input(false);

  readonly cambiar = output<IProveedorMaterial[]>();

  protected readonly monedas = MONEDAS_PRECIO.map((moneda) => ({ etiqueta: moneda, valor: moneda }));
  protected readonly largoProveedor = LARGO_MAXIMO_PROVEEDOR;
  protected readonly largoUnidad = LARGO_MAXIMO_UNIDAD_COMPRA;
  protected readonly errores = computed(() => new Map(this.proveedores().map((proveedor) => [proveedor.id, erroresProveedor(proveedor, this.proveedores())])));

  protected agregar(): void {
    this.cambiar.emit(agregarProveedor(this.proveedores(), MONEDA_PRECOSTO));
  }

  protected quitar(id: number): void {
    this.cambiar.emit(quitarProveedor(this.proveedores(), id));
  }

  protected principal(id: number): void {
    this.cambiar.emit(hacerPrincipal(this.proveedores(), id));
  }

  protected actualizar(id: number, cambios: Partial<IProveedorMaterial>): void {
    this.cambiar.emit(this.proveedores().map((proveedor) => (proveedor.id === id ? { ...proveedor, ...cambios } : proveedor)));
  }
}

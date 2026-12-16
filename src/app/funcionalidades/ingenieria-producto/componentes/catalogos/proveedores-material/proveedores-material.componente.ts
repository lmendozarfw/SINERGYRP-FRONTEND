import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { Tag } from 'primeng/tag';
import { IProveedorMaterial } from '../../../modelos/material.interface';
import { textoPrecioProveedor } from '../../../utilidades/precosto.utilidades';

@Component({
  selector: 'app-proveedores-material',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [Tag],
  templateUrl: './proveedores-material.componente.html',
})
export class ProveedoresMaterialComponente {
  readonly proveedores = input.required<IProveedorMaterial[]>();
  readonly unidadCompra = input<string | null>(null);
  readonly tallas = input<string[]>([]);

  protected readonly filas = computed(() => this.proveedores().map((proveedor) => ({
    ...proveedor,
    precioTexto: textoPrecioProveedor(proveedor.precio, proveedor.moneda, this.unidadCompra()),
    costosTalla: this.tallas()
      .map((talla, indice) => ({ talla, costo: proveedor.costosPorPunto?.[indice + 1] }))
      .filter((item): item is { talla: string; costo: number } => item.costo !== undefined)
      .map((item) => ({ talla: item.talla, texto: item.costo.toLocaleString('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 4 }) })),
  })));
}

import { IMaterial, IProveedorMaterial } from '../modelos/material.interface';

export function proveedorVigente(material: IMaterial | undefined): IProveedorMaterial | null {
  const proveedores = material?.proveedores ?? [];
  return proveedores.find((proveedor) => proveedor.principal) ?? proveedores[0] ?? null;
}

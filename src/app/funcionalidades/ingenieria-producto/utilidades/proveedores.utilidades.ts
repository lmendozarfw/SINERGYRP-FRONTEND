import { LARGO_MAXIMO_PROVEEDOR, LARGO_MAXIMO_UNIDAD_COMPRA } from '../constantes/ingenieria-producto.constantes';
import { IMaterial, IProveedorMaterial } from '../modelos/material.interface';

export function proveedorVigente(material: IMaterial | undefined): IProveedorMaterial | null {
  const proveedores = material?.proveedores ?? [];
  return proveedores.find((proveedor) => proveedor.principal) ?? proveedores[0] ?? null;
}

export function conUnPrincipal(proveedores: IProveedorMaterial[]): IProveedorMaterial[] {
  const indice = Math.max(0, proveedores.findIndex((proveedor) => proveedor.principal));
  return proveedores.map((proveedor, posicion) => ({ ...proveedor, principal: posicion === indice }));
}

export function hacerPrincipal(proveedores: IProveedorMaterial[], id: number): IProveedorMaterial[] {
  return proveedores.map((proveedor) => ({ ...proveedor, principal: proveedor.id === id }));
}

export function quitarProveedor(proveedores: IProveedorMaterial[], id: number): IProveedorMaterial[] {
  return conUnPrincipal(proveedores.filter((proveedor) => proveedor.id !== id));
}

export function agregarProveedor(proveedores: IProveedorMaterial[], monedaInicial: string): IProveedorMaterial[] {
  const id = proveedores.reduce((mayor, proveedor) => Math.max(mayor, proveedor.id), 0) + 1;
  const nuevo: IProveedorMaterial = {
    id,
    proveedor: '',
    precio: 0,
    moneda: monedaInicial,
    unidadCompra: proveedores[0]?.unidadCompra ?? '',
    principal: proveedores.length === 0,
  };
  return [...proveedores, nuevo];
}

export function erroresProveedor(proveedor: IProveedorMaterial, proveedores: IProveedorMaterial[]): string[] {
  const errores: string[] = [];
  const nombre = proveedor.proveedor.trim().toUpperCase();
  if (!nombre || nombre.length > LARGO_MAXIMO_PROVEEDOR) {
    errores.push('El proveedor es obligatorio (máximo ' + LARGO_MAXIMO_PROVEEDOR + ' caracteres).');
  } else if (proveedores.some((otro) => otro.id !== proveedor.id && otro.proveedor.trim().toUpperCase() === nombre)) {
    errores.push('El proveedor ya está en la lista.');
  }
  if (!Number.isFinite(proveedor.precio) || proveedor.precio <= 0) {
    errores.push('El precio debe ser mayor a cero.');
  }
  const unidad = proveedor.unidadCompra.trim();
  if (!unidad || unidad.length > LARGO_MAXIMO_UNIDAD_COMPRA) {
    errores.push('La unidad de compra es obligatoria (máximo ' + LARGO_MAXIMO_UNIDAD_COMPRA + ' caracteres).');
  }
  return errores;
}

export function normalizarProveedores(proveedores: IProveedorMaterial[]): IProveedorMaterial[] {
  return conUnPrincipal(proveedores.map((proveedor) => ({
    ...proveedor,
    proveedor: proveedor.proveedor.trim().toUpperCase(),
    unidadCompra: proveedor.unidadCompra.trim().toUpperCase(),
  })));
}

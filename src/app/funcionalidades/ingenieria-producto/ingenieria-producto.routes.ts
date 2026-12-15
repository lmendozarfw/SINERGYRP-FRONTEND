import { Routes } from '@angular/router';

export const RUTAS_INGENIERIA_PRODUCTO: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'modelos' },
  { path: 'modelos', loadComponent: () => import('./paginas/modelos/modelos.pagina').then((m) => m.ModelosPagina) },
  { path: 'modelos/nuevo', loadComponent: () => import('./paginas/ficha-modelo/ficha-modelo.pagina').then((m) => m.FichaModeloPagina) },
  { path: 'modelos/:id', loadComponent: () => import('./paginas/ficha-modelo/ficha-modelo.pagina').then((m) => m.FichaModeloPagina) },
  { path: 'combinaciones/:idModelo/:idCombinacion/ficha-tecnica', loadComponent: () => import('./paginas/ficha-tecnica/ficha-tecnica.pagina').then((m) => m.FichaTecnicaPagina) },
  { path: 'combinaciones', loadComponent: () => import('./paginas/combinaciones/combinaciones.pagina').then((m) => m.CombinacionesPagina) },
  { path: 'versiones', loadComponent: () => import('./paginas/versiones/versiones.pagina').then((m) => m.VersionesPagina) },
  { path: 'departamentos/nuevo', loadComponent: () => import('./paginas/ficha-departamento/ficha-departamento.pagina').then((m) => m.FichaDepartamentoPagina) },
  { path: 'departamentos/:id', loadComponent: () => import('./paginas/ficha-departamento/ficha-departamento.pagina').then((m) => m.FichaDepartamentoPagina) },
  { path: 'hormas/nuevo', data: { tipo: 'horma' }, loadComponent: () => import('./paginas/ficha-horma-molde/ficha-horma-molde.pagina').then((m) => m.FichaHormaMoldePagina) },
  { path: 'hormas/:id', data: { tipo: 'horma' }, loadComponent: () => import('./paginas/ficha-horma-molde/ficha-horma-molde.pagina').then((m) => m.FichaHormaMoldePagina) },
  { path: 'moldes/nuevo', data: { tipo: 'molde' }, loadComponent: () => import('./paginas/ficha-horma-molde/ficha-horma-molde.pagina').then((m) => m.FichaHormaMoldePagina) },
  { path: 'moldes/:id', data: { tipo: 'molde' }, loadComponent: () => import('./paginas/ficha-horma-molde/ficha-horma-molde.pagina').then((m) => m.FichaHormaMoldePagina) },
  { path: 'catalogos', loadComponent: () => import('./paginas/catalogos/catalogos.pagina').then((m) => m.CatalogosPagina) },
  { path: 'nuevo-producto', redirectTo: 'modelos/nuevo' },
];

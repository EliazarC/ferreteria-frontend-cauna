import { Routes } from '@angular/router';

export const productosRoutes: Routes = [
  {
    path: 'nuevo',
    title: 'Nuevo producto | Ferretería El Maestro',
    loadComponent: () => import('./producto-form.component').then((module) => module.ProductoFormComponent),
  },
  {
    path: ':id/editar',
    title: 'Editar producto | Ferretería El Maestro',
    loadComponent: () => import('./producto-form.component').then((module) => module.ProductoFormComponent),
  },
  {
    path: '',
    pathMatch: 'full',
    title: 'Productos | Ferretería El Maestro',
    loadComponent: () => import('./producto-lista.component').then((module) => module.ProductoListaComponent),
  },
];

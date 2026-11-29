import { Routes } from '@angular/router';

export const productosRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Productos | Ferretería El Maestro',
    loadComponent: () => import('./producto-lista.component').then((module) => module.ProductoListaComponent),
  },
];

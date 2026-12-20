import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./pages/overview').then((m) => m.Overview),
    title: 'Overview — Handbook 2028',
  },
  {
    path: 'landscape',
    loadComponent: () => import('./pages/landscape').then((m) => m.Landscape),
    title: 'Vol. 01: International Study Landscape 2028',
  },
  {
    path: 'pathway',
    loadComponent: () => import('./pages/pathway').then((m) => m.Pathway),
    title: 'Vol. 02: Optimal Undergraduate Pathway 2028',
  },
  {
    path: 'lab',
    loadComponent: () => import('./pages/lab').then((m) => m.Lab),
    title: 'Interactive Decision Lab — Handbook 2028',
  },
  {
    path: 'showroom',
    loadComponent: () => import('./pages/showroom').then((m) => m.Showroom),
    title: 'PDF Showroom — Handbook 2028',
  },
  {
    path: 'evidence',
    loadComponent: () => import('./pages/evidence').then((m) => m.Evidence),
    title: 'Evidence & Audit Register — Handbook 2028',
  },
  {
    path: '**',
    redirectTo: '',
  },
];

import { Routes } from '@angular/router';

const Routing: Routes = [
  {
    path: 'dashboard',
    loadChildren: () => import('./dashboard/dashboard.module').then((m) => m.DashboardModule),
  },
  {
    path: 'admin',
    loadChildren: () => import('../modules/super-admin/super-admin.module').then((m) => m.SuperAdminModule),
  },

  {
    path: 'client',
    loadChildren: () => import('../modules/client/client.module').then((m) => m.ClientModule),
  },
  
  {
    path: '',
    redirectTo: '/auth/login',
    pathMatch: 'full',
  },
  {
    path: '**',
    redirectTo: 'error/404',
  },
];

export { Routing };

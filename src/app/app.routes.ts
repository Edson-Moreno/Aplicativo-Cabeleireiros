import { Routes } from '@angular/router';
import { AdminLayoutComponent } from './modules/admin/layout/admin-layout.component';
import { HairdressersLayoutComponent } from './modules/hairdressers/layout/hairdressers-layout.component';
import { ClientsLayoutComponent } from './modules/clients/layout/clients-layout.component';

export const routes: Routes = [
  {
    path: 'admin',
    component: AdminLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('./modules/admin/admin.module').then(m => m.AdminModule)
      }
    ]
  },
  {
    path: 'hairdressers',
    component: HairdressersLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('./modules/hairdressers/hairdressers.module').then(m => m.HairdressersModule)
      }
    ]
  },
  {
    path: 'clients',
    component: ClientsLayoutComponent,
    children: [
      {
        path: '',
        loadChildren: () => import('./modules/clients/clients.module').then(m => m.ClientsModule)
      }
    ]
  },
  {
    path: '',
    redirectTo: '/admin',
    pathMatch: 'full'
  }
];

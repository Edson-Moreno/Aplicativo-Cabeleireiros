import { Routes } from '@angular/router';
import { AppointmentsComponent } from './appointments/appointments.component';
import { ClientsDashboardComponent } from './dashboard/clients-dashboard.component';

export const clientsRoutes: Routes = [
  { path: '', component: ClientsDashboardComponent },
  { path: 'appointments', component: AppointmentsComponent }
];

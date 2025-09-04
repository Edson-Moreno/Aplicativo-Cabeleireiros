import { Routes } from '@angular/router';
import { AppointmentsComponent } from './appointments/appointments.component';
import { ClientsDashboardComponent } from './dashboard/clients-dashboard.component';
import { Profile } from './profile/profile';

export const clientsRoutes: Routes = [
  { path: '', component: ClientsDashboardComponent },
  { path: 'profile', component: Profile },
  { path: 'appointments', component: AppointmentsComponent }
];

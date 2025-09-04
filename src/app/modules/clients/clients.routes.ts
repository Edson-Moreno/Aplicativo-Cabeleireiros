import { Routes } from '@angular/router';
import { AppointmentsComponent } from './appointments/appointments.component';
import { ClientsDashboardComponent } from './dashboard/clients-dashboard.component';
import { Profile } from './profile/profile';
import { MyAppointments } from './my-appointments/my-appointments';
import { ClientSettingsComponent } from './settings/settings.component';

export const clientsRoutes: Routes = [
  { path: '', component: ClientsDashboardComponent },
  { path: 'profile', component: Profile },
  { path: 'settings', component: ClientSettingsComponent },
  { path: 'my-appointments', component: MyAppointments },
  { path: 'appointments', component: AppointmentsComponent }
];

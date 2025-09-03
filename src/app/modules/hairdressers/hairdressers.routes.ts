import { Routes } from '@angular/router';
import { HairdressersDashboardComponent } from './dashboard/dashboard.component';
import { AvailabilityComponent } from './availability/availability.component';
import { HairdressersHairstylesComponent } from './hairstyles/hairstyles.component';
import { HairdressersAppointmentsComponent } from './appointments/appointments.component';
import { HairdressersProfileComponent } from './profile/profile.component';
import { HairdressersSettingsComponent } from './settings/settings.component';
import { SpecialRequestsComponent } from './special-requests/special-requests.component';
import { ReportsComponent } from './reports/reports.component';
import { ClientsComponent } from './clients/clients.component';
import { HairdressersChatComponent } from './chat/chat.component';
import { HairdressersNotificationsComponent } from './notifications/notifications.component';

export const hairdressersRoutes: Routes = [
  { path: 'dashboard', component: HairdressersDashboardComponent },
  { path: 'availability', component: AvailabilityComponent },
  { path: 'hairstyles', component: HairdressersHairstylesComponent },
  { path: 'appointments', component: HairdressersAppointmentsComponent },
  { path: 'special-requests', component: SpecialRequestsComponent },
  { path: 'reports', component: ReportsComponent },
  { path: 'profile', component: HairdressersProfileComponent },
  { path: 'settings', component: HairdressersSettingsComponent },
  { path: 'clients', component: ClientsComponent },
  { path: 'chat', component: HairdressersChatComponent },
  { path: 'notifications', component: HairdressersNotificationsComponent },
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
];

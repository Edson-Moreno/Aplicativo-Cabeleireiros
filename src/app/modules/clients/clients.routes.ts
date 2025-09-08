import { Routes } from '@angular/router';
import { AppointmentsComponent } from './appointments/appointments.component';
import { ClientsDashboardComponent } from './dashboard/clients-dashboard.component';
import { Profile } from './profile/profile';
import { MyAppointments } from './my-appointments/my-appointments';
import { ClientSettingsComponent } from './settings/settings.component';
import { ClientChatComponent } from './chat/chat.component';
import { ClientNotificationsComponent } from './notifications/notifications.component';
import { MyHairdressersComponent } from './my-hairdressers/my-hairdressers.component';
import { ClientSpecialRequestsComponent } from './special-requests/special-requests.component';
import { ClientRatingsComponent } from './ratings/ratings.component';

export const clientsRoutes: Routes = [
  { path: '', component: ClientsDashboardComponent },
  { path: 'profile', component: Profile },
  { path: 'my-hairdressers', component: MyHairdressersComponent },
  { path: 'chat', component: ClientChatComponent },
  { path: 'notifications', component: ClientNotificationsComponent },
  { path: 'settings', component: ClientSettingsComponent },
  { path: 'my-appointments', component: MyAppointments },
  { path: 'appointments', component: AppointmentsComponent },
  { path: 'special-requests', component: ClientSpecialRequestsComponent },
  { path: 'ratings', component: ClientRatingsComponent }
];

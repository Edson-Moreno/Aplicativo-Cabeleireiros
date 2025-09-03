import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { hairdressersRoutes } from './hairdressers.routes';
import { ClientsComponent } from './clients/clients.component';
import { HairdressersDashboardComponent } from './dashboard/dashboard.component';
import { AvailabilityComponent } from './availability/availability.component';
import { HairdressersHairstylesComponent } from './hairstyles/hairstyles.component';
import { HairdressersAppointmentsComponent } from './appointments/appointments.component';
import { HairdressersLayoutComponent } from './layout/hairdressers-layout.component';
import { HairdressersProfileComponent } from './profile/profile.component';
import { HairdressersSettingsComponent } from './settings/settings.component';
import { SpecialRequestsComponent } from './special-requests/special-requests.component';
import { ReportsComponent } from './reports/reports.component';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(hairdressersRoutes),
    ClientsComponent,
    HairdressersDashboardComponent,
    AvailabilityComponent,
    HairdressersHairstylesComponent,
    HairdressersAppointmentsComponent,
    HairdressersLayoutComponent,
    HairdressersProfileComponent,
    HairdressersSettingsComponent,
    SpecialRequestsComponent,
    ReportsComponent
  ]
})
export class HairdressersModule { }
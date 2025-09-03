import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AppointmentsComponent } from './appointments/appointments.component';
import { clientsRoutes } from './clients.routes';

@NgModule({
  imports: [
    CommonModule,
    AppointmentsComponent, // Importando o componente standalone em vez de declará-lo
    RouterModule.forChild(clientsRoutes)
  ],
  exports: [AppointmentsComponent, RouterModule]
})
export class ClientsModule { }

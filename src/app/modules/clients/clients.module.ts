import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { clientsRoutes } from './clients.routes';

@NgModule({
  imports: [
    CommonModule,
    RouterModule.forChild(clientsRoutes)
  ],
  exports: [RouterModule]
})
export class ClientsModule { }

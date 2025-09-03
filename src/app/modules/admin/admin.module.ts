import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { DashboardComponent } from './dashboard/dashboard.component';
import { adminRoutes } from './admin.routes';

@NgModule({
  imports: [
    CommonModule,
    DashboardComponent, // Importando o componente standalone em vez de declará-lo
    RouterModule.forChild(adminRoutes)
  ],
  exports: [DashboardComponent, RouterModule]
})
export class AdminModule { }

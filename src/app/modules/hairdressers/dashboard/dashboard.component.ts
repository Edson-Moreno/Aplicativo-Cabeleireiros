import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import { CalendarComponent } from './calendar.component';

@Component({
  selector: 'app-hairdressers-dashboard',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule, CalendarComponent],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.scss']
})
export class HairdressersDashboardComponent implements OnInit {
  appointmentStats: any = {};
  revenueStats: any = {};
  workHoursStats: any = {};
  appointmentChartData: any[] = [];
  revenueByService: any[] = [];
  popularHairstyles: any[] = [];
  todaysAppointments: any[] = [];
  completionRate: number = 0;



  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Carregar estatísticas dos agendamentos
    this.appointmentStats = this.dataService.getAppointmentStats();

    // Carregar estatísticas de receita
    this.revenueStats = this.dataService.getRevenueStats();

    // Carregar estatísticas de horas de trabalho
    this.workHoursStats = this.dataService.getWorkHoursStats();

    // Calcular taxa de conclusão
    this.completionRate = this.appointmentStats.total > 0
      ? (this.appointmentStats.completed / this.appointmentStats.total) * 100
      : 0;

    // Carregar agendamentos de hoje
    this.loadTodaysAppointments();

    // Preparar dados para gráficos
    this.prepareAppointmentChartData();
    this.prepareRevenueByServiceData();
    this.preparePopularHairstyles();
  }

  prepareAppointmentChartData() {
    const total = this.appointmentStats.total || 1;
    this.appointmentChartData = [
      {
        label: 'Pendentes',
        value: this.appointmentStats.pending,
        percentage: Math.round((this.appointmentStats.pending / total) * 100),
        color: '#f59e0b'
      },
      {
        label: 'Confirmados',
        value: this.appointmentStats.confirmed,
        percentage: Math.round((this.appointmentStats.confirmed / total) * 100),
        color: '#3b82f6'
      },
      {
        label: 'Concluídos',
        value: this.appointmentStats.completed,
        percentage: Math.round((this.appointmentStats.completed / total) * 100),
        color: '#10b981'
      },
      {
        label: 'Cancelados',
        value: this.appointmentStats.cancelled,
        percentage: Math.round((this.appointmentStats.cancelled / total) * 100),
        color: '#ef4444'
      }
    ];
  }

  prepareRevenueByServiceData() {
    const appointments = this.dataService.getAppointments();
    const completedAppointments = appointments.filter(a => a.status === 'completed');

    const revenueByService: {[key: string]: number} = {};
    completedAppointments.forEach(app => {
      const service = app.service;
      revenueByService[service] = (revenueByService[service] || 0) + (app.price || 0);
    });

    const totalRevenue = Object.values(revenueByService).reduce((sum, revenue) => sum + revenue, 0);

    this.revenueByService = Object.entries(revenueByService)
      .map(([service, revenue]) => ({
        service,
        revenue,
        percentage: Math.round((revenue / totalRevenue) * 100)
      }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
  }

  preparePopularHairstyles() {
    const appointments = this.dataService.getAppointments();
    const hairstyles = this.dataService.getHairstyles();

    const serviceCount: {[key: string]: number} = {};
    appointments.forEach(app => {
      serviceCount[app.service] = (serviceCount[app.service] || 0) + 1;
    });

    this.popularHairstyles = hairstyles
      .map(style => ({
        ...style,
        count: serviceCount[style.name] || 0
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 4);
  }

  loadTodaysAppointments() {
    // Usar data base de setembro de 2024 para manter consistência com os dados mock
    const today = '2024-09-03';
    const allAppointments = this.dataService.getAppointments();

    this.todaysAppointments = allAppointments
      .filter(appointment => appointment.date === today)
      .sort((a, b) => a.time.localeCompare(b.time));
  }

  // Utility methods for dashboard functionality
  getCurrentDate(): string {
    // Usar data base de setembro de 2024 para manter consistência com os dados mock
    const baseDate = new Date('2024-09-03');
    return baseDate.toLocaleDateString('pt-BR');
  }

  getCurrentTime(): string {
    // Usar horário fixo para manter consistência
    return '14:30';
  }

  getUnreadNotifications(): number {
    const notifications = this.dataService.getNotifications();
    return notifications.filter(n => !n.read).length;
  }

  getWaitingQueueCount(): number {
    const waitingQueue = this.dataService.getWaitingQueue();
    return waitingQueue.length;
  }
}

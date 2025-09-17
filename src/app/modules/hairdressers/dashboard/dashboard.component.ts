import { Component, OnInit, HostListener } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import { ApiService } from '../../../core/services/api.service';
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
  showTodayModal: boolean = false;
  completionRate: number = 0;

  // Controles do modal "Agendamentos de Hoje"
  todaySearchTerm: string = '';
  todayStatus: 'all' | 'confirmed' | 'completed' | 'pending' | 'cancelled' = 'all';
  todaySort: 'time-asc' | 'time-desc' | 'price-asc' | 'price-desc' = 'time-asc';

  constructor(private dataService: DataService, private apiService: ApiService, private router: Router) {}

  ngOnInit() {
    this.loadDashboardData();
  }

  loadDashboardData() {
    // Load hairdresser's appointments from API (assuming hairdresser ID is 1 for now)
    this.apiService.getAppointments({ hairdresserId: 1 }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          const appointments = response.data;
          this.appointmentStats = {
            total: appointments.length,
            pending: appointments.filter((a: any) => a.status === 'scheduled').length,
            confirmed: appointments.filter((a: any) => a.status === 'confirmed').length,
            completed: appointments.filter((a: any) => a.status === 'completed').length,
            cancelled: appointments.filter((a: any) => a.status === 'cancelled').length
          };

          const completedAppointments = appointments.filter((a: any) => a.status === 'completed');
          this.revenueStats = {
            totalRevenue: completedAppointments.reduce((sum: number, a: any) => sum + (a.price || 0), 0),
            averageRevenue: completedAppointments.length > 0
              ? completedAppointments.reduce((sum: number, a: any) => sum + (a.price || 0), 0) / completedAppointments.length
              : 0
          };

          this.completionRate = this.appointmentStats.total > 0
            ? (this.appointmentStats.completed / this.appointmentStats.total) * 100
            : 0;
        }
      },
      error: (error) => {
        console.error('Error loading appointments:', error);
        // Fallback to mock data
        this.appointmentStats = this.dataService.getAppointmentStats();
        this.revenueStats = this.dataService.getRevenueStats();
        this.completionRate = this.appointmentStats.total > 0
          ? (this.appointmentStats.completed / this.appointmentStats.total) * 100
          : 0;
      }
    });

    // Load hairdresser's ratings
    this.apiService.getRatingsByHairdresser(1).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Process ratings data if needed
        }
      },
      error: (error) => {
        console.error('Error loading ratings:', error);
      }
    });

    // Load today's appointments from API
    this.loadTodaysAppointments();

    // Prepare chart data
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
    // Load today's appointments for the hairdresser
    const today = this.getTodayISO();
    this.apiService.getAppointments({ hairdresserId: 1, date: today }).subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.todaysAppointments = response.data.map((app: any) => ({
            id: app.id,
            clientName: app.client?.user?.first_name + ' ' + app.client?.user?.last_name,
            service: app.service_type,
            date: new Date(app.scheduled_at).toISOString().split('T')[0],
            time: new Date(app.scheduled_at).toTimeString().slice(0, 5),
            price: app.price,
            status: app.status,
            notes: app.notes,
            duration: app.duration_minutes
          })).sort((a: any, b: any) => a.time.localeCompare(b.time));
        }
      },
      error: (error) => {
        console.error('Error loading today\'s appointments:', error);
        // Fallback to mock data
        const allAppointments = this.dataService.getAppointments();
        this.todaysAppointments = allAppointments
          .filter(appointment => appointment.date === today)
          .sort((a, b) => a.time.localeCompare(b.time));
      }
    });
  }

  private getTodayISO(): string {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  // Utility methods for dashboard functionality
  getCurrentDate(): string {
    // Usar data atual para mostrar a data correta
    return new Date().toLocaleDateString('pt-BR');
  }

  getCurrentTime(): string {
    // Usar horário atual para mostrar o horário correto
    return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  getUnreadNotifications(): number {
    const notifications = this.dataService.getNotifications();
    return notifications.filter(n => !n.read).length;
  }

  getWaitingQueueCount(): number {
    const waitingQueue = this.dataService.getWaitingQueue();
    return waitingQueue.length;
  }

  // TrackBy function for better performance
  trackByAppointment(index: number, appointment: any): any {
    return appointment.id || index;
  }

  // Get service duration based on service name
  getServiceDuration(serviceName: string): number {
    const hairstyles = this.dataService.getHairstyles();
    const service = hairstyles.find(h => h.name === serviceName);
    return service ? service.duration : 60; // Default 60 minutes
  }

  // Get status icon based on appointment status
  getStatusIcon(status: string): string {
    switch (status) {
      case 'confirmed': return 'fa-check-circle';
      case 'completed': return 'fa-check-double';
      case 'pending': return 'fa-clock';
      case 'cancelled': return 'fa-times-circle';
      default: return 'fa-question-circle';
    }
  }

  // Check if appointment is currently active
  isAppointmentActive(appointment: any): boolean {
    if (appointment.status !== 'confirmed') return false;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [hours, minutes] = appointment.time.split(':').map(Number);
    const appointmentTime = hours * 60 + minutes;
    const duration = this.getServiceDuration(appointment.service);

    return currentTime >= appointmentTime && currentTime <= (appointmentTime + duration);
  }

  // Get appointment progress percentage
  getAppointmentProgress(appointment: any): number {
    if (!this.isAppointmentActive(appointment)) return 0;

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [hours, minutes] = appointment.time.split(':').map(Number);
    const appointmentTime = hours * 60 + minutes;
    const duration = this.getServiceDuration(appointment.service);

    const elapsed = currentTime - appointmentTime;
    return Math.min((elapsed / duration) * 100, 100);
  }

  // Get time remaining for active appointment
  getTimeRemaining(appointment: any): string {
    if (!this.isAppointmentActive(appointment)) return '';

    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const [hours, minutes] = appointment.time.split(':').map(Number);
    const appointmentTime = hours * 60 + minutes;
    const duration = this.getServiceDuration(appointment.service);

    const remaining = (appointmentTime + duration) - currentTime;
    const remainingHours = Math.floor(remaining / 60);
    const remainingMinutes = remaining % 60;

    if (remainingHours > 0) {
      return `${remainingHours}h ${remainingMinutes}min`;
    } else {
      return `${remainingMinutes}min`;
    }
  }

  // Get total revenue for today's appointments
  getTodaysRevenue(): number {
    return this.todaysAppointments.reduce((total, appointment) => {
      return total + (appointment.price || 0);
    }, 0);
  }

  // Get total duration for today's appointments
  getTodaysDuration(): number {
    return this.todaysAppointments.reduce((total, appointment) => {
      return total + this.getServiceDuration(appointment.service);
    }, 0);
  }

  // Get count of completed appointments today
  getCompletedCount(): number {
    return this.todaysAppointments.filter(appointment => appointment.status === 'completed').length;
  }

  // Modal controls for "Agendamentos de Hoje"
  openTodayModal(): void {
    this.showTodayModal = true;
  }

  closeTodayModal(): void {
    this.showTodayModal = false;
  }

  // Fechar modal no ESC
  @HostListener('document:keydown.escape')
  onEscClose() {
    if (this.showTodayModal) {
      this.closeTodayModal();
    }
  }

  // Lista filtrada/ordenada para o modal
  getFilteredTodayAppointments(): any[] {
    let items = [...this.todaysAppointments];

    // Filtro por status
    if (this.todayStatus !== 'all') {
      items = items.filter(a => a.status === this.todayStatus);
    }

    // Filtro por pesquisa (cliente ou serviço)
    const term = (this.todaySearchTerm || '').trim().toLowerCase();
    if (term) {
      items = items.filter(a =>
        (a.clientName || '').toLowerCase().includes(term) ||
        (a.service || '').toLowerCase().includes(term)
      );
    }

    // Ordenação
    switch (this.todaySort) {
      case 'time-asc':
        items.sort((a, b) => a.time.localeCompare(b.time));
        break;
      case 'time-desc':
        items.sort((a, b) => b.time.localeCompare(a.time));
        break;
      case 'price-asc':
        items.sort((a, b) => (a.price || 0) - (b.price || 0));
        break;
      case 'price-desc':
        items.sort((a, b) => (b.price || 0) - (a.price || 0));
        break;
    }

    return items;
  }

  // Navegar para a página de agendamentos com parâmetros (cliente/data/hora)
  navigateToAppointment(a: any): void {
    this.closeTodayModal();
    this.router.navigate(['/hairdressers/appointments'], {
      queryParams: {
        client: a.clientName || '',
        date: a.date || '',
        time: a.time || ''
      }
    });
  }

  // Ver detalhes: navegar e focar no cartão (usa highlight e scroll do componente de agendamentos)
  viewAppointmentDetails(a: any): void {
    this.closeTodayModal();
    this.router.navigate(['/hairdressers/appointments'], {
      queryParams: {
        client: a.clientName || '',
        date: a.date || '',
        time: a.time || '',
        details: '1'
      }
    });
  }

  // Editar: navegar e abrir o modal de edição no componente de agendamentos
  editAppointmentFromModal(a: any): void {
    this.closeTodayModal();
    this.router.navigate(['/hairdressers/appointments'], {
      queryParams: {
        client: a.clientName || '',
        date: a.date || '',
        time: a.time || '',
        edit: '1'
      }
    });
  }
}

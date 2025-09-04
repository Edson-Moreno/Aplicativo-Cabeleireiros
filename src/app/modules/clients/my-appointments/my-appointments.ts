import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-my-appointments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="my-appointments-container">
      <!-- Header Section -->
      <div class="appointments-header">
        <div class="header-content">
          <h1><i class="fas fa-calendar-check"></i> Meus Agendamentos</h1>
          <p>Gerencie e acompanhe todos os seus agendamentos de forma organizada</p>
        </div>
        <div class="header-stats">
          <div class="stat-card">
            <div class="stat-icon upcoming">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-info">
              <h3>{{ getUpcomingAppointments().length }}</h3>
              <span>Próximos</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon completed">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-info">
              <h3>{{ getCompletedAppointments().length }}</h3>
              <span>Concluídos</span>
            </div>
          </div>
          <div class="stat-card">
            <div class="stat-icon pending">
              <i class="fas fa-hourglass-half"></i>
            </div>
            <div class="stat-info">
              <h3>{{ getPendingAppointments().length }}</h3>
              <span>Pendentes</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Filters and Search -->
      <div class="filters-section">
        <div class="search-bar">
          <i class="fas fa-search"></i>
          <input type="text" [(ngModel)]="searchTerm" (input)="filterAppointments()" placeholder="Buscar agendamentos...">
        </div>
        <div class="filter-buttons">
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'all'"
            (click)="setFilter('all')">
            <i class="fas fa-list"></i>
            Todos
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'upcoming'"
            (click)="setFilter('upcoming')">
            <i class="fas fa-clock"></i>
            Próximos
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'completed'"
            (click)="setFilter('completed')">
            <i class="fas fa-check-circle"></i>
            Concluídos
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'cancelled'"
            (click)="setFilter('cancelled')">
            <i class="fas fa-times-circle"></i>
            Cancelados
          </button>
        </div>
        <div class="view-toggle">
          <button
            class="view-btn"
            [class.active]="viewMode === 'cards'"
            (click)="setViewMode('cards')">
            <i class="fas fa-th"></i>
          </button>
          <button
            class="view-btn"
            [class.active]="viewMode === 'timeline'"
            (click)="setViewMode('timeline')">
            <i class="fas fa-stream"></i>
          </button>
        </div>
      </div>

      <!-- Appointments Content -->
      <div class="appointments-content" *ngIf="filteredAppointments.length > 0">
        <!-- Cards View -->
        <div class="appointments-grid" *ngIf="viewMode === 'cards'">
          <div
            class="appointment-card"
            *ngFor="let appointment of paginatedAppointments; trackBy: trackByAppointment"
            [class]="appointment.status"
            (click)="openAppointmentDetails(appointment)">
            <div class="card-header">
              <div class="service-info">
                <h3>{{ appointment.service }}</h3>
                <div class="hairdresser">
                  <i class="fas fa-user-tie"></i>
                  <span>{{ getHairdresserName(appointment) }}</span>
                </div>
              </div>
              <div class="status-badge" [class]="appointment.status">
                <i class="fas" [class]="getStatusIcon(appointment.status)"></i>
                {{ getStatusText(appointment.status) }}
              </div>
            </div>

            <div class="card-content">
              <div class="appointment-details">
                <div class="detail-item">
                  <i class="fas fa-calendar"></i>
                  <span>{{ formatDate(appointment.date) }}</span>
                </div>
                <div class="detail-item">
                  <i class="fas fa-clock"></i>
                  <span>{{ appointment.time }}</span>
                </div>
                <div class="detail-item" *ngIf="appointment.price">
                  <i class="fas fa-dollar-sign"></i>
                  <span>CVE {{ appointment.price }}</span>
                </div>
              </div>

              <div class="card-actions" *ngIf="appointment.status === 'pending'">
                <button class="action-btn cancel" (click)="cancelAppointment(appointment); $event.stopPropagation()">
                  <i class="fas fa-times"></i>
                  Cancelar
                </button>
                <button class="action-btn reschedule" (click)="rescheduleAppointment(appointment); $event.stopPropagation()">
                  <i class="fas fa-edit"></i>
                  Reagendar
                </button>
              </div>
            </div>

            <div class="card-footer" *ngIf="appointment.notes">
              <i class="fas fa-sticky-note"></i>
              <span>{{ appointment.notes }}</span>
            </div>
          </div>
        </div>

        <!-- Timeline View -->
        <div class="timeline-view" *ngIf="viewMode === 'timeline'">
          <div class="timeline">
            <div
              class="timeline-item"
              *ngFor="let appointment of paginatedAppointments; trackBy: trackByAppointment"
              [class]="appointment.status">
              <div class="timeline-marker" [class]="appointment.status">
                <i class="fas" [class]="getStatusIcon(appointment.status)"></i>
              </div>
              <div class="timeline-content" (click)="openAppointmentDetails(appointment)">
                <div class="timeline-header">
                  <h4>{{ appointment.service }}</h4>
                  <span class="timeline-date">{{ formatDate(appointment.date) }} às {{ appointment.time }}</span>
                </div>
                <div class="timeline-details">
                  <span class="hairdresser">{{ getHairdresserName(appointment) }}</span>
                  <span class="price" *ngIf="appointment.price">• CVE {{ appointment.price }}</span>
                </div>
                <div class="timeline-actions" *ngIf="appointment.status === 'pending'">
                  <button class="timeline-action-btn" (click)="cancelAppointment(appointment); $event.stopPropagation()">
                    Cancelar
                  </button>
                  <button class="timeline-action-btn primary" (click)="rescheduleAppointment(appointment); $event.stopPropagation()">
                    Reagendar
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Pagination -->
        <div class="pagination" *ngIf="totalPages > 1">
          <button
            class="page-btn"
            [disabled]="currentPage === 1"
            (click)="changePage(currentPage - 1)">
            <i class="fas fa-chevron-left"></i>
          </button>

          <span class="page-info">
            Página {{ currentPage }} de {{ totalPages }}
          </span>

          <button
            class="page-btn"
            [disabled]="currentPage === totalPages"
            (click)="changePage(currentPage + 1)">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>

      <!-- Empty State -->
      <div class="empty-state" *ngIf="filteredAppointments.length === 0">
        <div class="empty-state-content">
          <i class="fas fa-calendar-times"></i>
          <h3>{{ getEmptyStateTitle() }}</h3>
          <p>{{ getEmptyStateMessage() }}</p>
          <button class="empty-state-btn" routerLink="/clients">
            <i class="fas fa-plus"></i>
            Agendar Novo Serviço
          </button>
        </div>
      </div>

      <!-- Appointment Details Modal -->
      <div class="modal-overlay" *ngIf="showDetailsModal" (click)="closeDetailsModal()">
        <div class="modal" (click)="$event.stopPropagation()" *ngIf="selectedAppointment">
          <div class="modal-header">
            <h3>Detalhes do Agendamento</h3>
            <button class="modal-close" (click)="closeDetailsModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-content">
            <div class="appointment-details-grid">
              <div class="detail-section">
                <h4><i class="fas fa-cut"></i> Serviço</h4>
                <p>{{ selectedAppointment.service }}</p>
              </div>

              <div class="detail-section">
                <h4><i class="fas fa-user-tie"></i> Cabeleireiro</h4>
                <p>{{ getHairdresserName(selectedAppointment) }}</p>
              </div>

              <div class="detail-section">
                <h4><i class="fas fa-calendar"></i> Data e Hora</h4>
                <p>{{ formatDate(selectedAppointment.date) }} às {{ selectedAppointment.time }}</p>
              </div>

              <div class="detail-section" *ngIf="selectedAppointment.price">
                <h4><i class="fas fa-dollar-sign"></i> Preço</h4>
                <p>CVE {{ selectedAppointment.price }}</p>
              </div>

              <div class="detail-section" *ngIf="selectedAppointment.notes">
                <h4><i class="fas fa-sticky-note"></i> Observações</h4>
                <p>{{ selectedAppointment.notes }}</p>
              </div>

              <div class="detail-section">
                <h4><i class="fas fa-info-circle"></i> Status</h4>
                <span class="status-badge large" [class]="selectedAppointment.status">
                  <i class="fas" [class]="getStatusIcon(selectedAppointment.status)"></i>
                  {{ getStatusText(selectedAppointment.status) }}
                </span>
              </div>
            </div>
          </div>

          <div class="modal-actions" *ngIf="selectedAppointment.status === 'pending'">
            <button class="modal-btn cancel" (click)="cancelAppointment(selectedAppointment)">
              <i class="fas fa-times"></i>
              Cancelar Agendamento
            </button>
            <button class="modal-btn primary" (click)="rescheduleAppointment(selectedAppointment)">
              <i class="fas fa-edit"></i>
              Reagendar
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./my-appointments.scss']
})
export class MyAppointments implements OnInit {
  appointments: any[] = [];
  filteredAppointments: any[] = [];
  paginatedAppointments: any[] = [];

  searchTerm = '';
  activeFilter = 'all';
  viewMode = 'cards';
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 1;

  showDetailsModal = false;
  selectedAppointment: any = null;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadAppointments();
  }

  loadAppointments() {
    // Get current client name from profile
    const clientProfile = this.dataService.getClientProfile();
    const clientName = clientProfile?.name || 'Cliente User';

    // Filter appointments for current client
    this.appointments = this.dataService.getAppointments()
      .filter((app: any) => app.clientName === clientName)
      .sort((a: any, b: any) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB.getTime() - dateA.getTime(); // Most recent first
      });

    this.filterAppointments();
  }

  filterAppointments() {
    let filtered = [...this.appointments];

    // Apply search filter
    if (this.searchTerm.trim()) {
      const search = this.searchTerm.toLowerCase();
      filtered = filtered.filter(app =>
        app.service.toLowerCase().includes(search) ||
        this.getHairdresserName(app).toLowerCase().includes(search) ||
        app.date.includes(search)
      );
    }

    // Apply status filter
    if (this.activeFilter !== 'all') {
      filtered = filtered.filter(app => {
        switch (this.activeFilter) {
          case 'upcoming':
            return app.status === 'confirmed' && this.isUpcoming(app);
          case 'completed':
            return app.status === 'completed';
          case 'cancelled':
            return app.status === 'cancelled';
          default:
            return true;
        }
      });
    }

    this.filteredAppointments = filtered;
    this.updatePagination();
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
    this.currentPage = 1;
    this.filterAppointments();
  }

  setViewMode(mode: string) {
    this.viewMode = mode;
  }

  updatePagination() {
    this.totalPages = Math.ceil(this.filteredAppointments.length / this.itemsPerPage);
    const startIndex = (this.currentPage - 1) * this.itemsPerPage;
    const endIndex = startIndex + this.itemsPerPage;
    this.paginatedAppointments = this.filteredAppointments.slice(startIndex, endIndex);
  }

  changePage(page: number) {
    if (page >= 1 && page <= this.totalPages) {
      this.currentPage = page;
      this.updatePagination();
    }
  }

  // Helper methods
  getUpcomingAppointments() {
    return this.appointments.filter(app =>
      app.status === 'confirmed' && this.isUpcoming(app)
    );
  }

  getCompletedAppointments() {
    return this.appointments.filter(app => app.status === 'completed');
  }

  getPendingAppointments() {
    return this.appointments.filter(app => app.status === 'pending');
  }

  isUpcoming(appointment: any): boolean {
    const appointmentDate = new Date(`${appointment.date}T${appointment.time}`);
    const now = new Date();
    return appointmentDate > now;
  }

  getHairdresserName(appointment: any): string {
    // Try to find hairdresser by ID or return a default
    const hairdressers = this.dataService.getChatUsers()?.hairdressers || [];
    const hairdresser = hairdressers.find((h: any) => h.id === appointment.hairdresserId);
    return hairdresser ? hairdresser.name : 'Cabeleireiro';
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      'pending': 'fa-hourglass-start',
      'confirmed': 'fa-check-circle',
      'completed': 'fa-check-double',
      'cancelled': 'fa-times-circle',
      'no-show': 'fa-user-slash'
    };
    return icons[status] || 'fa-question-circle';
  }

  getStatusText(status: string): string {
    const texts: { [key: string]: string } = {
      'pending': 'Pendente',
      'confirmed': 'Confirmado',
      'completed': 'Concluído',
      'cancelled': 'Cancelado',
      'no-show': 'Faltou'
    };
    return texts[status] || status;
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-PT', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  trackByAppointment(index: number, appointment: any): string {
    return appointment.id || `${appointment.service}-${appointment.date}-${appointment.time}`;
  }

  // Modal methods
  openAppointmentDetails(appointment: any) {
    this.selectedAppointment = appointment;
    this.showDetailsModal = true;
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedAppointment = null;
  }

  // Action methods
  cancelAppointment(appointment: any) {
    if (confirm('Tem certeza que deseja cancelar este agendamento?')) {
      // Find appointment index in original array
      const index = this.dataService.getAppointments().findIndex((a: any) =>
        a.clientName === appointment.clientName &&
        a.service === appointment.service &&
        a.date === appointment.date &&
        a.time === appointment.time
      );

      if (index !== -1) {
        this.dataService.updateAppointment(index, { ...appointment, status: 'cancelled' });
        this.loadAppointments(); // Reload to reflect changes
        alert('Agendamento cancelado com sucesso!');
      }
    }
  }

  rescheduleAppointment(appointment: any) {
    // For now, just show an alert. In a real app, this would open a rescheduling modal
    alert('Funcionalidade de reagendamento será implementada em breve!');
  }

  // Empty state methods
  getEmptyStateTitle(): string {
    if (this.searchTerm) {
      return 'Nenhum resultado encontrado';
    }
    switch (this.activeFilter) {
      case 'upcoming':
        return 'Nenhum agendamento futuro';
      case 'completed':
        return 'Nenhum agendamento concluído';
      case 'cancelled':
        return 'Nenhum agendamento cancelado';
      default:
        return 'Nenhum agendamento encontrado';
    }
  }

  getEmptyStateMessage(): string {
    if (this.searchTerm) {
      return 'Tente ajustar os termos da busca ou remover os filtros aplicados.';
    }
    switch (this.activeFilter) {
      case 'upcoming':
        return 'Você não possui agendamentos futuros confirmados.';
      case 'completed':
        return 'Você ainda não concluiu nenhum agendamento.';
      case 'cancelled':
        return 'Você não possui agendamentos cancelados.';
      default:
        return 'Você ainda não fez nenhum agendamento. Que tal agendar seu primeiro serviço?';
    }
  }
}

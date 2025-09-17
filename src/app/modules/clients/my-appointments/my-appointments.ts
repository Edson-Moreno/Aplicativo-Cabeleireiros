import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';
import { AutoRefreshService } from '../../../shared/auto-refresh.service';
import { ApiService } from '../../../core/services/api.service';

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
        <div class="filters-header">
          <div class="search-bar">
            <i class="fas fa-search"></i>
            <input type="text" [(ngModel)]="searchTerm" (input)="filterAppointments()" placeholder="Buscar agendamentos...">
          </div>
          <div class="header-actions">
            <button class="btn-sync" (click)="syncWithHairdresser()" title="Sincronizar com mudanças do cabeleireiro">
              <i class="fas fa-sync-alt"></i>
              Sincronizar
            </button>
            <button class="btn-new-appointment" (click)="openNewAppointmentModal()">
              <i class="fas fa-plus"></i>
              Agendar Novo Serviço
            </button>
          </div>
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

              <div class="card-actions">
                <div *ngIf="appointment.status === 'pending'">
                  <button class="action-btn cancel" (click)="cancelAppointment(appointment); $event.stopPropagation()">
                    <i class="fas fa-times"></i>
                    Cancelar
                  </button>
                  <button class="action-btn reschedule" (click)="rescheduleAppointment(appointment); $event.stopPropagation()">
                    <i class="fas fa-edit"></i>
                    Reagendar
                  </button>
                </div>
                <div *ngIf="appointment.status === 'completed' && !appointment.is_rated">
                  <button class="action-btn rate" (click)="rateAppointment(appointment); $event.stopPropagation()">
                    <i class="fas fa-star"></i>
                    Avaliar
                  </button>
                </div>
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
          <button class="empty-state-btn" (click)="openNewAppointmentModal()">
            <i class="fas fa-plus"></i>
            Agendar Novo Serviço
          </button>
        </div>
      </div>

      <!-- New Appointment Modal -->
      <div class="modal-overlay" *ngIf="showNewAppointmentModal" (click)="closeNewAppointmentModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>
              <i class="fas fa-plus"></i>
              Agendar Novo Serviço
            </h3>
            <button type="button" (click)="closeNewAppointmentModal()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form (ngSubmit)="submitNewAppointment()" #appointmentForm="ngForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="hairdresser">Cabeleireiro:</label>
                <select id="hairdresser" name="hairdresserId" [(ngModel)]="newAppointmentForm.hairdresserId" required #hairdresser="ngModel">
                  <option value="">Selecione um cabeleireiro</option>
                  <option *ngFor="let hairdresser of getAvailableHairdressers()" [value]="hairdresser.id">
                    {{ hairdresser.name }}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label for="service">Serviço:</label>
                <select id="service" name="service" [(ngModel)]="newAppointmentForm.service" required #service="ngModel">
                  <option value="">Selecione um serviço</option>
                  <option *ngFor="let service of getAvailableServices()" [value]="service.name">
                    {{ service.name }} - CVE {{ service.price }}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label for="date">Data:</label>
                <input type="date" id="date" name="date" [(ngModel)]="newAppointmentForm.date" required #date="ngModel" [min]="getMinDate()">
              </div>

              <div class="form-group">
                <label for="time">Hora:</label>
                <input type="time" id="time" name="time" [(ngModel)]="newAppointmentForm.time" required #time="ngModel">
              </div>
            </div>

            <div class="form-group">
              <label for="notes">Observações:</label>
              <textarea id="notes" name="notes" [(ngModel)]="newAppointmentForm.notes" rows="3" placeholder="Observações adicionais..." #notes="ngModel"></textarea>
            </div>

            <div class="modal-actions">
              <button type="submit" [disabled]="!appointmentForm.valid" class="btn-primary">
                <i class="fas fa-calendar-plus"></i>
                Agendar Serviço
              </button>
              <button type="button" (click)="closeNewAppointmentModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Cancelar
              </button>
            </div>
          </form>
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
  availableHairdressers: any[] = [];

  searchTerm = '';
  activeFilter = 'all';
  viewMode = 'cards';
  currentPage = 1;
  itemsPerPage = 6;
  totalPages = 1;

  showDetailsModal = false;
  selectedAppointment: any = null;

  // New appointment modal
  showNewAppointmentModal = false;
  newAppointmentForm = {
    hairdresserId: '',
    service: '',
    date: '',
    time: '',
    notes: ''
  };

  constructor(
    private dataService: DataService,
    private apiService: ApiService,
    private autoRefreshService: AutoRefreshService
  ) {}

  ngOnInit() {
    this.loadAppointments();
    this.loadAvailableHairdressers();

    // Start real-time refresh using the enhanced service
    this.autoRefreshService.startRealTimeAppointmentRefresh(
      'client-appointments',
      'client',
      1, // client ID
      (newAppointments) => {
        // Update appointments when data changes
        this.appointments = newAppointments;
        this.filterAppointments();
      }
    );
  }

  ngOnDestroy() {
    // Stop real-time refresh when component is destroyed
    this.autoRefreshService.stopRealTimeAppointmentRefresh('client-appointments');
  }


  loadAppointments() {
    console.log('🔄 Cliente: Carregando agendamentos...');

    // 📂 PRIMEIRO: Tentar carregar dados salvos no localStorage (sincronizados com cabeleireiro)
    const savedAppointments = this.loadAppointmentsFromLocalStorage();
    if (savedAppointments && savedAppointments.length > 0) {
      console.log('✅ Cliente: Usando dados salvos no localStorage');
      this.appointments = savedAppointments;
      this.filterAppointments();
      return; // Não faz chamada da API se há dados salvos
    }

    // 🔄 SEGUNDO: Se não há dados salvos, fazer chamada da API
    console.log('🔄 Cliente: Carregando da API...');

    this.apiService.getAppointments({ clientId: 1 }).subscribe({
      next: (response) => {
        if (response.success && response.data && Array.isArray(response.data)) {
          // Get current client name from profile
          const clientProfile = this.dataService.getClientProfile();
          const clientName = clientProfile?.name || 'Cliente User';

          this.appointments = response.data.map((app: any) => ({
            id: app.id,
            clientName: clientName, // Use actual client name from profile
            service: app.service_type,
            date: new Date(app.scheduled_at).toISOString().split('T')[0],
            time: new Date(app.scheduled_at).toTimeString().slice(0, 5),
            price: app.price,
            status: app.status === 'scheduled' ? 'pending' : app.status, // Map scheduled to pending
            hairdresserId: app.hairdresser_id,
            hairdresserName: 'Maria Cabeleireira', // Default hairdresser name
            notes: app.notes,
            duration: app.duration_minutes
          }));

          console.log('📊 Cliente: Agendamentos carregados da API:', this.appointments.length, 'itens');

          // 💾 Salvar dados da API no localStorage para sincronização
          this.saveAppointmentsToLocalStorage();

          this.filterAppointments();
        } else {
          // Fallback to mock data
          this.loadMockAppointments();
        }
      },
      error: (error) => {
        console.error('❌ Cliente: Erro ao carregar agendamentos da API:', error);
        // Fallback to mock data
        this.loadMockAppointments();
      }
    });
  }

  private loadMockAppointments() {
    // Get current client name from profile
    const clientProfile = this.dataService.getClientProfile();
    const clientName = clientProfile?.name || 'Cliente User';

    // Filter appointments for current client and update client names to match profile
    this.appointments = this.dataService.getAppointments()
      .filter((app: any) => {
        // For client view, show all appointments that would belong to this client
        // In a real app, this would be filtered by client ID
        return true; // For now, show all appointments but update the client name
      })
      .map((app: any) => ({
        ...app,
        clientName: clientName // Use the actual client name from profile
      }))
      .sort((a: any, b: any) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB.getTime() - dateA.getTime(); // Most recent first
      });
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

  openNewAppointmentModal() {
    this.newAppointmentForm = {
      hairdresserId: '',
      service: '',
      date: '',
      time: '',
      notes: ''
    };
    this.showNewAppointmentModal = true;
  }

  closeNewAppointmentModal() {
    this.showNewAppointmentModal = false;
  }

  submitNewAppointment() {
    if (!this.newAppointmentForm.hairdresserId || !this.newAppointmentForm.service ||
        !this.newAppointmentForm.date || !this.newAppointmentForm.time) {
      alert('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    // Get service details for price and duration calculation
    const serviceDetails = this.getAvailableServices().find(s => s.name === this.newAppointmentForm.service);
    const price = serviceDetails ? serviceDetails.price : 0;
    const durationMinutes = serviceDetails ? serviceDetails.duration : 60; // Default 60 minutes

    // Create appointment data
    const appointmentData = {
      hairdresserId: parseInt(this.newAppointmentForm.hairdresserId),
      scheduledAt: `${this.newAppointmentForm.date}T${this.newAppointmentForm.time}:00`,
      serviceType: this.newAppointmentForm.service,
      price: price,
      durationMinutes: durationMinutes,
      notes: this.newAppointmentForm.notes || ''
    };

    // Call API to create appointment
    this.apiService.createAppointment(appointmentData).subscribe({
      next: (response) => {
        if (response.success) {
          alert('Agendamento criado com sucesso! Aguarde a confirmação do cabeleireiro.');
          this.closeNewAppointmentModal();
          this.loadAppointments(); // Reload to show new appointment
        } else {
          alert('Erro ao criar agendamento: ' + (response.message || 'Erro desconhecido'));
        }
      },
      error: (error) => {
        console.error('Error creating appointment:', error);
        alert('Erro ao criar agendamento. Tente novamente.');
      }
    });
  }

  loadAvailableHairdressers() {
    // Load hairdressers from API
    this.apiService.getHairdressers().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          // Map API response to expected format
          this.availableHairdressers = response.data.map((hd: any) => ({
            id: hd.id.toString(),
            name: hd.name,
            specialty: this.getSpecialtyFromServices(hd.specialization || []),
            rating: hd.rating || 4.5,
            totalReviews: hd.total_reviews || hd.totalAppointments || 0,
            experience: 5,
            location: 'Praia, Cabo Verde',
            photoUrl: hd.photoUrl || 'assets/default-user-photo.svg',
            isOnline: hd.status === 'online',
            services: hd.specialization || ['Cortes', 'Tratamentos'],
            availability: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta']
          }));
        } else {
          // Fallback to mock data
          this.loadMockHairdressers();
        }
      },
      error: (error) => {
        console.error('Error loading hairdressers:', error);
        // Fallback to mock data
        this.loadMockHairdressers();
      }
    });
  }

  private loadMockHairdressers() {
    const chatUsers = this.dataService.getChatUsers();
    this.availableHairdressers = chatUsers?.hairdressers || [];
  }

  getAvailableHairdressers() {
    // Return loaded hairdressers (from API or fallback)
    return this.availableHairdressers;
  }

  private getSpecialtyFromServices(services: string[]): string {
    if (!services || services.length === 0) return 'Cabeleireiro Geral';

    // Determinar especialidade baseada nos serviços mais comuns
    const serviceKeywords = {
      'Cortes Masculinos': ['corte masculino', 'barba', 'bigode', 'corte executivo'],
      'Coloração e Tratamentos': ['coloração', 'tratamento', 'reflexos', 'mechas', 'alisamento'],
      'Penteados e Eventos': ['penteado', 'noiva', 'evento', 'tranças africanas', 'box braids'],
      'Cortes Femininos': ['corte feminino', 'escova', 'corte longo'],
      'Tratamentos Capilares': ['hidratação', 'reconstrutor', 'botox', 'escova progressiva']
    };

    for (const [specialty, keywords] of Object.entries(serviceKeywords)) {
      const matchCount = services.filter(service =>
        keywords.some(keyword => service.toLowerCase().includes(keyword))
      ).length;

      if (matchCount > 0) {
        return specialty;
      }
    }

    return 'Cabeleireiro Geral';
  }

  getAvailableServices() {
    // Get services from DataService
    return this.dataService.getHairstyles();
  }

  getMinDate(): string {
    // Return today's date as minimum date
    return new Date().toISOString().split('T')[0];
  }

  closeDetailsModal() {
    this.showDetailsModal = false;
    this.selectedAppointment = null;
  }

  // Action methods
  cancelAppointment(appointment: any) {
    if (confirm('Tem certeza que deseja cancelar este agendamento?')) {
      console.log('🗑️ Cliente: Cancelando agendamento:', appointment);

      // CORREÇÃO: Atualizar DIRETAMENTE no array LOCAL para sincronização
      const appointmentIndex = this.appointments.findIndex(app => app.id === appointment.id);
      if (appointmentIndex !== -1) {
        this.appointments[appointmentIndex] = {
          ...this.appointments[appointmentIndex],
          status: 'cancelled'
        };

        // 💾 SALVAR NO LOCALSTORAGE para sincronização com cabeleireiro
        this.saveAppointmentsToLocalStorage();

        // Reaplicar filtros
        this.filterAppointments();

        alert('Agendamento cancelado com sucesso!');
        console.log('✅ Cliente: Agendamento cancelado e sincronizado');
      } else {
        console.error('❌ Cliente: Agendamento não encontrado para cancelamento');
        alert('Erro: Agendamento não encontrado.');
      }
    }
  }

  rescheduleAppointment(appointment: any) {
    // For now, just show an alert. In a real app, this would open a rescheduling modal
    alert('Funcionalidade de reagendamento será implementada em breve!');
  }

  rateAppointment(appointment: any) {
    // Navigate to ratings page or open rating modal
    // For now, navigate to ratings page
    alert('Funcionalidade de avaliação será implementada em breve! Navegue para a página de Avaliações.');
  }

  // 💾 Método para salvar agendamentos no localStorage (sincronização com cabeleireiro)
  private saveAppointmentsToLocalStorage() {
    try {
      localStorage.setItem('hairdresser-appointments', JSON.stringify(this.appointments));
      console.log('💾 Cliente: Agendamentos salvos no localStorage para sincronização');
    } catch (error) {
      console.error('❌ Cliente: Erro ao salvar no localStorage:', error);
    }
  }

  // 📂 Método para carregar agendamentos do localStorage (sincronização com cabeleireiro)
  private loadAppointmentsFromLocalStorage() {
    try {
      const saved = localStorage.getItem('hairdresser-appointments');
      if (saved) {
        const parsedAppointments = JSON.parse(saved);
        console.log('📂 Cliente: Agendamentos carregados do localStorage:', parsedAppointments.length, 'itens');
        return parsedAppointments;
      }
    } catch (error) {
      console.error('❌ Cliente: Erro ao carregar do localStorage:', error);
    }
    return null;
  }

  // 🔄 Método para sincronizar com mudanças do cabeleireiro
  syncWithHairdresser() {
    console.log('🔄 Cliente: Sincronizando com mudanças do cabeleireiro...');
    this.loadAppointments();
    alert('Sincronização concluída! As mudanças do cabeleireiro foram aplicadas.');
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

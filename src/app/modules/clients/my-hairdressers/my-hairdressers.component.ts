import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { DataService } from '../../../shared/data.service';
import { HairdresserProfileComponent } from './hairdresser-profile.component';
import { AppointmentBookingComponent } from './appointment-booking.component';

interface Hairdresser {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  totalReviews: number;
  experience: number;
  location: string;
  photoUrl: string;
  isOnline: boolean;
  services: string[];
  availability: string[];
  lastAppointment?: Date;
  totalAppointments: number;
  isFavorite: boolean;
  priceRange: string;
  languages: string[];
}

@Component({
  selector: 'app-my-hairdressers',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, HairdresserProfileComponent, AppointmentBookingComponent],
  template: `
    <div class="my-hairdressers-container">
      <!-- Header -->
      <header class="page-header">
        <div class="header-content">
          <div class="header-left">
            <h1>
              <i class="fas fa-users"></i>
              Meus Cabeleireiros
            </h1>
            <p>Gerencie seus profissionais de confiança</p>
          </div>
          <div class="header-actions">
            <button class="btn-primary" (click)="openSearchModal()">
              <i class="fas fa-search"></i>
              Encontrar Novos
            </button>
          </div>
        </div>
      </header>

      <!-- Filters and Search -->
      <div class="filters-section">
        <div class="search-bar">
          <i class="fas fa-search"></i>
          <input
            type="text"
            [(ngModel)]="searchTerm"
            placeholder="Buscar cabeleireiros..."
            (input)="onSearchChange()"
          />
        </div>

        <div class="filter-buttons">
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'all'"
            (click)="setFilter('all')"
          >
            Todos ({{ getFilteredHairdressers().length }})
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'favorites'"
            (click)="setFilter('favorites')"
          >
            Favoritos ({{ getFavoriteCount() }})
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'online'"
            (click)="setFilter('online')"
          >
            Online ({{ getOnlineCount() }})
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'recent'"
            (click)="setFilter('recent')"
          >
            Recentes
          </button>
        </div>

        <div class="sort-options">
          <select [(ngModel)]="sortBy" (change)="onSortChange()">
            <option value="name">Nome</option>
            <option value="rating">Avaliação</option>
            <option value="recent">Mais Recente</option>
            <option value="appointments">Mais Agendamentos</option>
          </select>
        </div>
      </div>

      <!-- Hairdressers Grid -->
      <div class="hairdressers-grid" *ngIf="getFilteredHairdressers().length > 0; else noHairdressers">
        <div
          class="hairdresser-card"
          *ngFor="let hairdresser of getFilteredHairdressers()"
          [class.favorite]="hairdresser.isFavorite"
        >
          <!-- Card Header -->
          <div class="card-header">
            <div class="hairdresser-avatar">
              <img [src]="hairdresser.photoUrl" [alt]="hairdresser.name" />
              <div class="online-indicator" [class.online]="hairdresser.isOnline"></div>
            </div>

            <div class="hairdresser-info">
              <h3>{{ hairdresser.name }}</h3>
              <p class="specialty">{{ hairdresser.specialty }}</p>
              <div class="rating">
                <div class="stars">
                  <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= hairdresser.rating"></i>
                </div>
                <span class="rating-text">{{ hairdresser.rating }}/5 ({{ hairdresser.totalReviews }} avaliações)</span>
              </div>
            </div>

            <button
              class="favorite-btn"
              [class.active]="hairdresser.isFavorite"
              (click)="toggleFavorite(hairdresser)"
              title="Marcar como favorito"
            >
              <i class="fas fa-heart" [class.filled]="hairdresser.isFavorite"></i>
            </button>
          </div>

          <!-- Card Body -->
          <div class="card-body">
            <div class="stats-grid">
              <div class="stat-item">
                <span class="stat-value">{{ hairdresser.experience }}</span>
                <span class="stat-label">Anos de Exp.</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ hairdresser.totalAppointments }}</span>
                <span class="stat-label">Agendamentos</span>
              </div>
              <div class="stat-item">
                <span class="stat-value">{{ hairdresser.priceRange }}</span>
                <span class="stat-label">Faixa de Preço</span>
              </div>
            </div>

            <div class="services-list">
              <span class="service-tag" *ngFor="let service of hairdresser.services.slice(0, 3)">
                {{ service }}
              </span>
              <span class="more-services" *ngIf="hairdresser.services.length > 3">
                +{{ hairdresser.services.length - 3 }} mais
              </span>
            </div>

            <div class="location-info">
              <i class="fas fa-map-marker-alt"></i>
              <span>{{ hairdresser.location }}</span>
            </div>
          </div>

          <!-- Card Footer -->
          <div class="card-footer">
            <div class="last-appointment" *ngIf="hairdresser.lastAppointment">
              <i class="fas fa-calendar-check"></i>
              <span>Último agendamento: {{ formatDate(hairdresser.lastAppointment) }}</span>
            </div>

            <div class="action-buttons">
              <button class="btn-secondary" (click)="viewProfile(hairdresser)">
                <i class="fas fa-user"></i>
                Ver Perfil
              </button>
              <button class="btn-primary" (click)="scheduleAppointment(hairdresser)">
                <i class="fas fa-calendar-plus"></i>
                Agendar
              </button>
              <button class="btn-outline" (click)="sendMessage(hairdresser)">
                <i class="fas fa-envelope"></i>
                Mensagem
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <ng-template #noHairdressers>
        <div class="empty-state">
          <div class="empty-icon">
            <i class="fas fa-users"></i>
          </div>
          <h3>Nenhum cabeleireiro encontrado</h3>
          <p>Adicione seus primeiros cabeleireiros favoritos ou encontre novos profissionais.</p>
          <button class="btn-primary" (click)="openSearchModal()">
            <i class="fas fa-search"></i>
            Encontrar Cabeleireiros
          </button>
        </div>
      </ng-template>

      <!-- Search Modal -->
      <div class="modal-overlay" *ngIf="showSearchModal" (click)="closeSearchModal()">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Encontrar Novos Cabeleireiros</h3>
            <button class="close-btn" (click)="closeSearchModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-body">
            <div class="search-filters">
              <div class="filter-group">
                <label>Especialidade</label>
                <select [(ngModel)]="searchFilters.specialty">
                  <option value="">Todas</option>
                  <option value="cortes">Cortes</option>
                  <option value="coloracao">Coloração</option>
                  <option value="penteados">Penteados</option>
                  <option value="tratamentos">Tratamentos</option>
                </select>
              </div>

              <div class="filter-group">
                <label>Localização</label>
                <input type="text" [(ngModel)]="searchFilters.location" placeholder="Digite a localização" />
              </div>

              <div class="filter-group">
                <label>Avaliação Mínima</label>
                <select [(ngModel)]="searchFilters.minRating">
                  <option value="0">Qualquer</option>
                  <option value="3">3+ estrelas</option>
                  <option value="4">4+ estrelas</option>
                  <option value="4.5">4.5+ estrelas</option>
                </select>
              </div>
            </div>

            <div class="search-results">
              <div class="search-result-item" *ngFor="let hd of searchResults">
                <div class="result-avatar">
                  <img [src]="hd.photoUrl" [alt]="hd.name" />
                </div>
                <div class="result-info">
                  <h4>{{ hd.name }}</h4>
                  <p>{{ hd.specialty }}</p>
                  <div class="result-rating">
                    <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= hd.rating"></i>
                    <span>{{ hd.rating }}/5</span>
                  </div>
                </div>
                <button class="add-btn" (click)="addHairdresser(hd)">
                  <i class="fas fa-plus"></i>
                  Adicionar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Hairdresser Profile Modal -->
      <app-hairdresser-profile
        [showProfile]="showProfile"
        [selectedHairdresser]="selectedHairdresser"
        (closeProfileEvent)="closeProfile()"
        (scheduleAppointmentEvent)="openBookingFromProfile($event)"
        (sendMessageEvent)="sendMessage($event)"
      ></app-hairdresser-profile>

      <!-- Appointment Booking Modal -->
      <app-appointment-booking
        [showBooking]="showBooking"
        [selectedHairdresser]="selectedHairdresser"
        (closeBookingEvent)="closeBooking()"
        (confirmBookingEvent)="confirmBooking($event)"
      ></app-appointment-booking>
    </div>
  `,
  styleUrls: ['./my-hairdressers.component.scss']
})
export class MyHairdressersComponent implements OnInit {
  hairdressers: Hairdresser[] = [];
  searchTerm = '';
  activeFilter = 'all';
  sortBy = 'name';
  showSearchModal = false;

  // Modal states
  showProfile = false;
  showBooking = false;
  selectedHairdresser: Hairdresser | null = null;

  searchFilters = {
    specialty: '',
    location: '',
    minRating: '0'
  };

  searchResults: Hairdresser[] = [];

  constructor(private dataService: DataService, private router: Router) {}

  ngOnInit() {
    this.loadHairdressers();
    this.loadSearchResults();
  }

  private loadHairdressers() {
    // Carregar cabeleireiros baseados nos agendamentos realizados
    const appointments = this.dataService.getAppointments();
    const clientAppointments = appointments.filter(app => app.clientName === 'Cliente User');

    // Mapear cabeleireiros únicos dos agendamentos
    const hairdresserMap = new Map<string, Hairdresser>();

    clientAppointments.forEach(appointment => {
      const hairdresserId = appointment.hairdresserId || `hd-${appointment.hairdresserName}`;
      const hairdresserName = appointment.hairdresserName || 'Cabeleireiro';

      if (!hairdresserMap.has(hairdresserId)) {
        // Calcular estatísticas do cabeleireiro
        const hairdresserAppointments = clientAppointments.filter(app =>
          (app.hairdresserId === hairdresserId) || (app.hairdresserName === hairdresserName)
        );

        const completedAppointments = hairdresserAppointments.filter(app => app.status === 'completed');
        const totalSpent = completedAppointments.reduce((sum, app) => sum + (app.price || 0), 0);
        const avgRating = this.getAverageRatingForHairdresser(hairdresserId);

        // Último agendamento
        const lastAppointment = hairdresserAppointments
          .filter(app => app.status === 'completed')
          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];

        // Serviços oferecidos (baseados nos agendamentos)
        const services = [...new Set(hairdresserAppointments.map(app => app.service))];

        // Especialidade baseada nos serviços mais comuns
        const specialty = this.getSpecialtyFromServices(services);

        // Preço médio
        const avgPrice = completedAppointments.length > 0
          ? Math.round(totalSpent / completedAppointments.length)
          : 200;

        hairdresserMap.set(hairdresserId, {
          id: hairdresserId,
          name: hairdresserName,
          specialty: specialty,
          rating: avgRating,
          totalReviews: completedAppointments.length,
          experience: Math.floor(Math.random() * 10) + 5, // Simulado
          location: 'Praia, Cabo Verde', // Localização padrão
          photoUrl: 'assets/default-user-photo.png',
          isOnline: Math.random() > 0.3, // 70% chance de estar online
          services: services,
          availability: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'], // Padrão
          lastAppointment: lastAppointment ? new Date(lastAppointment.date) : undefined,
          totalAppointments: hairdresserAppointments.length,
          isFavorite: this.isHairdresserFavorite(hairdresserId),
          priceRange: `CVE ${Math.max(100, avgPrice - 50)}-${avgPrice + 50}`,
          languages: ['Português']
        });
      }
    });

    // Se não há agendamentos, mostrar cabeleireiros padrão
    if (hairdresserMap.size === 0) {
      this.hairdressers = [
        {
          id: 'hd-1',
          name: 'Carlos Barber',
          specialty: 'Cortes Masculinos',
          rating: 4.8,
          totalReviews: 45,
          experience: 8,
          location: 'Centro, Praia',
          photoUrl: 'assets/default-user-photo.png',
          isOnline: true,
          services: ['Corte Masculino', 'Barba', 'Bigode'],
          availability: ['Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta'],
          totalAppointments: 0,
          isFavorite: false,
          priceRange: 'CVE 200-300',
          languages: ['Português', 'Inglês']
        },
        {
          id: 'hd-2',
          name: 'Luisa Stylist',
          specialty: 'Coloração e Tratamentos',
          rating: 4.9,
          totalReviews: 78,
          experience: 12,
          location: 'Plateau, Praia',
          photoUrl: 'assets/default-user-photo.png',
          isOnline: false,
          services: ['Coloração', 'Tratamento Capilar', 'Escova'],
          availability: ['Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'],
          totalAppointments: 0,
          isFavorite: false,
          priceRange: 'CVE 400-600',
          languages: ['Português', 'Francês']
        }
      ];
    } else {
      this.hairdressers = Array.from(hairdresserMap.values());
    }
  }

  private loadSearchResults() {
    // Simular resultados de busca
    this.searchResults = [
      {
        id: '4',
        name: 'Maria Fernandes',
        specialty: 'Cortes Femininos',
        rating: 4.6,
        totalReviews: 124,
        experience: 10,
        location: 'Centro, Praia',
        photoUrl: 'assets/default-user-photo.png',
        isOnline: true,
        services: ['Corte Feminino', 'Escova', 'Coloração'],
        availability: ['Segunda', 'Terça', 'Quarta', 'Sexta'],
        totalAppointments: 0,
        isFavorite: false,
        priceRange: 'R$ 40-80',
        languages: ['Português']
      }
    ];
  }

  getFilteredHairdressers(): Hairdresser[] {
    let filtered = [...this.hairdressers];

    // Aplicar filtro de busca
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(hd =>
        hd.name.toLowerCase().includes(term) ||
        hd.specialty.toLowerCase().includes(term) ||
        hd.services.some(service => service.toLowerCase().includes(term))
      );
    }

    // Aplicar filtros ativos
    switch (this.activeFilter) {
      case 'favorites':
        filtered = filtered.filter(hd => hd.isFavorite);
        break;
      case 'online':
        filtered = filtered.filter(hd => hd.isOnline);
        break;
      case 'recent':
        filtered = filtered.filter(hd => hd.lastAppointment &&
          (new Date().getTime() - hd.lastAppointment.getTime()) < (30 * 24 * 60 * 60 * 1000)); // 30 dias
        break;
    }

    // Aplicar ordenação
    filtered.sort((a, b) => {
      switch (this.sortBy) {
        case 'rating':
          return b.rating - a.rating;
        case 'recent':
          const aDate = a.lastAppointment?.getTime() || 0;
          const bDate = b.lastAppointment?.getTime() || 0;
          return bDate - aDate;
        case 'appointments':
          return b.totalAppointments - a.totalAppointments;
        default: // name
          return a.name.localeCompare(b.name);
      }
    });

    return filtered;
  }

  getFavoriteCount(): number {
    return this.hairdressers.filter(hd => hd.isFavorite).length;
  }

  getOnlineCount(): number {
    return this.hairdressers.filter(hd => hd.isOnline).length;
  }

  setFilter(filter: string) {
    this.activeFilter = filter;
  }

  onSearchChange() {
    // Trigger re-render
  }

  onSortChange() {
    // Trigger re-render
  }

  toggleFavorite(hairdresser: Hairdresser) {
    hairdresser.isFavorite = !hairdresser.isFavorite;
    // Em produção, salvaria no backend
    console.log(`${hairdresser.isFavorite ? 'Adicionado aos' : 'Removido dos'} favoritos:`, hairdresser.name);
  }


  openSearchModal() {
    this.showSearchModal = true;
  }

  closeSearchModal() {
    this.showSearchModal = false;
  }

  addHairdresser(hairdresser: Hairdresser) {
    if (!this.hairdressers.find(hd => hd.id === hairdresser.id)) {
      this.hairdressers.push({ ...hairdresser, isFavorite: true });
      this.closeSearchModal();
      console.log('Cabeleireiro adicionado:', hairdresser.name);
    }
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('pt-BR');
  }

  // Métodos auxiliares para sincronização com agendamentos
  private getAverageRatingForHairdresser(hairdresserId: string): number {
    // Em produção, isso viria de um sistema de avaliações
    // Por enquanto, simulamos uma avaliação baseada no número de agendamentos
    const appointments = this.dataService.getAppointments();
    const hairdresserAppointments = appointments.filter(app =>
      (app.hairdresserId === hairdresserId) && app.status === 'completed'
    );

    // Avaliação base entre 4.0 e 5.0 baseada no número de agendamentos
    const baseRating = 4.0;
    const bonus = Math.min(hairdresserAppointments.length * 0.1, 1.0);
    return Math.round((baseRating + bonus) * 10) / 10;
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

  private isHairdresserFavorite(hairdresserId: string): boolean {
    // Verificar se o cabeleireiro tem agendamentos recentes ou múltiplos agendamentos
    const appointments = this.dataService.getAppointments();
    const hairdresserAppointments = appointments.filter(app =>
      (app.hairdresserId === hairdresserId || app.hairdresserName === hairdresserId) &&
      app.clientName === 'Cliente User'
    );

    // Considerar favorito se tem 2+ agendamentos ou agendamento recente
    const hasMultipleAppointments = hairdresserAppointments.length >= 2;
    const hasRecentAppointment = hairdresserAppointments.some(app => {
      const appointmentDate = new Date(app.date);
      const daysSince = (new Date().getTime() - appointmentDate.getTime()) / (1000 * 60 * 60 * 24);
      return daysSince <= 30; // Último mês
    });

    return hasMultipleAppointments || hasRecentAppointment;
  }

  // Modal controls
  viewProfile(hairdresser: Hairdresser) {
    this.selectedHairdresser = hairdresser;
    this.showProfile = true;
  }

  closeProfile() {
    this.showProfile = false;
    this.selectedHairdresser = null;
  }

  scheduleAppointment(hairdresser: Hairdresser) {
    this.selectedHairdresser = hairdresser;
    this.showBooking = true;
  }

  openBookingFromProfile(hairdresser: Hairdresser) {
    this.showProfile = false;
    this.selectedHairdresser = hairdresser;
    this.showBooking = true;
  }

  closeBooking() {
    this.showBooking = false;
    this.selectedHairdresser = null;
  }

  confirmBooking(bookingDetails: any) {
    // Adicionar agendamento aos dados do serviço
    const newAppointment = {
      clientName: 'Cliente User', // Em produção, viria do usuário logado
      service: bookingDetails.service,
      date: bookingDetails.date,
      time: bookingDetails.time,
      price: bookingDetails.price,
      status: 'confirmed',
      hairdresserId: bookingDetails.hairdresserId,
      notes: bookingDetails.notes
    };

    // Adicionar ao DataService
    this.dataService.addAppointment(newAppointment);

    // Fechar modal
    this.showBooking = false;
    this.selectedHairdresser = null;

    // Mostrar confirmação
    alert(`Agendamento confirmado com ${bookingDetails.hairdresserName}!\n\nServiço: ${bookingDetails.service}\nData: ${this.formatDate(new Date(bookingDetails.date))}\nHorário: ${bookingDetails.time}\n\nVocê será redirecionado para Meus Agendamentos.`);

    // Em produção, redirecionar para meus-agendamentos
    console.log('Redirecionando para Meus Agendamentos...');
  }

  sendMessage(hairdresser: Hairdresser) {
    // Criar ou abrir conversa com o cabeleireiro
    const conversation = this.dataService.getOrCreateConversationWith({
      id: hairdresser.id,
      name: hairdresser.name,
      role: 'hairdresser'
    });

    // Definir como conversa ativa no chat
    this.dataService.setChatTarget({
      id: conversation.id.toString(),
      name: hairdresser.name,
      role: 'hairdresser'
    });

    // Navegar para a página de chat
    this.router.navigate(['/clients/chat']);

    console.log('Navegando para chat com:', hairdresser.name);
  }
}
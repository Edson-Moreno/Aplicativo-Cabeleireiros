
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { DataService } from '../../../shared/data.service';

type RatingMap = Record<string, number>; // hairdresserId -> stars 1..5
type FavoriteSet = Set<string>;

@Component({
  selector: 'app-clients-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  template: `
    <section class="clients-dashboard">
      <h2>Dashboard do Cliente</h2>

      <!-- Sistema de Abas -->
      <div class="requests-tabs">
        <button
          class="tab-button"
          [class.active]="activeTab === 'overview'"
          (click)="setActiveTab('overview')">
          <i class="fas fa-tachometer-alt"></i>
          <span>Visão Geral</span>
        </button>

        <button
          class="tab-button"
          [class.active]="activeTab === 'hairdressers'"
          (click)="setActiveTab('hairdressers')">
          <i class="fas fa-user-tie"></i>
          <span>Cabeleireiros</span>
          <span class="tab-count">{{ getFilteredHairdressers().length }}</span>
        </button>

        <button
          class="tab-button"
          [class.active]="activeTab === 'services'"
          (click)="setActiveTab('services')">
          <i class="fas fa-cut"></i>
          <span>Serviços</span>
          <span class="tab-count">{{ visibleServices.length }}</span>
        </button>

        <button
          class="tab-button"
          [class.active]="activeTab === 'appointments'"
          (click)="setActiveTab('appointments')">
          <i class="fas fa-calendar-check"></i>
          <span>Agendamentos</span>
          <span class="tab-count">{{ getMyAppointments().length }}</span>
        </button>
      </div>

      <!-- Header da Aba Ativa -->
      <div class="tab-header">
        <h3 class="tab-title">
          <i class="fas" [class]="getTabIcon(activeTab)"></i>
          {{ getTabTitle(activeTab) }}
        </h3>
        <p class="tab-description">{{ getTabDescription(activeTab) }}</p>
      </div>

      <!-- Estatísticas Rápidas -->
      <fieldset id="overview" class="stats-section">
        <legend>
          <i class="fas fa-chart-line"></i>
          Estatísticas Rápidas
        </legend>
        <p class="description">Acompanhe suas atividades e preferências.</p>

        <div class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getMyAppointments().length }}</h3>
              <p>Agendamentos</p>
              <span class="stat-trend">Ativos</span>
            </div>
          </div>

          <div class="stat-card success">
            <div class="stat-icon">
              <i class="fas fa-heart"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getFavorites().length }}</h3>
              <p>Favoritos</p>
              <span class="stat-trend">Cabeleireiros</span>
            </div>
          </div>

          <div class="stat-card info">
            <div class="stat-icon">
              <i class="fas fa-comments"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getUnreadMessagesCount() }}</h3>
              <p>Mensagens</p>
              <span class="stat-trend">Não lidas</span>
            </div>
          </div>

          <div class="stat-card revenue">
            <div class="stat-icon">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="stat-content">
              <h3>CVE {{ getTotalSpent() }}</h3>
              <p>Total Gasto</p>
              <span class="stat-trend">Este mês</span>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Conteúdo das Abas -->
      <div class="tab-content">
        <!-- Aba de Visão Geral -->
        <div *ngIf="activeTab === 'overview'" class="tab-pane">
          <div class="welcome-section">
            <div class="welcome-card">
              <div class="welcome-content">
                <h3>Olá, <strong>{{ currentClientName }}</strong>!</h3>
                <p>Gerencie os seus agendamentos, converse com cabeleireiros, explore serviços e muito mais.</p>
                <div class="quick-actions">
                  <button class="btn-action btn-primary" (click)="openBooking()">
                    <i class="fas fa-calendar-plus"></i>
                    Agendar Agora
                  </button>
                  <button class="btn-action btn-accent" (click)="openSpecialRequest()">
                    <i class="fas fa-star"></i>
                    Solicitação Especial
                  </button>
                </div>
              </div>
              <div class="welcome-image">
                <i class="fas fa-user-circle"></i>
              </div>
            </div>
          </div>

          <!-- Estatísticas do Perfil -->
          <div class="welcome-section">
            <div class="welcome-card">
              <div class="welcome-content">
                <h3><i class="fas fa-chart-bar"></i> Suas Estatísticas</h3>
                <p>Acompanhe seu desempenho e atividades no salão.</p>
                <div class="stats-overview">
                  <div class="stat-item">
                    <div class="stat-number">{{ getMyAppointments().length }}</div>
                    <div class="stat-label">Agendamentos</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-number">{{ getFavorites().length }}</div>
                    <div class="stat-label">Favoritos</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-number">4.8</div>
                    <div class="stat-label">Avaliação</div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Atividade Recente -->
          <div id="history" class="welcome-section">
            <div class="welcome-card">
              <div class="welcome-content">
                <h3><i class="fas fa-history"></i> Atividade Recente</h3>
                <p>Suas últimas ações no sistema.</p>
                <div class="activity-timeline">
                  <div class="activity-item" *ngFor="let appointment of getMyAppointments() | slice:0:4">
                    <div class="activity-dot"></div>
                    <div class="activity-content">
                      <div class="activity-title">{{ appointment.service }}</div>
                      <div class="activity-meta">
                        <span class="activity-date">{{ formatDate(appointment.date) }}</span>
                        <span class="activity-time">{{ appointment.time }}</span>
                        <span class="activity-status" [class]="appointment.status">{{ statusText(appointment.status) }}</span>
                      </div>
                    </div>
                  </div>
                  <div *ngIf="getMyAppointments().length === 0" class="no-activity">
                    <i class="fas fa-calendar-times"></i>
                    <p>Nenhuma atividade recente</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="overview-grid">
            <div class="overview-card">
              <h4><i class="fas fa-clock"></i> Próximo Agendamento</h4>
              <div *ngIf="getNextAppointment(); else noAppointment" class="next-appointment">
                <div class="appointment-info">
                  <strong>{{ getNextAppointment()?.service }}</strong>
                  <p>{{ formatDate(getNextAppointment()?.date) }} às {{ getNextAppointment()?.time }}</p>
                </div>
                <div class="appointment-status" [class]="getNextAppointment()?.status">
                  {{ statusText(getNextAppointment()?.status) }}
                </div>
              </div>
              <ng-template #noAppointment>
                <div class="no-appointment">
                  <i class="fas fa-calendar-times"></i>
                  <p>Nenhum agendamento futuro</p>
                </div>
              </ng-template>
            </div>

            <div class="overview-card">
              <h4><i class="fas fa-heart"></i> Cabeleireiros Favoritos</h4>
              <div class="favorites-preview">
                <div class="fav-item" *ngFor="let hd of getFavoriteHairdressers() | slice:0:3" (click)="selectHairdresser(hd)">
                  <div class="avatar sm">{{ initials(hd.name) }}</div>
                  <div class="info">
                    <strong>{{ hd.name }}</strong>
                    <small>{{ getPresence(hd.id) }}</small>
                  </div>
                </div>
                <div *ngIf="getFavoriteHairdressers().length === 0" class="no-favorites">
                  <i class="fas fa-heart-broken"></i>
                  <p>Adicione favoritos</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Aba de Cabeleireiros -->
        <div id="hairdressers" *ngIf="activeTab === 'hairdressers'" class="tab-pane">
          <fieldset class="requests-section">
            <legend>
              <i class="fas fa-user-tie"></i>
              Cabeleireiros Disponíveis
            </legend>
            <p class="description">Explore e conecte-se com nossos profissionais.</p>

            <div class="filters-section">
              <div class="search-block">
                <input [(ngModel)]="searchTerm" (input)="onSearchChange()" type="text" placeholder="Pesquisar cabeleireiros..." />
                <i class="fas fa-search"></i>
              </div>
              <select [(ngModel)]="hairdresserFilter" (change)="applyFilters()" class="filter-select">
                <option value="all">Todos</option>
                <option value="online">Online</option>
                <option value="offline">Offline</option>
                <option value="away">Ausente</option>
              </select>
            </div>

            <div *ngIf="getFilteredHairdressers().length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-user-slash"></i>
                <h4>Nenhum cabeleireiro encontrado</h4>
                <p>Não há cabeleireiros que correspondam aos seus filtros.</p>
              </div>
            </div>

            <div *ngIf="getFilteredHairdressers().length > 0" class="hairdressers-grid">
              <div class="hairdresser-card" *ngFor="let hd of getFilteredHairdressers()" [class.active]="selectedHairdresser?.id === hd.id" (click)="selectHairdresser(hd)">
                <div class="hairdresser-header">
                  <div class="avatar">{{ initials(hd.name) }}</div>
                  <div class="hairdresser-info">
                    <h4>{{ hd.name }}</h4>
                    <span class="presence" [class]="getPresence(hd.id)">{{ getPresence(hd.id) }}</span>
                  </div>
                  <button class="favorite-btn" (click)="toggleFavorite(hd.id); $event.stopPropagation()" [class.fav]="isFavorite(hd.id)">
                    <i class="fas" [class.fa-heart]="isFavorite(hd.id)" [class.fa-heart-o]="!isFavorite(hd.id)"></i>
                  </button>
                </div>

                <div class="hairdresser-rating">
                  <div class="stars">
                    <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="getRating(hd.id) >= s" (click)="rate(hd.id, s); $event.stopPropagation()"></i>
                  </div>
                  <span class="rating-text">{{ getRating(hd.id) }}/5</span>
                </div>

                <div class="hairdresser-actions">
                  <button class="btn-action btn-primary" (click)="openBooking(); $event.stopPropagation()">
                    <i class="fas fa-calendar-plus"></i>
                    Agendar
                  </button>
                  <button class="btn-action btn-secondary" (click)="openSpecialRequest(); $event.stopPropagation()">
                    <i class="fas fa-star"></i>
                    Especial
                  </button>
                </div>
              </div>
            </div>
          </fieldset>
        </div>

        <!-- Aba de Serviços -->
        <div id="services" *ngIf="activeTab === 'services'" class="tab-pane">
          <fieldset class="requests-section">
            <legend>
              <i class="fas fa-cut"></i>
              Serviços Disponíveis
            </legend>
            <p class="description">Descubra nossos serviços profissionais.</p>

            <div class="filters-section">
              <select [(ngModel)]="serviceSort" (change)="applyServiceSort()" class="filter-select">
                <option value="popular">Mais Populares</option>
                <option value="price-asc">Preço (asc)</option>
                <option value="price-desc">Preço (desc)</option>
                <option value="duration-asc">Duração (asc)</option>
                <option value="duration-desc">Duração (desc)</option>
              </select>
            </div>

            <div *ngIf="visibleServices.length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-scissors"></i>
                <h4>Nenhum serviço encontrado</h4>
                <p>Não há serviços que correspondam aos seus filtros.</p>
              </div>
            </div>

            <div *ngIf="visibleServices.length > 0" class="services-grid">
              <div class="service-card" *ngFor="let s of visibleServices">
                <div class="service-header">
                  <div class="service-icon">{{ s.name.charAt(0) }}</div>
                  <div class="service-info">
                    <h4>{{ s.name }}</h4>
                    <div class="service-meta">
                      <span class="price">CVE {{ s.price }}</span>
                      <span class="duration">{{ s.duration }}min</span>
                    </div>
                  </div>
                </div>

                <p class="service-description">{{ s.description || 'Serviço profissional de qualidade' }}</p>

                <div class="service-actions">
                  <button class="btn-action btn-primary" (click)="openBooking(s.name)">
                    <i class="fas fa-calendar-plus"></i>
                    Agendar
                  </button>
                  <button class="btn-action btn-accent" (click)="openSpecialRequest(s.name)">
                    <i class="fas fa-star"></i>
                    Solicitação Especial
                  </button>
                </div>
              </div>
            </div>
          </fieldset>
        </div>

        <!-- Aba de Agendamentos -->
        <div id="appointments" *ngIf="activeTab === 'appointments'" class="tab-pane">
          <fieldset class="requests-section">
            <legend>
              <i class="fas fa-calendar-check"></i>
              Meus Agendamentos
            </legend>
            <p class="description">Gerencie seus agendamentos e histórico.</p>

            <div *ngIf="getMyAppointments().length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-calendar-times"></i>
                <h4>Nenhum agendamento</h4>
                <p>Você ainda não possui agendamentos.</p>
              </div>
            </div>

            <div *ngIf="getMyAppointments().length > 0" class="appointments-list">
              <div class="appointment-card" *ngFor="let a of getMyAppointments()">
                <div class="appointment-header">
                  <div class="appointment-date">
                    <i class="fas fa-calendar"></i>
                    <span>{{ formatDate(a.date) }}</span>
                  </div>
                  <div class="appointment-time">
                    <i class="fas fa-clock"></i>
                    <span>{{ a.time }}</span>
                  </div>
                  <div class="appointment-status" [class]="a.status">
                    {{ statusText(a.status) }}
                  </div>
                </div>

                <div class="appointment-content">
                  <h4>{{ a.service }}</h4>
                  <div class="appointment-meta">
                    <span class="price">CVE {{ a.price || 0 }}</span>
                    <span class="hairdresser">Cabeleireiro: {{ getHairdresserName(a.hairdresserId) }}</span>
                  </div>
                  <p *ngIf="a.notes" class="appointment-notes">{{ a.notes }}</p>
                </div>
              </div>
            </div>
          </fieldset>
        </div>
      </div>

      <!-- Modal de Agendamento -->
      <div *ngIf="showBooking" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-calendar-plus"></i>
              Novo Agendamento
            </h3>
            <button type="button" (click)="closeBooking()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-content">
            <div class="form-grid">
              <label>Cabeleireiro
                <select [(ngModel)]="booking.hairdresserId">
                  <option [ngValue]="''">Selecione...</option>
                  <option *ngFor="let h of hairdressers" [ngValue]="h.id">{{ h.name }}</option>
                </select>
              </label>

              <label>Serviço
                <select [(ngModel)]="booking.service">
                  <option [ngValue]="''">Selecione...</option>
                  <option *ngFor="let s of services" [ngValue]="s.name">{{ s.name }} - CVE {{ s.price }}</option>
                </select>
              </label>

              <label>Data
                <input [(ngModel)]="booking.date" type="date" [min]="minDate" />
              </label>

              <label>Hora
                <input [(ngModel)]="booking.time" type="time" />
              </label>

              <label>Observações
                <textarea [(ngModel)]="booking.notes" rows="3" placeholder="Observações (opcional)"></textarea>
              </label>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" (click)="confirmBooking()" class="btn-primary" [disabled]="!canConfirmBooking()">
              <i class="fas fa-check"></i>
              Confirmar Agendamento
            </button>
            <button type="button" (click)="closeBooking()" class="btn-secondary">
              <i class="fas fa-times"></i>
              Cancelar
            </button>
          </div>
        </div>
      </div>

      <!-- Modal de Solicitação Especial -->
      <div *ngIf="showSpecial" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-star"></i>
              Solicitação Especial
            </h3>
            <button type="button" (click)="closeSpecialRequest()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-content">
            <div class="form-grid">
              <label>Cabeleireiro
                <select [(ngModel)]="special.hairdresserId">
                  <option [ngValue]="''">Selecione...</option>
                  <option *ngFor="let h of hairdressers" [ngValue]="h.id">{{ h.name }}</option>
                </select>
              </label>

              <label>Serviço (opcional)
                <select [(ngModel)]="special.service">
                  <option [ngValue]="''">Selecione...</option>
                  <option *ngFor="let s of services" [ngValue]="s.name">{{ s.name }}</option>
                </select>
              </label>

              <label>Data pretendida
                <input [(ngModel)]="special.date" type="date" [min]="minDate" />
              </label>

              <label>Hora pretendida
                <input [(ngModel)]="special.time" type="time" />
              </label>

              <label>Mensagem
                <textarea [(ngModel)]="special.message" rows="3" placeholder="Descreva sua necessidade específica"></textarea>
              </label>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" (click)="submitSpecialRequest()" class="btn-primary" [disabled]="!canSubmitSpecial()">
              <i class="fas fa-paper-plane"></i>
              Enviar Solicitação
            </button>
            <button type="button" (click)="closeSpecialRequest()" class="btn-secondary">
              <i class="fas fa-times"></i>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrls: ['./clients-dashboard.component.scss']
})
export class ClientsDashboardComponent implements OnInit {
  currentClientName = 'Cliente User';
  activeTab: string = 'overview';

  searchTerm = '';
  hairdresserFilter: 'all' | 'online' | 'offline' | 'away' = 'all';
  serviceSort: 'popular' | 'price-asc' | 'price-desc' | 'duration-asc' | 'duration-desc' = 'popular';

  hairdressers: Array<{ id:string; name:string; role:string }> = [];
  availability: Array<{ day:string; startTime:string; endTime:string }> = [];
  services: any[] = [];
  visibleServices: any[] = [];

  selectedHairdresser: { id:string; name:string; role:string } | null = null;

  // Favorites & Ratings
  private favorites: FavoriteSet = new Set();
  private ratings: RatingMap = {};

  // Booking modal
  showBooking = false;
  booking = { hairdresserId: '', service: '', date: '', time: '', notes: '' };
  minDate = '';

  // Special request modal
  showSpecial = false;
  special = { hairdresserId: '', service: '', date: '', time: '', message: '' };

  // Messaging
  messageText = '';

  constructor(private data: DataService) {}

  ngOnInit(): void {
    this.loadBase();
    this.loadLocalState();
    this.minDate = this.localISO(new Date());
  }

  private loadBase(): void {
    const chat = this.data.getChatUsers();
    this.hairdressers = (chat?.hairdressers || []).map((h:any) => ({ id:h.id, name:h.name, role:h.role }));
    this.availability = this.data.getAvailability();
    this.services = this.data.getHairstyles();
    this.applyServiceSort();
  }

  private loadLocalState(): void {
    try {
      const fav = JSON.parse(localStorage.getItem('clientFavorites') || '[]');
      if (Array.isArray(fav)) this.favorites = new Set(fav);
    } catch {}
    try {
      const rt = JSON.parse(localStorage.getItem('clientRatings') || '{}');
      if (rt && typeof rt === 'object') this.ratings = rt as RatingMap;
    } catch {}
  }

  // Presence
  getPresence(id:string): 'online'|'offline'|'away' {
    return this.data.getUserPresence(id) || 'offline';
  }

  // Hairdressers list filtering/search
  getFilteredHairdressers(): Array<{ id:string; name:string; role:string }> {
    let list = [...this.hairdressers];
    if (this.searchTerm.trim()) {
      const q = this.searchTerm.trim().toLowerCase();
      list = list.filter(h => h.name.toLowerCase().includes(q));
    }
    if (this.hairdresserFilter !== 'all') {
      list = list.filter(h => this.getPresence(h.id) === this.hairdresserFilter);
    }
    return list;
  }
  onSearchChange(): void { /* triggers template update */ }
  applyFilters(): void { /* triggers template update */ }
// ===== Added logic methods for ClientsDashboardComponent =====

// Ratings & Favorites
getRating(id: string): number {
  return this.ratings[id] || 0;
}

isFavorite(id: string): boolean {
  return this.favorites.has(id);
}

toggleFavorite(id: string): void {
  if (this.favorites.has(id)) {
    this.favorites.delete(id);
  } else {
    this.favorites.add(id);
  }
  try {
    localStorage.setItem('clientFavorites', JSON.stringify(Array.from(this.favorites)));
  } catch {}
}

getFavorites(): string[] {
  return Array.from(this.favorites);
}

getFavoriteHairdressers(): Array<{ id:string; name:string; role:string }> {
  return this.hairdressers.filter(h => this.favorites.has(h.id));
}

rate(id: string, stars: number): void {
  const s = Math.max(1, Math.min(5, (stars | 0)));
  this.ratings[id] = s;
  try {
    localStorage.setItem('clientRatings', JSON.stringify(this.ratings));
  } catch {}
}

// UI helpers
initials(name: string): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  const first = parts[0]?.charAt(0) ?? '';
  const last = parts.length > 1 ? parts[parts.length - 1].charAt(0) : '';
  return (first + last).toUpperCase();
}

selectHairdresser(hd: { id:string; name:string; role:string }): void {
  this.selectedHairdresser = hd;
}

// Services sorting and view
applyServiceSort(): void {
  const base = [...(this.services || [])];
  switch (this.serviceSort) {
    case 'price-asc':
      base.sort((a: any, b: any) => (a.price || 0) - (b.price || 0));
      break;
    case 'price-desc':
      base.sort((a: any, b: any) => (b.price || 0) - (a.price || 0));
      break;
    case 'duration-asc':
      base.sort((a: any, b: any) => (a.duration || 0) - (b.duration || 0));
      break;
    case 'duration-desc':
      base.sort((a: any, b: any) => (b.duration || 0) - (a.duration || 0));
      break;
    case 'popular':
    default:
      // Placeholder: manter a ordem original como "mais populares"
      break;
  }
  this.visibleServices = base;
}

private getServiceByName(name: string): any {
  const n = (name || '').toLowerCase();
  return (this.services || []).find((s: any) => (s.name || '').toLowerCase() === n);
}

// KPIs & Lists
getUnreadMessagesCount(): number {
  try {
    return this.data.getUnreadMessagesCount();
  } catch {
    return 0;
  }
}

getMyAppointments(): any[] {
  try {
    const mine = (this.data.getAppointments() || [])
      .filter((a: any) => (a.clientName || '').toLowerCase() === (this.currentClientName || '').toLowerCase());
    const toKey = (d: string, t: string) => `${d || ''}T${t || '00:00'}`;
    mine.sort((a: any, b: any) => toKey(b.date, b.time).localeCompare(toKey(a.date, a.time)));
    return mine;
  } catch {
    return [];
  }
}

formatDate(dateStr: string): string {
  const d = this.parseLocalDate(dateStr);
  try {
    return d.toLocaleDateString('pt-PT');
  } catch {
    return dateStr || '';
  }
}

statusText(status: string): string {
  switch (status) {
    case 'pending': return 'Pendente';
    case 'confirmed': return 'Confirmado';
    case 'completed': return 'Concluído';
    case 'cancelled': return 'Cancelado';
    case 'no-show': return 'Não-Apareceu';
    default: return status || '';
  }
}

// Booking modal
openBooking(serviceName?: string): void {
  if (serviceName) this.booking.service = serviceName;
  if (this.selectedHairdresser) this.booking.hairdresserId = this.selectedHairdresser.id;
  if (!this.booking.date) this.booking.date = this.localISO(new Date());
  this.showBooking = true;
}

closeBooking(): void {
  this.showBooking = false;
  this.booking = { hairdresserId: '', service: '', date: '', time: '', notes: '' };
}

canConfirmBooking(): boolean {
  const b = this.booking;
  return !!(b.hairdresserId && b.service && b.date && b.time);
}

confirmBooking(): void {
  if (!this.canConfirmBooking()) return;
  const svc = this.getServiceByName(this.booking.service);
  const price = svc?.price || 0;
  this.data.addAppointment({
    clientName: this.currentClientName,
    service: this.booking.service,
    date: this.booking.date,
    time: this.booking.time,
    price,
    status: 'pending',
    notes: this.booking.notes || ''
  });
  this.closeBooking();
}

// Special Request modal
openSpecialRequest(serviceName?: string): void {
  if (serviceName) this.special.service = serviceName;
  if (this.selectedHairdresser) this.special.hairdresserId = this.selectedHairdresser.id;
  if (!this.special.date) this.special.date = this.localISO(new Date());
  this.showSpecial = true;
}

closeSpecialRequest(): void {
  this.showSpecial = false;
  this.special = { hairdresserId: '', service: '', date: '', time: '', message: '' };
}

canSubmitSpecial(): boolean {
  const s = this.special;
  return !!(s.hairdresserId && s.message);
}

submitSpecialRequest(): void {
  if (!this.canSubmitSpecial()) return;
  this.data.addNotification({
    type: 'special-time-request',
    title: 'Solicitação de Horário Especial',
    message: this.special.message || 'Solicitação especial enviada',
    clientName: this.currentClientName,
    hairstyleName: this.special.service || '',
    appointmentTime: this.special.time || '',
    specialRequestId: Date.now(),
    status: 'pending'
  });
  this.closeSpecialRequest();
}

// Messaging
canSendMessage(): boolean {
  return !!(this.messageText && this.messageText.trim().length > 0);
}

sendMessage(): void {
  if (!this.selectedHairdresser || !this.canSendMessage()) return;
  const conv = this.data.getOrCreateConversationWith({
    id: this.selectedHairdresser.id,
    name: this.selectedHairdresser.name,
    role: this.selectedHairdresser.role
  });
  this.data.sendChatMessage(conv.id, this.messageText.trim());
  this.messageText = '';
}

// Helpers de data locais (evitam shift de UTC)
private localISO(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

private parseLocalDate(dateStr: string): Date {
  try {
    const [y, m, d] = (dateStr || '').split('-').map((n: any) => parseInt(n, 10) || 0);
    return new Date(y, (m || 1) - 1, d || 1);
  } catch {
    return new Date();
  }
}

// Tab system methods
setActiveTab(tab: string): void {
  this.activeTab = tab;
}

getTabIcon(tab: string): string {
  const icons: {[key: string]: string} = {
    'overview': 'fa-tachometer-alt',
    'hairdressers': 'fa-user-tie',
    'services': 'fa-cut',
    'appointments': 'fa-calendar-check'
  };
  return icons[tab] || 'fa-tachometer-alt';
}

getTabTitle(tab: string): string {
  const titles: {[key: string]: string} = {
    'overview': 'Visão Geral',
    'hairdressers': 'Cabeleireiros Disponíveis',
    'services': 'Serviços Disponíveis',
    'appointments': 'Meus Agendamentos'
  };
  return titles[tab] || 'Visão Geral';
}

getTabDescription(tab: string): string {
  const descriptions: {[key: string]: string} = {
    'overview': 'Bem-vindo ao seu painel de controle. Gerencie seus agendamentos e explore serviços.',
    'hairdressers': 'Explore e conecte-se com nossos profissionais especializados.',
    'services': 'Descubra nossa gama completa de serviços de qualidade.',
    'appointments': 'Acompanhe o status de todos os seus agendamentos.'
  };
  return descriptions[tab] || 'Gerencie suas atividades no salão.';
}

// Additional helper methods
getTotalSpent(): number {
  try {
    const appointments = this.getMyAppointments();
    return appointments.reduce((total, a) => total + (a.price || 0), 0);
  } catch {
    return 0;
  }
}

getNextAppointment(): any {
  try {
    const appointments = this.getMyAppointments();
    const futureAppointments = appointments.filter(a => {
      const appointmentDate = this.parseLocalDate(a.date);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      return appointmentDate >= today;
    });

    if (futureAppointments.length === 0) return null;

    // Sort by date and time
    futureAppointments.sort((a, b) => {
      const dateA = this.parseLocalDate(a.date);
      const dateB = this.parseLocalDate(b.date);
      if (dateA.getTime() !== dateB.getTime()) {
        return dateA.getTime() - dateB.getTime();
      }
      return (a.time || '').localeCompare(b.time || '');
    });

    return futureAppointments[0];
  } catch {
    return null;
  }
}

getHairdresserName(hairdresserId: string): string {
  if (!hairdresserId) return 'Não especificado';
  const hairdresser = this.hairdressers.find(h => h.id === hairdresserId);
  return hairdresser ? hairdresser.name : 'Cabeleireiro não encontrado';
}
}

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
    <!-- Dashboard Content -->
    <div class="dashboard-container">
      <!-- Header Profissional -->
      <header class="dashboard-header">
        <div class="header-content">
          <div class="header-left">
            <h1 class="main-title">
              <i class="fas fa-sparkles"></i>
              Bem-vindo(a), {{ currentClientName }}!
            </h1>
            <p class="subtitle">Seu espaço personalizado para beleza e bem-estar</p>
          </div>
          <div class="header-right">
            <div class="date-info">
              <span class="current-date">{{ getCurrentDate() }}</span>
              <span class="time-info">{{ getCurrentTime() }}</span>
            </div>
          </div>
        </div>
      </header>

      <!-- KPIs Principais do Cliente -->
      <section class="kpi-section">
        <div class="kpi-grid">
          <div class="kpi-card primary">
            <div class="kpi-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getMyAppointments().length }}</h3>
              <p>Meus Agendamentos</p>
              <span class="kpi-trend">Ativos este mês</span>
            </div>
          </div>

          <div class="kpi-card success">
            <div class="kpi-icon">
              <i class="fas fa-heart"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getFavorites().length }}</h3>
              <p>Cabeleireiros Favoritos</p>
              <span class="kpi-trend">Profissionais de confiança</span>
            </div>
          </div>

          <div class="kpi-card revenue">
            <div class="kpi-icon">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="kpi-content">
              <h3>CVE {{ getTotalSpent() }}</h3>
              <p>Total Investido</p>
              <span class="kpi-trend">Em sua beleza</span>
            </div>
          </div>

          <div class="kpi-card info">
            <div class="kpi-icon">
              <i class="fas fa-star"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getAverageRating() }}/5</h3>
              <p>Sua Avaliação Média</p>
              <span class="kpi-trend">Baseada em feedbacks</span>
            </div>
          </div>

          <div class="kpi-card warning">
            <div class="kpi-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getNextAppointmentTime() }}</h3>
              <p>Próximo Agendamento</p>
              <span class="kpi-trend">Em breve</span>
            </div>
          </div>

          <div class="kpi-card danger">
            <div class="kpi-icon">
              <i class="fas fa-bell"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getUnreadMessagesCount() }}</h3>
              <p>Notificações</p>
              <span class="kpi-trend">Não lidas</span>
            </div>
          </div>
        </div>
      </section>

      <!-- Gráficos e Insights -->
      <div class="charts-grid">
        <div class="chart-card">
          <h3>💰 Gastos por Serviço</h3>
          <div class="chart-container">
            <div class="expense-item" *ngFor="let item of getExpensesByService()">
              <div class="service-name">{{ item.service }}</div>
              <div class="expense-bar">
                <div class="expense-fill" [style.width.%]="item.percentage"></div>
              </div>
              <div class="expense-amount">CVE {{ item.amount }}</div>
            </div>
          </div>
        </div>

        <div class="chart-card">
          <h3>📊 Frequência de Visitas</h3>
          <div class="chart-container">
            <div class="frequency-chart">
              <div class="frequency-item">
                <span class="frequency-label">Este mês:</span>
                <span class="frequency-value">{{ getMonthlyVisits() }}</span>
              </div>
              <div class="frequency-item">
                <span class="frequency-label">Mês passado:</span>
                <span class="frequency-value">{{ getLastMonthVisits() }}</span>
              </div>
              <div class="frequency-item">
                <span class="frequency-label">Média mensal:</span>
                <span class="frequency-value">{{ getAverageMonthlyVisits() }}</span>
              </div>
            </div>
          </div>
        </div>

        <div class="chart-card">
          <h3>🎯 Recomendações Personalizadas</h3>
          <div class="recommendations-container">
            <div class="recommendation-item" *ngFor="let rec of getPersonalizedRecommendations()">
              <div class="rec-icon">
                <i class="fas" [class]="rec.icon"></i>
              </div>
              <div class="rec-content">
                <h4>{{ rec.title }}</h4>
                <p>{{ rec.description }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Próximo Agendamento em Destaque -->
      <div class="next-appointment-highlight" *ngIf="getNextAppointment()">
        <div class="highlight-content">
          <div class="highlight-icon">
            <i class="fas fa-calendar-star"></i>
          </div>
          <div class="highlight-info">
            <h3>🎉 Próximo Agendamento</h3>
            <div class="appointment-details">
              <div class="appointment-service">
                <strong>{{ getNextAppointment()?.service }}</strong>
              </div>
              <div class="appointment-meta">
                <span class="appointment-date">{{ formatDate(getNextAppointment()?.date) }}</span>
                <span class="appointment-time">{{ getNextAppointment()?.time }}</span>
                <span class="appointment-hairdresser">{{ getHairdresserName(getNextAppointment()?.hairdresserId) }}</span>
              </div>
            </div>
          </div>
          <div class="highlight-actions">
            <button class="btn-primary" (click)="openBooking()">
              <i class="fas fa-edit"></i>
              Modificar
            </button>
          </div>
        </div>
      </div>

      <!-- Grid de Conteúdo Principal -->
      <div class="main-content-grid">
        <!-- Cabeleireiros Favoritos -->
        <div class="content-card">
          <div class="card-header">
            <h3>💖 Seus Cabeleireiros Favoritos</h3>
            <button class="btn-outline" (click)="setActiveTab('hairdressers')">
              <i class="fas fa-plus"></i>
              Ver Todos
            </button>
          </div>
          <div class="favorites-grid">
            <div class="favorite-card" *ngFor="let hd of getFavoriteHairdressers() | slice:0:3" (click)="selectHairdresser(hd)">
              <div class="favorite-avatar">{{ initials(hd.name) }}</div>
              <div class="favorite-info">
                <h4>{{ hd.name }}</h4>
                <div class="favorite-rating">
                  <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="getRating(hd.id) >= s"></i>
                  <span>{{ getRating(hd.id) }}/5</span>
                </div>
              </div>
              <button class="btn-action" (click)="openBooking(); $event.stopPropagation()">
                <i class="fas fa-calendar-plus"></i>
              </button>
            </div>
            <div *ngIf="getFavoriteHairdressers().length === 0" class="empty-favorites">
              <i class="fas fa-heart-broken"></i>
              <p>Adicione seus cabeleireiros favoritos!</p>
            </div>
          </div>
        </div>

        <!-- Serviços Recomendados -->
        <div class="content-card">
          <div class="card-header">
            <h3>✨ Serviços Recomendados</h3>
            <button class="btn-outline" (click)="setActiveTab('services')">
              <i class="fas fa-plus"></i>
              Ver Todos
            </button>
          </div>
          <div class="services-preview">
            <div class="service-preview-card" *ngFor="let service of getRecommendedServices() | slice:0:3">
              <div class="service-icon">{{ service.name.charAt(0) }}</div>
              <div class="service-info">
                <h4>{{ service.name }}</h4>
                <p>CVE {{ service.price }}</p>
              </div>
              <button class="btn-action" (click)="openBooking(service.name)">
                <i class="fas fa-calendar-plus"></i>
              </button>
            </div>
          </div>
        </div>

        <!-- Histórico Recente -->
        <div class="content-card">
          <div class="card-header">
            <h3>📅 Histórico Recente</h3>
            <button class="btn-outline" (click)="setActiveTab('appointments')">
              <i class="fas fa-plus"></i>
              Ver Todos
            </button>
          </div>
          <div class="history-list">
            <div class="history-item" *ngFor="let appointment of getMyAppointments() | slice:0:4">
              <div class="history-icon">
                <i class="fas fa-cut"></i>
              </div>
              <div class="history-content">
                <h4>{{ appointment.service }}</h4>
                <div class="history-meta">
                  <span>{{ formatDate(appointment.date) }}</span>
                  <span>{{ appointment.time }}</span>
                  <span class="status" [class]="appointment.status">{{ statusText(appointment.status) }}</span>
                </div>
              </div>
              <div class="history-price">CVE {{ appointment.price }}</div>
            </div>
            <div *ngIf="getMyAppointments().length === 0" class="empty-history">
              <i class="fas fa-calendar-times"></i>
              <p>Seu histórico aparecerá aqui</p>
            </div>
          </div>
        </div>
      </div>

      <!-- Lembretes e Dicas -->
      <div class="reminders-section">
        <h3>💡 Lembretes e Dicas</h3>
        <div class="reminders-grid">
          <div class="reminder-card" *ngFor="let reminder of getReminders()">
            <div class="reminder-icon">
              <i class="fas" [class]="reminder.icon"></i>
            </div>
            <div class="reminder-content">
              <h4>{{ reminder.title }}</h4>
              <p>{{ reminder.message }}</p>
            </div>
          </div>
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
    </div>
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
    this.loadClientProfile();
    this.loadBase();
    this.loadLocalState();
    this.minDate = this.localISO(new Date());
  }

  private loadClientProfile(): void {
    try {
      const clientProfile = this.data.getClientProfile();
      if (clientProfile?.name) {
        this.currentClientName = clientProfile.name;
      }
    } catch (error) {
      console.warn('Erro ao carregar perfil do cliente:', error);
      // Mantém o valor padrão se houver erro
    }
  }

  private loadBase(): void {
    // Carregar cabeleireiros baseados nos agendamentos realizados (mesma lógica do My Hairdressers)
    const appointments = this.data.getAppointments();
    const clientAppointments = appointments.filter(app => app.clientName === this.currentClientName);

    // Mapear cabeleireiros únicos dos agendamentos
    const hairdresserMap = new Map<string, { id:string; name:string; role:string }>();

    clientAppointments.forEach(appointment => {
      const hairdresserId = appointment.hairdresserId || `hd-${appointment.hairdresserName}`;
      const hairdresserName = appointment.hairdresserName || 'Cabeleireiro';

      if (!hairdresserMap.has(hairdresserId)) {
        hairdresserMap.set(hairdresserId, {
          id: hairdresserId,
          name: hairdresserName,
          role: 'hairdresser'
        });
      }
    });

    // Se não há agendamentos, usar cabeleireiros padrão do chat
    if (hairdresserMap.size === 0) {
      const chat = this.data.getChatUsers();
      this.hairdressers = (chat?.hairdressers || []).map((h:any) => ({ id:h.id, name:h.name, role:h.role }));
    } else {
      this.hairdressers = Array.from(hairdresserMap.values());
    }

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
  // Primeiro, tentar usar os favoritos salvos no localStorage
  const savedFavorites = this.hairdressers.filter(h => this.favorites.has(h.id));

  // Se não há favoritos salvos, determinar baseados no histórico de agendamentos
  if (savedFavorites.length === 0) {
    const appointments = this.data.getAppointments();
    const clientAppointments = appointments.filter(app => app.clientName === this.currentClientName);

    // Contar agendamentos por cabeleireiro
    const hairdresserCount = new Map<string, number>();
    clientAppointments.forEach(appointment => {
      const hairdresserId = appointment.hairdresserId || `hd-${appointment.hairdresserName}`;
      hairdresserCount.set(hairdresserId, (hairdresserCount.get(hairdresserId) || 0) + 1);
    });

    // Considerar favoritos aqueles com 2+ agendamentos ou agendamento recente
    const favoriteIds = new Set<string>();
    hairdresserCount.forEach((count, hairdresserId) => {
      if (count >= 2) {
        favoriteIds.add(hairdresserId);
      }
    });

    // Também adicionar cabeleireiros com agendamentos recentes (último mês)
    clientAppointments.forEach(appointment => {
      const hairdresserId = appointment.hairdresserId || `hd-${appointment.hairdresserName}`;
      const appointmentDate = new Date(appointment.date);
      const daysSince = (new Date().getTime() - appointmentDate.getTime()) / (1000 * 60 * 60 * 24);
      if (daysSince <= 30) {
        favoriteIds.add(hairdresserId);
      }
    });

    return this.hairdressers.filter(h => favoriteIds.has(h.id));
  }

  return savedFavorites;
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

  // Primeiro, tentar encontrar nos cabeleireiros carregados
  const hairdresser = this.hairdressers.find(h => h.id === hairdresserId);
  if (hairdresser) return hairdresser.name;

  // Se não encontrou, tentar buscar nos agendamentos
  const appointments = this.data.getAppointments();
  const appointment = appointments.find(app =>
    (app.hairdresserId === hairdresserId) ||
    (app.hairdresserName && `hd-${app.hairdresserName}` === hairdresserId)
  );

  if (appointment) {
    return appointment.hairdresserName || 'Cabeleireiro';
  }

  return 'Cabeleireiro não encontrado';
}

// Novos métodos para o dashboard aprimorado
getCurrentDate(): string {
  return new Date().toLocaleDateString('pt-BR');
}

getCurrentTime(): string {
  return new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
}

getAverageRating(): number {
  const ratings = Object.values(this.ratings);
  if (ratings.length === 0) return 0;
  return Math.round((ratings.reduce((sum, rating) => sum + rating, 0) / ratings.length) * 10) / 10;
}

getNextAppointmentTime(): string {
  const next = this.getNextAppointment();
  if (!next) return 'Nenhum';
  return next.time;
}

getExpensesByService(): any[] {
  const appointments = this.getMyAppointments();
  const expenses: {[key: string]: number} = {};

  appointments.forEach(app => {
    expenses[app.service] = (expenses[app.service] || 0) + (app.price || 0);
  });

  const total = Object.values(expenses).reduce((sum, amount) => sum + amount, 0);

  return Object.entries(expenses)
    .map(([service, amount]) => ({
      service,
      amount,
      percentage: total > 0 ? Math.round((amount / total) * 100) : 0
    }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
}

getMonthlyVisits(): number {
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  return this.getMyAppointments().filter(app => {
    const appDate = new Date(app.date);
    return appDate.getMonth() === currentMonth && appDate.getFullYear() === currentYear;
  }).length;
}

getLastMonthVisits(): number {
  const now = new Date();
  const lastMonth = now.getMonth() === 0 ? 11 : now.getMonth() - 1;
  const year = now.getMonth() === 0 ? now.getFullYear() - 1 : now.getFullYear();

  return this.getMyAppointments().filter(app => {
    const appDate = new Date(app.date);
    return appDate.getMonth() === lastMonth && appDate.getFullYear() === year;
  }).length;
}

getAverageMonthlyVisits(): number {
  const appointments = this.getMyAppointments();
  if (appointments.length === 0) return 0;

  const firstAppointment = new Date(Math.min(...appointments.map(app => new Date(app.date).getTime())));
  const now = new Date();
  const monthsDiff = (now.getFullYear() - firstAppointment.getFullYear()) * 12 + (now.getMonth() - firstAppointment.getMonth()) + 1;

  return Math.round(appointments.length / Math.max(monthsDiff, 1));
}

getPersonalizedRecommendations(): any[] {
  const recommendations = [];
  const appointments = this.getMyAppointments();

  if (appointments.length === 0) {
    recommendations.push({
      icon: 'fa-calendar-plus',
      title: 'Primeiro Agendamento',
      description: 'Agende seu primeiro serviço conosco!'
    });
  }

  if (this.getFavorites().length === 0) {
    recommendations.push({
      icon: 'fa-heart',
      title: 'Adicione Favoritos',
      description: 'Marque seus cabeleireiros preferidos'
    });
  }

  const lastAppointment = appointments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
  if (lastAppointment) {
    const daysSinceLast = Math.floor((new Date().getTime() - new Date(lastAppointment.date).getTime()) / (1000 * 60 * 60 * 24));
    if (daysSinceLast > 30) {
      recommendations.push({
        icon: 'fa-clock',
        title: 'Hora de Retornar',
        description: 'Já faz tempo desde sua última visita!'
      });
    }
  }

  return recommendations.slice(0, 3);
}

getRecommendedServices(): any[] {
  // Retorna serviços populares ou baseados no histórico
  return this.services.slice(0, 6);
}

getReminders(): any[] {
  const reminders = [
    {
      icon: 'fa-calendar-check',
      title: 'Agendamento Pendente',
      message: 'Você tem agendamentos para confirmar'
    },
    {
      icon: 'fa-star',
      title: 'Avalie seu Serviço',
      message: 'Sua opinião é importante para nós'
    },
    {
      icon: 'fa-gift',
      title: 'Programa de Fidelidade',
      message: 'Acumule pontos em cada visita'
    }
  ];

  return reminders;
}

}
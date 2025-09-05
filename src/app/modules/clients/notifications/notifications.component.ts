import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DataService } from '../../../shared/data.service';

interface NotificationItem {
  id: string;
  type: 'appointment' | 'reminder' | 'promotion' | 'message' | 'system' | 'review';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  actions?: NotificationAction[];
  metadata?: any;
  category: 'all' | 'appointments' | 'promotions' | 'messages' | 'system';
}

interface NotificationAction {
  label: string;
  action: string;
  icon: string;
  primary?: boolean;
}

@Component({
  selector: 'app-client-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="notifications-page">
      <div class="notifications-container">
        <!-- Header -->
        <header class="notifications-header">
          <div class="header-content">
            <h1><i class="fas fa-bell"></i> Centro de Notificações</h1>
            <p class="header-subtitle">Mantenha-se informado sobre seus agendamentos e novidades</p>
          </div>

          <div class="header-actions">
            <button class="action-btn" (click)="markAllAsRead()" [disabled]="unreadCount === 0">
              <i class="fas fa-check-double"></i>
              Marcar todas como lidas
            </button>
            <button class="action-btn secondary" (click)="clearAllNotifications()">
              <i class="fas fa-trash"></i>
              Limpar tudo
            </button>
          </div>
        </header>

        <!-- Stats Bar -->
        <div class="stats-bar">
          <div class="stat-item">
            <div class="stat-icon">
              <i class="fas fa-bell"></i>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ totalNotifications }}</span>
              <span class="stat-label">Total</span>
            </div>
          </div>

          <div class="stat-item">
            <div class="stat-icon unread">
              <i class="fas fa-bell-slash"></i>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ unreadCount }}</span>
              <span class="stat-label">Não lidas</span>
            </div>
          </div>

          <div class="stat-item">
            <div class="stat-icon today">
              <i class="fas fa-calendar-day"></i>
            </div>
            <div class="stat-content">
              <span class="stat-value">{{ todayNotifications }}</span>
              <span class="stat-label">Hoje</span>
            </div>
          </div>
        </div>

        <!-- Filters and Search -->
        <div class="filters-section">
          <div class="search-box">
            <i class="fas fa-search"></i>
            <input type="text" placeholder="Buscar notificações..." [(ngModel)]="searchQuery" (input)="filterNotifications()" />
          </div>

          <div class="filter-tabs">
            <button
              class="filter-tab"
              [class.active]="activeFilter === 'all'"
              (click)="setFilter('all')">
              <i class="fas fa-list"></i>
              Todas
              <span class="count">{{ getFilteredCount('all') }}</span>
            </button>

            <button
              class="filter-tab"
              [class.active]="activeFilter === 'unread'"
              (click)="setFilter('unread')">
              <i class="fas fa-envelope"></i>
              Não lidas
              <span class="count">{{ getFilteredCount('unread') }}</span>
            </button>

            <button
              class="filter-tab"
              [class.active]="activeFilter === 'appointments'"
              (click)="setFilter('appointments')">
              <i class="fas fa-calendar-check"></i>
              Agendamentos
              <span class="count">{{ getFilteredCount('appointments') }}</span>
            </button>

            <button
              class="filter-tab"
              [class.active]="activeFilter === 'promotions'"
              (click)="setFilter('promotions')">
              <i class="fas fa-tags"></i>
              Promoções
              <span class="count">{{ getFilteredCount('promotions') }}</span>
            </button>

            <button
              class="filter-tab"
              [class.active]="activeFilter === 'messages'"
              (click)="setFilter('messages')">
              <i class="fas fa-comments"></i>
              Mensagens
              <span class="count">{{ getFilteredCount('messages') }}</span>
            </button>
          </div>
        </div>

        <!-- Notifications List -->
        <div class="notifications-list" *ngIf="filteredNotifications.length > 0; else emptyState">
          <div class="notification-group" *ngFor="let group of groupedNotifications">
            <div class="group-header">
              <h3>{{ group.date }}</h3>
              <span class="group-count">{{ group.notifications.length }}</span>
            </div>

            <div class="notification-item"
                 *ngFor="let notification of group.notifications"
                 [class.unread]="!notification.read"
                 [class]="notification.priority"
                 (click)="toggleNotification(notification)">

              <!-- Notification Icon -->
              <div class="notification-icon" [class]="notification.type">
                <i [class]="getNotificationIcon(notification.type)"></i>
              </div>

              <!-- Notification Content -->
              <div class="notification-content">
                <div class="notification-header">
                  <h4 class="notification-title">{{ notification.title }}</h4>
                  <div class="notification-meta">
                    <span class="notification-time">{{ formatTime(notification.timestamp) }}</span>
                    <span class="notification-priority" [class]="notification.priority">
                      {{ getPriorityText(notification.priority) }}
                    </span>
                  </div>
                </div>

                <p class="notification-message">{{ notification.message }}</p>

                <!-- Enhanced Details for Appointments -->
                <div class="notification-details" *ngIf="notification.metadata">
                  <div class="detail-item" *ngIf="notification.metadata.hairdresser">
                    <i class="fas fa-user-tie"></i>
                    <span>{{ notification.metadata.hairdresser }}</span>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.service">
                    <i class="fas fa-cut"></i>
                    <span>{{ notification.metadata.service }}</span>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.time">
                    <i class="fas fa-clock"></i>
                    <span>{{ notification.metadata.time }}</span>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.price">
                    <i class="fas fa-dollar-sign"></i>
                    <span>CVE {{ notification.metadata.price }}</span>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.confirmed" class="confirmed">
                    <i class="fas fa-check-circle"></i>
                    <span>Confirmado</span>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.cancelled" class="cancelled">
                    <i class="fas fa-times-circle"></i>
                    <span>Cancelado</span>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.edited" class="edited">
                    <i class="fas fa-edit"></i>
                    <span>Horário alterado</span>
                  </div>
                </div>

                <!-- Quick Actions -->
                <div class="notification-actions" *ngIf="notification.actions && notification.actions.length > 0">
                  <button
                    class="action-btn"
                    *ngFor="let action of notification.actions"
                    [class.primary]="action.primary"
                    (click)="executeAction(action, notification); $event.stopPropagation()">
                    <i [class]="action.icon"></i>
                    {{ action.label }}
                  </button>
                </div>
              </div>

              <!-- Notification Status -->
              <div class="notification-status">
                <div class="status-indicator" [class.read]="notification.read"></div>
                <button class="more-btn" (click)="showNotificationMenu(notification, $event); $event.stopPropagation()">
                  <i class="fas fa-ellipsis-v"></i>
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Empty State -->
        <ng-template #emptyState>
          <div class="empty-state">
            <div class="empty-icon">
              <i class="fas fa-bell-slash"></i>
            </div>
            <h3>{{ getEmptyStateTitle() }}</h3>
            <p>{{ getEmptyStateMessage() }}</p>
            <button class="refresh-btn" (click)="refreshNotifications()">
              <i class="fas fa-sync"></i>
              Atualizar
            </button>
          </div>
        </ng-template>

        <!-- Notification Menu (Context Menu) -->
        <div class="notification-menu" *ngIf="showMenu && selectedNotification" [style.top]="menuPosition.y + 'px'" [style.left]="menuPosition.x + 'px'">
          <button class="menu-item" (click)="markAsRead(selectedNotification)">
            <i class="fas fa-check"></i>
            Marcar como lida
          </button>
          <button class="menu-item" (click)="markAsUnread(selectedNotification)">
            <i class="fas fa-envelope"></i>
            Marcar como não lida
          </button>
          <button class="menu-item" (click)="archiveNotification(selectedNotification)">
            <i class="fas fa-archive"></i>
            Arquivar
          </button>
          <button class="menu-item danger" (click)="deleteNotification(selectedNotification)">
            <i class="fas fa-trash"></i>
            Excluir
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./notifications.component.scss']
})
export class ClientNotificationsComponent implements OnInit, OnDestroy {
  notifications: NotificationItem[] = [];
  filteredNotifications: NotificationItem[] = [];
  groupedNotifications: any[] = [];

  activeFilter: string = 'all';
  searchQuery: string = '';
  showMenu: boolean = false;
  selectedNotification: NotificationItem | null = null;
  menuPosition = { x: 0, y: 0 };

  private subs: Subscription[] = [];
  private currentClientName: string = '';

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.currentClientName = this.getCurrentClientName();
    this.loadNotifications();
    this.setupRealTimeUpdates();

    // Close menu when clicking outside
    document.addEventListener('click', this.closeMenu.bind(this));
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    document.removeEventListener('click', this.closeMenu.bind(this));
  }

  private getCurrentClientName(): string {
    // Em produção, isso viria do serviço de autenticação
    // Por enquanto, simulamos com dados locais
    const savedProfile = localStorage.getItem('clientProfile');
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        return profile.name || 'Cliente User';
      } catch (e) {
        console.warn('Failed to load client profile', e);
      }
    }
    return 'Cliente User';
  }

  // Data Loading
  private loadNotifications(): void {
    // Load from DataService and transform to our format
    this.subs.push(
      this.dataService.notifications$.subscribe(notifications => {
        // Filtrar apenas notificações do cliente logado
        // Em produção, viria do serviço de autenticação
        const clientNotifications = notifications.filter(n =>
          n.clientName === this.currentClientName || !n.clientName // notificações gerais ou do cliente
        );

        this.notifications = clientNotifications.map(n => this.transformNotification(n));
        this.filterNotifications();
      })
    );

    // Load mock notifications for demo (já filtradas por cliente)
    this.loadMockNotifications();
  }

  private loadMockNotifications(): void {
    // Simular notificações apenas para o cliente logado

    const mockNotifications: NotificationItem[] = [
      {
        id: '1',
        type: 'appointment',
        title: '🎨 Lembrete: Corte e Escova',
        message: 'Seu agendamento com Ana Silva está marcado para amanhã às 14:00. Prepare-se para ficar incrível!',
        timestamp: new Date(Date.now() - 1000 * 60 * 30), // 30 minutes ago
        read: false,
        priority: 'high',
        category: 'appointments',
        actions: [
          { label: 'Ver Detalhes', action: 'view', icon: 'fas fa-eye', primary: true },
          { label: 'Reagendar', action: 'reschedule', icon: 'fas fa-calendar-alt' }
        ],
        metadata: {
          hairdresser: 'Ana Silva',
          service: 'Corte e Escova',
          date: '2024-01-15',
          time: '14:00',
          price: 2500,
          clientName: this.currentClientName
        }
      },
      {
        id: '2',
        type: 'appointment',
        title: '✅ Agendamento Confirmado',
        message: 'João confirmou seu agendamento para Tranças Africanas. Ele está ansioso para criar um visual incrível!',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), // 2 hours ago
        read: false,
        priority: 'high',
        category: 'appointments',
        actions: [
          { label: 'Ver Detalhes', action: 'view', icon: 'fas fa-eye', primary: true },
          { label: 'Adicionar ao Calendário', action: 'calendar', icon: 'fas fa-calendar-plus' }
        ],
        metadata: {
          hairdresser: 'João Santos',
          service: 'Tranças Africanas',
          date: '2024-01-20',
          time: '10:00',
          price: 3500,
          confirmed: true,
          clientName: this.currentClientName
        }
      },
      {
        id: '3',
        type: 'appointment',
        title: '📝 Agendamento Editado',
        message: 'Maria Silva alterou seu horário para amanhã às 16:00 devido a uma emergência. Pedimos desculpas pelo inconveniente.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 4), // 4 hours ago
        read: false,
        priority: 'high',
        category: 'appointments',
        actions: [
          { label: 'Ver Detalhes', action: 'view', icon: 'fas fa-eye', primary: true },
          { label: 'Aceitar Horário', action: 'accept', icon: 'fas fa-check' },
          { label: 'Reagendar', action: 'reschedule', icon: 'fas fa-calendar-alt' }
        ],
        metadata: {
          hairdresser: 'Maria Silva',
          service: 'Coloração + Corte',
          oldDate: '2024-01-15',
          oldTime: '14:00',
          newDate: '2024-01-15',
          newTime: '16:00',
          price: 4500,
          edited: true,
          clientName: this.currentClientName
        }
      },
      {
        id: '4',
        type: 'appointment',
        title: '❌ Agendamento Cancelado',
        message: 'Infelizmente, Carlos teve que cancelar seu agendamento devido a uma emergência familiar. Vamos reagendar?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 6), // 6 hours ago
        read: true,
        priority: 'urgent',
        category: 'appointments',
        actions: [
          { label: 'Reagendar Agora', action: 'reschedule', icon: 'fas fa-calendar-alt', primary: true },
          { label: 'Ver Outros Horários', action: 'browse', icon: 'fas fa-search' }
        ],
        metadata: {
          hairdresser: 'Carlos Oliveira',
          service: 'Barba + Corte',
          date: '2024-01-16',
          time: '11:00',
          price: 2000,
          cancelled: true,
          reason: 'Emergência familiar',
          clientName: this.currentClientName
        }
      },
      {
        id: '5',
        type: 'reminder',
        title: '⏰ Lembrete: Avaliação Pendente',
        message: 'Conte-nos sobre sua experiência com Ana Silva! Sua avaliação ajuda outros clientes e nossos profissionais.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), // 1 day ago
        read: false,
        priority: 'medium',
        category: 'appointments',
        actions: [
          { label: 'Avaliar Agora', action: 'review', icon: 'fas fa-star', primary: true },
          { label: 'Lembrar Depois', action: 'remind', icon: 'fas fa-clock' }
        ],
        metadata: {
          hairdresser: 'Ana Silva',
          service: 'Corte + Escova',
          date: '2024-01-10',
          completed: true,
          clientName: this.currentClientName
        }
      },
      {
        id: '6',
        type: 'promotion',
        title: '🎉 Oferta Especial para Você!',
        message: 'Como cliente fiel, você ganhou 30% de desconto no próximo tratamento capilar. Válido por 7 dias!',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 2), // 2 days ago
        read: true,
        priority: 'medium',
        category: 'promotions',
        actions: [
          { label: 'Usar Desconto', action: 'use', icon: 'fas fa-tag', primary: true },
          { label: 'Ver Condições', action: 'details', icon: 'fas fa-info-circle' }
        ],
        metadata: {
          discount: 30,
          validUntil: '2024-01-20',
          service: 'Tratamento Capilar',
          exclusive: true,
          clientName: this.currentClientName
        }
      },
      {
        id: '7',
        type: 'message',
        title: '💬 Mensagem de João Santos',
        message: 'Olá! Seu penteado ficou incrível! Que tal agendarmos a manutenção para daqui 2 meses?',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3), // 3 days ago
        read: true,
        priority: 'low',
        category: 'messages',
        actions: [
          { label: 'Responder', action: 'reply', icon: 'fas fa-reply', primary: true },
          { label: 'Agendar Manutenção', action: 'schedule', icon: 'fas fa-calendar-plus' }
        ],
        metadata: {
          hairdresser: 'João Santos',
          conversationId: 'conv_123',
          unreadCount: 1,
          clientName: this.currentClientName
        }
      },
      {
        id: '8',
        type: 'system',
        title: '🎂 Aniversário Especial!',
        message: 'Feliz aniversário! Como presente, você ganhou um tratamento facial grátis no seu próximo agendamento.',
        timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24 * 7), // 1 week ago
        read: true,
        priority: 'medium',
        category: 'system',
        actions: [
          { label: 'Agendar Presente', action: 'schedule', icon: 'fas fa-gift', primary: true }
        ],
        metadata: {
          birthday: true,
          gift: 'Tratamento Facial Grátis',
          validUntil: '2024-02-15',
          clientName: this.currentClientName
        }
      }
    ];

    // Filtrar apenas notificações do cliente logado
    const clientNotifications = mockNotifications.filter(notification =>
      notification.metadata?.clientName === this.currentClientName
    );

    this.notifications = [...this.notifications, ...clientNotifications];
    this.filterNotifications();
  }

  private transformNotification(notification: any): NotificationItem {
    return {
      id: notification.id || Date.now().toString(),
      type: this.mapNotificationType(notification.type),
      title: notification.title || 'Notificação',
      message: notification.message || '',
      timestamp: new Date(notification.timestamp || Date.now()),
      read: notification.read || false,
      priority: this.calculatePriority(notification),
      category: this.mapCategory(notification.type),
      actions: this.generateActions(notification)
    };
  }

  private mapNotificationType(type: string): NotificationItem['type'] {
    switch (type) {
      case 'appointment': return 'appointment';
      case 'reminder': return 'reminder';
      case 'promotion': return 'promotion';
      case 'message': return 'message';
      default: return 'system';
    }
  }

  private mapCategory(type: string): NotificationItem['category'] {
    switch (type) {
      case 'appointment':
      case 'reminder': return 'appointments';
      case 'promotion': return 'promotions';
      case 'message': return 'messages';
      default: return 'system';
    }
  }

  private calculatePriority(notification: any): NotificationItem['priority'] {
    if (notification.urgent) return 'urgent';
    if (notification.type === 'appointment') return 'high';
    if (notification.type === 'reminder') return 'medium';
    return 'low';
  }

  private generateActions(notification: any): NotificationAction[] {
    const actions: NotificationAction[] = [
      { label: 'Ver Detalhes', action: 'view', icon: 'fas fa-eye', primary: true }
    ];

    if (notification.type === 'appointment') {
      actions.push({ label: 'Reagendar', action: 'reschedule', icon: 'fas fa-calendar-alt' });
    }

    return actions;
  }

  // Filtering and Grouping
  filterNotifications(): void {
    let filtered = [...this.notifications];

    // Apply search filter
    if (this.searchQuery.trim()) {
      const query = this.searchQuery.toLowerCase();
      filtered = filtered.filter(n =>
        n.title.toLowerCase().includes(query) ||
        n.message.toLowerCase().includes(query)
      );
    }

    // Apply category filter
    if (this.activeFilter !== 'all') {
      if (this.activeFilter === 'unread') {
        filtered = filtered.filter(n => !n.read);
      } else {
        filtered = filtered.filter(n => n.category === this.activeFilter);
      }
    }

    this.filteredNotifications = filtered;
    this.groupNotifications();
  }

  private groupNotifications(): void {
    const groups: { [key: string]: NotificationItem[] } = {};

    this.filteredNotifications.forEach(notification => {
      const dateKey = this.getDateKey(notification.timestamp);
      if (!groups[dateKey]) {
        groups[dateKey] = [];
      }
      groups[dateKey].push(notification);
    });

    this.groupedNotifications = Object.keys(groups)
      .sort((a, b) => b.localeCompare(a))
      .map(dateKey => ({
        date: this.formatDateLabel(dateKey),
        notifications: groups[dateKey]
      }));
  }

  private getDateKey(date: Date): string {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return 'today';
    } else if (date.toDateString() === yesterday.toDateString()) {
      return 'yesterday';
    } else {
      return date.toISOString().split('T')[0];
    }
  }

  private formatDateLabel(dateKey: string): string {
    switch (dateKey) {
      case 'today': return 'Hoje';
      case 'yesterday': return 'Ontem';
      default: return new Date(dateKey).toLocaleDateString('pt-PT');
    }
  }

  // UI Methods
  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.filterNotifications();
  }

  getFilteredCount(filter: string): number {
    if (filter === 'all') return this.notifications.length;
    if (filter === 'unread') return this.notifications.filter(n => !n.read).length;
    return this.notifications.filter(n => n.category === filter).length;
  }

  toggleNotification(notification: NotificationItem): void {
    if (!notification.read) {
      this.markAsRead(notification);
    }
  }

  markAsRead(notification: NotificationItem): void {
    notification.read = true;
    this.updateNotification(notification);
  }

  markAsUnread(notification: NotificationItem): void {
    notification.read = false;
    this.updateNotification(notification);
  }

  private updateNotification(notification: NotificationItem): void {
    // Update in data service
    this.filterNotifications();
  }

  markAllAsRead(): void {
    this.notifications.forEach(n => n.read = true);
    this.filterNotifications();
  }

  clearAllNotifications(): void {
    if (confirm('Tem certeza que deseja limpar todas as notificações?')) {
      this.notifications = [];
      this.filterNotifications();
    }
  }

  deleteNotification(notification: NotificationItem): void {
    this.notifications = this.notifications.filter(n => n.id !== notification.id);
    this.filterNotifications();
    this.closeMenu();
  }

  archiveNotification(notification: NotificationItem): void {
    // Mark as archived (could be filtered out)
    notification.read = true;
    this.filterNotifications();
    this.closeMenu();
  }

  showNotificationMenu(notification: NotificationItem, event?: MouseEvent): void {
    this.selectedNotification = notification;
    this.showMenu = true;

    if (event) {
      const target = event.target as HTMLElement;
      const rect = target.getBoundingClientRect();

      // Posiciona o menu no canto superior esquerdo do botão clicado
      this.menuPosition = {
        x: rect.left,
        y: rect.top
      };
    }
  }

  closeMenu(): void {
    this.showMenu = false;
    this.selectedNotification = null;
  }

  executeAction(action: NotificationAction, notification: NotificationItem): void {
    console.log('Executing action:', action.action, 'for notification:', notification.id);

    switch (action.action) {
      case 'view':
        // Navigate to relevant page
        break;
      case 'reschedule':
        // Open reschedule modal
        break;
      case 'review':
        // Open review modal
        break;
      case 'reply':
        // Navigate to chat
        break;
    }
  }

  // Utility Methods
  getNotificationIcon(type: string): string {
    const icons: { [key: string]: string } = {
      'appointment': 'fas fa-calendar-check',
      'reminder': 'fas fa-clock',
      'promotion': 'fas fa-tags',
      'message': 'fas fa-envelope',
      'system': 'fas fa-info-circle',
      'review': 'fas fa-star'
    };
    return icons[type] || 'fas fa-bell';
  }

  getPriorityText(priority: string): string {
    const texts: { [key: string]: string } = {
      'low': 'Baixa',
      'medium': 'Média',
      'high': 'Alta',
      'urgent': 'Urgente'
    };
    return texts[priority] || priority;
  }

  formatTime(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}min`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;
    return timestamp.toLocaleDateString('pt-PT');
  }

  getEmptyStateTitle(): string {
    if (this.searchQuery) return 'Nenhuma notificação encontrada';
    if (this.activeFilter !== 'all') return 'Nenhuma notificação nesta categoria';
    return 'Nenhuma notificação';
  }

  getEmptyStateMessage(): string {
    if (this.searchQuery) return 'Tente ajustar sua busca ou filtro';
    if (this.activeFilter !== 'all') return 'Você não tem notificações nesta categoria ainda';
    return 'Suas notificações aparecerão aqui quando houver novidades';
  }

  refreshNotifications(): void {
    // Simulate refresh
    this.loadMockNotifications();
  }

  // Computed Properties
  get totalNotifications(): number {
    return this.notifications.length;
  }

  get unreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  get todayNotifications(): number {
    const today = new Date().toDateString();
    return this.notifications.filter(n => n.timestamp.toDateString() === today).length;
  }

  // Real-time Updates
  private setupRealTimeUpdates(): void {
    // Simulate real-time notifications
    setInterval(() => {
      if (Math.random() < 0.1) { // 10% chance every 30 seconds
        this.addRandomNotification();
      }
    }, 30000);
  }

  private addRandomNotification(): void {
    const types: NotificationItem['type'][] = ['appointment', 'promotion', 'message', 'reminder'];
    const randomType = types[Math.floor(Math.random() * types.length)];

    const newNotification: NotificationItem = {
      id: Date.now().toString(),
      type: randomType,
      title: this.getRandomTitle(randomType),
      message: this.getRandomMessage(randomType),
      timestamp: new Date(),
      read: false,
      priority: Math.random() < 0.2 ? 'high' : 'medium',
      category: this.mapCategory(randomType),
      metadata: {
        clientName: this.currentClientName
      }
    };

    this.notifications.unshift(newNotification);
    this.filterNotifications();
  }

  private getRandomTitle(type: string): string {
    const titles: { [key: string]: string[] } = {
      'appointment': [
        `🎨 ${this.currentClientName}, Confirmação de Agendamento`,
        `⏰ Lembrete Especial de Horário`,
        `✅ ${this.currentClientName}, Agendamento Aprovado`
      ],
      'promotion': [
        `🎉 Oferta Especial para ${this.currentClientName}!`,
        `💰 Desconto Exclusivo`,
        `⭐ Promoção da Semana`
      ],
      'message': [
        `💬 Nova Mensagem para ${this.currentClientName}`,
        `📨 Resposta Recebida`,
        `✉️ Mensagem do Cabeleireiro`
      ],
      'reminder': [
        `🔔 Lembrete Importante, ${this.currentClientName}`,
        `⚠️ Não Esqueça`,
        `📅 Aviso Especial`
      ]
    };
    const typeTitles = titles[type] || [`Notificação para ${this.currentClientName}`];
    return typeTitles[Math.floor(Math.random() * typeTitles.length)];
  }

  private getRandomMessage(type: string): string {
    const messages: { [key: string]: string[] } = {
      'appointment': [
        `Olá ${this.currentClientName}! Seu horário foi confirmado com sucesso`,
        `Lembrete especial: seu agendamento amanhã às 14:00`,
        'Seu cabeleireiro confirmou o atendimento. Estamos ansiosos!'
      ],
      'promotion': [
        `${this.currentClientName}, aproveite 30% de desconto em cortes especialmente para você`,
        `Nova promoção exclusiva: pacotes completos com desconto só para clientes fiéis como você`,
        `${this.currentClientName}, oferta limitada: tratamento capilar grátis no seu próximo agendamento`
      ],
      'message': [
        `${this.currentClientName}, João respondeu sua mensagem pessoalmente`,
        `Nova mensagem privada do seu cabeleireiro favorito`,
        `${this.currentClientName}, resposta à sua solicitação especial chegou`
      ],
      'reminder': [
        `${this.currentClientName}, não esqueça de avaliar seu último atendimento conosco`,
        `Lembrete personalizado: horário marcado para hoje às 14:00`,
        `${this.currentClientName}, aproveite para reagendar seu próximo corte conosco`
      ]
    };
    const typeMessages = messages[type] || [`${this.currentClientName}, nova notificação recebida`];
    return typeMessages[Math.floor(Math.random() * typeMessages.length)];
  }
}
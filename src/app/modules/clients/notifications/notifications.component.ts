import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DataService } from '../../../shared/data.service';
import { ReviewModalComponent } from './review-modal.component';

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
  imports: [CommonModule, FormsModule, ReviewModalComponent],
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
                    <div class="detail-content">
                      <strong>Cabeleireiro:</strong>
                      <span>{{ notification.metadata.hairdresser }}</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.service">
                    <i class="fas fa-cut"></i>
                    <div class="detail-content">
                      <strong>Serviço:</strong>
                      <span>{{ notification.metadata.service }}</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.date">
                    <i class="fas fa-calendar"></i>
                    <div class="detail-content">
                      <strong>Data:</strong>
                      <span>{{ formatNotificationDate(notification.metadata.date) }}</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.time">
                    <i class="fas fa-clock"></i>
                    <div class="detail-content">
                      <strong>Horário:</strong>
                      <span>{{ notification.metadata.time }}</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.price">
                    <i class="fas fa-dollar-sign"></i>
                    <div class="detail-content">
                      <strong>Preço:</strong>
                      <span class="price">CVE {{ notification.metadata.price }}</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.discount">
                    <i class="fas fa-tags"></i>
                    <div class="detail-content">
                      <strong>Desconto:</strong>
                      <span class="discount">{{ notification.metadata.discount }}%</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.confirmed" class="status confirmed">
                    <i class="fas fa-check-circle"></i>
                    <div class="detail-content">
                      <strong>Status:</strong>
                      <span class="status-text confirmed">Confirmado</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.cancelled" class="status cancelled">
                    <i class="fas fa-times-circle"></i>
                    <div class="detail-content">
                      <strong>Status:</strong>
                      <span class="status-text cancelled">Cancelado</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.edited" class="status edited">
                    <i class="fas fa-edit"></i>
                    <div class="detail-content">
                      <strong>Status:</strong>
                      <span class="status-text edited">Horário alterado</span>
                    </div>
                  </div>
                  <div class="detail-item" *ngIf="notification.metadata.reason">
                    <i class="fas fa-info-circle"></i>
                    <div class="detail-content">
                      <strong>Motivo:</strong>
                      <span>{{ notification.metadata.reason }}</span>
                    </div>
                  </div>
                </div>

                <!-- Quick Actions -->
                <div class="notification-actions" *ngIf="notification.actions && notification.actions.length > 0 && notification.type !== 'message'">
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
          <!-- Menu Header -->
          <div class="menu-header">
            <div class="menu-icon">
              <i [class]="getNotificationIcon(selectedNotification.type)"></i>
            </div>
            <div class="menu-title">
              <h4>{{ selectedNotification.title }}</h4>
              <span class="menu-subtitle">{{ getNotificationTypeText(selectedNotification.type) }}</span>
            </div>
          </div>

          <!-- Quick Actions Section -->
          <div class="menu-section">
            <h5 class="section-title">
              <i class="fas fa-bolt"></i>
              Ações Rápidas
            </h5>
            <div class="menu-grid">
              <button class="menu-card primary" (click)="markAsRead(selectedNotification)">
                <div class="card-icon">
                  <i class="fas fa-check-circle"></i>
                </div>
                <span>Marcar como Lida</span>
              </button>
              <button class="menu-card" (click)="markAsUnread(selectedNotification)">
                <div class="card-icon">
                  <i class="fas fa-envelope-open"></i>
                </div>
                <span>Marcar como Não Lida</span>
              </button>
              <button class="menu-card" (click)="archiveNotification(selectedNotification)">
                <div class="card-icon">
                  <i class="fas fa-archive"></i>
                </div>
                <span>Arquivar</span>
              </button>
              <button class="menu-card review" (click)="openReviewModal(selectedNotification)">
                <div class="card-icon">
                  <i class="fas fa-star"></i>
                </div>
                <span>Avaliar Serviço</span>
              </button>
            </div>
          </div>

          <!-- Notification Actions Section -->
          <div class="menu-section" *ngIf="selectedNotification.actions && selectedNotification.actions.length > 0">
            <h5 class="section-title">
              <i class="fas fa-tools"></i>
              Ações da Notificação
            </h5>
            <div class="menu-actions">
              <button
                class="action-item"
                *ngFor="let action of selectedNotification.actions"
                [class.primary]="action.primary"
                (click)="executeAction(action, selectedNotification); closeMenu()">
                <div class="action-icon">
                  <i [class]="action.icon"></i>
                </div>
                <div class="action-content">
                  <span class="action-label">{{ action.label }}</span>
                  <span class="action-desc">{{ getActionDescription(action.action) }}</span>
                </div>
              </button>
            </div>
          </div>

          <!-- Management Section -->
          <div class="menu-section">
            <h5 class="section-title">
              <i class="fas fa-cog"></i>
              Gerenciamento
            </h5>
            <div class="menu-management">
              <button class="management-item" (click)="viewNotificationDetails(selectedNotification)">
                <i class="fas fa-info-circle"></i>
                <span>Ver Detalhes Completos</span>
              </button>
              <button class="management-item" (click)="shareNotification(selectedNotification)">
                <i class="fas fa-share"></i>
                <span>Compartilhar</span>
              </button>
              <button class="management-item" (click)="snoozeNotification(selectedNotification)">
                <i class="fas fa-clock"></i>
                <span>Silenciar por 1h</span>
              </button>
              <button class="management-item danger" (click)="deleteNotification(selectedNotification)">
                <i class="fas fa-trash-alt"></i>
                <span>Excluir Notificação</span>
              </button>
            </div>
          </div>

          <!-- Menu Footer -->
          <div class="menu-footer">
            <div class="notification-stats">
              <span class="stat-item">
                <i class="fas fa-clock"></i>
                {{ formatTime(selectedNotification.timestamp) }}
              </span>
              <span class="stat-item" [class]="selectedNotification.priority">
                <i class="fas fa-flag"></i>
                {{ getPriorityText(selectedNotification.priority) }}
              </span>
            </div>
          </div>
        </div>

        <!-- Review Modal -->
        <app-review-modal
          [show]="showReviewModal"
          [reviewData]="reviewData"
          (close)="closeReviewModal()"
          (submit)="submitReview($event)">
        </app-review-modal>

        <!-- Details Modal -->
        <div class="details-modal-overlay" *ngIf="showDetailsModal" (click)="closeDetailsModal()">
          <div class="details-modal" (click)="$event.stopPropagation()">
            <div class="details-modal-header">
              <div class="modal-icon">
                <i [class]="getNotificationIcon(selectedNotificationDetails?.type || 'system')"></i>
              </div>
              <div class="modal-title-section">
                <h3>{{ selectedNotificationDetails?.title || 'Detalhes da Notificação' }}</h3>
                <p class="modal-subtitle">{{ getNotificationTypeText(selectedNotificationDetails?.type) }}</p>
              </div>
              <button type="button" (click)="closeDetailsModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="details-modal-content">
              <!-- Message Section -->
              <div class="detail-section">
                <h4>
                  <i class="fas fa-comment"></i>
                  Mensagem
                </h4>
                <div class="message-content">
                  <p>{{ selectedNotificationDetails?.message }}</p>
                </div>
              </div>

              <!-- Metadata Section -->
              <div class="detail-section" *ngIf="selectedNotificationDetails?.metadata">
                <h4>
                  <i class="fas fa-info-circle"></i>
                  Informações Detalhadas
                </h4>
                <div class="metadata-grid">
                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.hairdresser">
                    <div class="metadata-icon">
                      <i class="fas fa-user-tie"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Cabeleireiro</strong>
                      <span>{{ selectedNotificationDetails.metadata.hairdresser }}</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.service">
                    <div class="metadata-icon">
                      <i class="fas fa-cut"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Serviço</strong>
                      <span>{{ selectedNotificationDetails.metadata.service }}</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.date">
                    <div class="metadata-icon">
                      <i class="fas fa-calendar"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Data</strong>
                      <span>{{ formatNotificationDate(selectedNotificationDetails.metadata.date) }}</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.time">
                    <div class="metadata-icon">
                      <i class="fas fa-clock"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Horário</strong>
                      <span>{{ selectedNotificationDetails.metadata.time }}</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.price">
                    <div class="metadata-icon">
                      <i class="fas fa-dollar-sign"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Preço</strong>
                      <span class="price-highlight">CVE {{ selectedNotificationDetails.metadata.price }}</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.discount">
                    <div class="metadata-icon">
                      <i class="fas fa-tags"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Desconto</strong>
                      <span class="discount-highlight">{{ selectedNotificationDetails.metadata.discount }}%</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.reason">
                    <div class="metadata-icon">
                      <i class="fas fa-exclamation-triangle"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Motivo</strong>
                      <span>{{ selectedNotificationDetails.metadata.reason }}</span>
                    </div>
                  </div>

                  <div class="metadata-item" *ngIf="selectedNotificationDetails.metadata.validUntil">
                    <div class="metadata-icon">
                      <i class="fas fa-hourglass-end"></i>
                    </div>
                    <div class="metadata-content">
                      <strong>Válido até</strong>
                      <span>{{ formatNotificationDate(selectedNotificationDetails.metadata.validUntil) }}</span>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Status Section -->
              <div class="detail-section">
                <h4>
                  <i class="fas fa-chart-line"></i>
                  Status da Notificação
                </h4>
                <div class="status-info">
                  <div class="status-item">
                    <span class="status-label">Prioridade:</span>
                    <span class="status-value" [class]="selectedNotificationDetails?.priority">
                      {{ getPriorityText(selectedNotificationDetails?.priority) }}
                    </span>
                  </div>
                  <div class="status-item">
                    <span class="status-label">Status:</span>
                    <span class="status-value" [class]="selectedNotificationDetails?.read ? 'read' : 'unread'">
                      {{ selectedNotificationDetails?.read ? 'Lida' : 'Não lida' }}
                    </span>
                  </div>
                  <div class="status-item">
                    <span class="status-label">Recebida em:</span>
                    <span class="status-value">{{ formatTime(selectedNotificationDetails?.timestamp) }}</span>
                  </div>
                </div>
              </div>

            </div>

            <div class="details-modal-actions">
              <button type="button" (click)="closeDetailsModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Fechar
              </button>
            </div>
          </div>
        </div>

        <!-- Reschedule Modal -->
        <div class="reschedule-modal-overlay" *ngIf="showRescheduleModal" (click)="closeRescheduleModal()">
          <div class="reschedule-modal" (click)="$event.stopPropagation()">
            <div class="reschedule-modal-header">
              <div class="modal-icon">
                <i class="fas fa-calendar-alt"></i>
              </div>
              <div class="modal-title-section">
                <h3>Reagendar Agendamento</h3>
                <p class="modal-subtitle">Solicite uma nova data e horário</p>
              </div>
              <button type="button" (click)="closeRescheduleModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="reschedule-modal-content">
              <!-- Current Appointment Info -->
              <div class="current-appointment">
                <h4>
                  <i class="fas fa-info-circle"></i>
                  Agendamento Atual
                </h4>
                <div class="appointment-info">
                  <div class="info-row">
                    <i class="fas fa-user-tie"></i>
                    <span><strong>Cabeleireiro:</strong> {{ rescheduleData.hairdresser }}</span>
                  </div>
                  <div class="info-row">
                    <i class="fas fa-cut"></i>
                    <span><strong>Serviço:</strong> {{ rescheduleData.service }}</span>
                  </div>
                  <div class="info-row">
                    <i class="fas fa-calendar"></i>
                    <span><strong>Data Atual:</strong> {{ formatNotificationDate(rescheduleData.originalDate) }}</span>
                  </div>
                  <div class="info-row">
                    <i class="fas fa-clock"></i>
                    <span><strong>Horário Atual:</strong> {{ rescheduleData.originalTime }}</span>
                  </div>
                </div>
              </div>

              <!-- New Schedule Form -->
              <div class="reschedule-form">
                <h4>
                  <i class="fas fa-calendar-plus"></i>
                  Nova Data e Horário
                </h4>

                <div class="form-grid">
                  <div class="form-group">
                    <label for="newDate">
                      <i class="fas fa-calendar"></i>
                      Nova Data
                    </label>
                    <input
                      id="newDate"
                      type="date"
                      [(ngModel)]="rescheduleData.newDate"
                      [min]="getMinDate()"
                      class="form-input">
                  </div>

                  <div class="form-group">
                    <label for="newTime">
                      <i class="fas fa-clock"></i>
                      Novo Horário
                    </label>
                    <input
                      id="newTime"
                      type="time"
                      [(ngModel)]="rescheduleData.newTime"
                      class="form-input">
                  </div>

                  <div class="form-group full-width">
                    <label for="reason">
                      <i class="fas fa-comment"></i>
                      Motivo do Reagendamento (opcional)
                    </label>
                    <textarea
                      id="reason"
                      [(ngModel)]="rescheduleData.reason"
                      placeholder="Explique o motivo do reagendamento..."
                      rows="3"
                      maxlength="200"
                      class="form-input">
                    </textarea>
                    <small class="char-count">{{ rescheduleData.reason.length || 0 }}/200</small>
                  </div>
                </div>
              </div>

              <!-- Notice -->
              <div class="reschedule-notice">
                <i class="fas fa-exclamation-triangle"></i>
                <p>A solicitação será enviada ao cabeleireiro para aprovação. Você será notificado assim que houver uma resposta.</p>
              </div>
            </div>

            <div class="reschedule-modal-actions">
              <button type="button" (click)="closeRescheduleModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Cancelar
              </button>
              <button
                type="button"
                (click)="submitReschedule()"
                class="btn-primary"
                [disabled]="!canSubmitReschedule()">
                <i class="fas fa-paper-plane"></i>
                Solicitar Reagendamento
              </button>
            </div>
          </div>
        </div>

        <!-- Reminder Modal -->
        <div class="reminder-modal-overlay" *ngIf="showReminderModal" (click)="closeReminderModal()">
          <div class="reminder-modal" (click)="$event.stopPropagation()">
            <div class="reminder-modal-header">
              <div class="modal-icon">
                <i class="fas fa-clock"></i>
              </div>
              <div class="modal-title-section">
                <h3>Configurar Lembrete</h3>
                <p class="modal-subtitle">Defina quando quer ser lembrado</p>
              </div>
              <button type="button" (click)="closeReminderModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="reminder-modal-content">
              <div class="reminder-form">
                <div class="form-group">
                  <label for="reminderMinutes">
                    <i class="fas fa-clock"></i>
                    Lembrar em
                  </label>
                  <select
                    id="reminderMinutes"
                    [(ngModel)]="reminderData.minutes"
                    class="form-input">
                    <option [ngValue]="15">15 minutos</option>
                    <option [ngValue]="30">30 minutos</option>
                    <option [ngValue]="60">1 hora</option>
                    <option [ngValue]="120">2 horas</option>
                    <option [ngValue]="240">4 horas</option>
                    <option [ngValue]="480">8 horas</option>
                    <option [ngValue]="1440">1 dia</option>
                  </select>
                </div>

                <div class="form-group">
                  <label for="reminderMessage">
                    <i class="fas fa-comment"></i>
                    Mensagem personalizada (opcional)
                  </label>
                  <textarea
                    id="reminderMessage"
                    [(ngModel)]="reminderData.message"
                    placeholder="Digite uma mensagem personalizada..."
                    rows="3"
                    maxlength="100"
                    class="form-input">
                  </textarea>
                  <small class="char-count">{{ reminderData.message.length || 0 }}/100</small>
                </div>
              </div>

              <div class="reminder-preview">
                <h4>
                  <i class="fas fa-eye"></i>
                  Prévia do Lembrete
                </h4>
                <div class="preview-card">
                  <div class="preview-time">
                    <i class="fas fa-bell"></i>
                    Em {{ reminderData.minutes }} minutos
                  </div>
                  <div class="preview-message">
                    {{ reminderData.message || 'Lembrete: Você tem um agendamento marcado!' }}
                  </div>
                </div>
              </div>
            </div>

            <div class="reminder-modal-actions">
              <button type="button" (click)="closeReminderModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Cancelar
              </button>
              <button type="button" (click)="submitReminder()" class="btn-primary">
                <i class="fas fa-bell"></i>
                Configurar Lembrete
              </button>
            </div>
          </div>
        </div>

        <!-- Calendar Modal -->
        <div class="calendar-modal-overlay" *ngIf="showCalendarModal" (click)="closeCalendarModal()">
          <div class="calendar-modal" (click)="$event.stopPropagation()">
            <div class="calendar-modal-header">
              <div class="modal-icon">
                <i class="fas fa-calendar-plus"></i>
              </div>
              <div class="modal-title-section">
                <h3>Adicionar ao Calendário</h3>
                <p class="modal-subtitle">Evento adicionado com sucesso!</p>
              </div>
              <button type="button" (click)="closeCalendarModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="calendar-modal-content">
              <div class="calendar-success">
                <div class="success-icon">
                  <i class="fas fa-check-circle"></i>
                </div>
                <h4>Evento Adicionado!</h4>
                <p>Seu agendamento foi adicionado ao calendário com sucesso.</p>

                <div class="event-details">
                  <div class="event-item">
                    <i class="fas fa-calendar"></i>
                    <span><strong>Data:</strong> {{ formatNotificationDate(calendarData.date) }}</span>
                  </div>
                  <div class="event-item">
                    <i class="fas fa-clock"></i>
                    <span><strong>Horário:</strong> {{ calendarData.time }}</span>
                  </div>
                  <div class="event-item">
                    <i class="fas fa-tag"></i>
                    <span><strong>Título:</strong> {{ calendarData.title }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="calendar-modal-actions">
              <button type="button" (click)="closeCalendarModal()" class="btn-primary">
                <i class="fas fa-check"></i>
                Entendi
              </button>
            </div>
          </div>
        </div>

        <!-- Confirmation Modal -->
        <div class="confirmation-modal-overlay" *ngIf="showConfirmationModal" (click)="closeConfirmationModal()">
          <div class="confirmation-modal" (click)="$event.stopPropagation()">
            <div class="confirmation-modal-header">
              <div class="modal-icon">
                <i class="fas fa-question-circle"></i>
              </div>
              <div class="modal-title-section">
                <h3>{{ confirmationData.title }}</h3>
                <p class="modal-subtitle">Confirme sua ação</p>
              </div>
              <button type="button" (click)="closeConfirmationModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="confirmation-modal-content">
              <div class="confirmation-message">
                <p>{{ confirmationData.message }}</p>
              </div>
            </div>

            <div class="confirmation-modal-actions">
              <button type="button" (click)="closeConfirmationModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                {{ confirmationData.cancelText }}
              </button>
              <button type="button" (click)="executeConfirmation()" class="btn-primary">
                <i class="fas fa-check"></i>
                {{ confirmationData.confirmText }}
              </button>
            </div>
          </div>
        </div>

        <!-- Discount Modal -->
        <div class="discount-modal-overlay" *ngIf="showDiscountModal" (click)="closeDiscountModal()">
          <div class="discount-modal" (click)="$event.stopPropagation()">
            <div class="discount-modal-header">
              <div class="modal-icon">
                <i class="fas fa-tags"></i>
              </div>
              <div class="modal-title-section">
                <h3>Detalhes do Desconto</h3>
                <p class="modal-subtitle">Código de desconto especial</p>
              </div>
              <button type="button" (click)="closeDiscountModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="discount-modal-content">
              <div class="discount-card">
                <div class="discount-percentage">
                  <span class="percentage">{{ discountData.percentage }}%</span>
                  <span class="off">OFF</span>
                </div>

                <div class="discount-code-section">
                  <h4>Código do Desconto</h4>
                  <div class="code-display">
                    <span class="code">{{ discountData.code }}</span>
                    <button class="copy-btn" (click)="copyDiscountCode()">
                      <i class="fas fa-copy"></i>
                      Copiar
                    </button>
                  </div>
                </div>

                <div class="discount-details">
                  <div class="detail-row">
                    <i class="fas fa-calendar"></i>
                    <span><strong>Válido até:</strong> {{ formatNotificationDate(discountData.validUntil) }}</span>
                  </div>
                  <div class="detail-row">
                    <i class="fas fa-info-circle"></i>
                    <span><strong>Condições:</strong> {{ discountData.conditions }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="discount-modal-actions">
              <button type="button" (click)="closeDiscountModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Fechar
              </button>
              <button type="button" (click)="useDiscount()" class="btn-primary">
                <i class="fas fa-tag"></i>
                Usar Desconto
              </button>
            </div>
          </div>
        </div>

        <!-- Gift Modal -->
        <div class="gift-modal-overlay" *ngIf="showGiftModal" (click)="closeGiftModal()">
          <div class="gift-modal" (click)="$event.stopPropagation()">
            <div class="gift-modal-header">
              <div class="modal-icon">
                <i class="fas fa-gift"></i>
              </div>
              <div class="modal-title-section">
                <h3>Presente Especial</h3>
                <p class="modal-subtitle">Agende seu tratamento grátis</p>
              </div>
              <button type="button" (click)="closeGiftModal()" class="btn-close" title="Fechar">
                <i class="fas fa-times"></i>
              </button>
            </div>

            <div class="gift-modal-content">
              <div class="gift-card">
                <div class="gift-icon">
                  <i class="fas fa-gift"></i>
                </div>

                <h4>{{ giftData.giftName }}</h4>
                <p>{{ giftData.description }}</p>

                <div class="gift-validity">
                  <i class="fas fa-clock"></i>
                  <span>Válido até {{ formatNotificationDate(giftData.validUntil) }}</span>
                </div>
              </div>

              <div class="gift-notice">
                <i class="fas fa-exclamation-triangle"></i>
                <p>Este presente é exclusivo para você! Agende agora para garantir seu horário.</p>
              </div>
            </div>

            <div class="gift-modal-actions">
              <button type="button" (click)="closeGiftModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Depois
              </button>
              <button type="button" (click)="scheduleGift()" class="btn-primary">
                <i class="fas fa-calendar-plus"></i>
                Agendar Agora
              </button>
            </div>
          </div>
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

  // Review modal properties
  showReviewModal = false;
  reviewData = {
    hairdresserName: '',
    serviceName: '',
    appointmentDate: '',
    rating: 0,
    comment: '',
    wouldRecommend: false
  };

  // Details modal properties
  showDetailsModal = false;
  selectedNotificationDetails: any = null;

  // Reschedule modal properties
  showRescheduleModal = false;
  rescheduleData = {
    originalDate: '',
    originalTime: '',
    newDate: '',
    newTime: '',
    reason: '',
    hairdresser: '',
    service: ''
  };

  // Reminder modal properties
  showReminderModal = false;
  reminderData = {
    minutes: 60,
    message: ''
  };

  // Calendar modal properties
  showCalendarModal = false;
  calendarData = {
    title: '',
    date: '',
    time: '',
    description: ''
  };

  // Confirmation modal properties
  showConfirmationModal = false;
  confirmationData = {
    title: '',
    message: '',
    action: '',
    confirmText: 'Confirmar',
    cancelText: 'Cancelar'
  };

  // Discount modal properties
  showDiscountModal = false;
  discountData = {
    code: '',
    percentage: 0,
    validUntil: '',
    conditions: ''
  };

  // Gift modal properties
  showGiftModal = false;
  giftData = {
    giftName: '',
    validUntil: '',
    description: ''
  };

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
          { label: 'Reagendar Agora', action: 'reschedule', icon: 'fas fa-calendar-alt', primary: true }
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
      // Removida notificação de mensagem conforme solicitado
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

  // Review Modal Methods
  openReviewModal(notification: NotificationItem): void {
    if (notification.metadata) {
      this.reviewData = {
        hairdresserName: notification.metadata.hairdresser || '',
        serviceName: notification.metadata.service || '',
        appointmentDate: notification.metadata.date || '',
        rating: 0,
        comment: '',
        wouldRecommend: false
      };
      this.showReviewModal = true;
    }
  }

  closeReviewModal(): void {
    this.showReviewModal = false;
    this.reviewData = {
      hairdresserName: '',
      serviceName: '',
      appointmentDate: '',
      rating: 0,
      comment: '',
      wouldRecommend: false
    };
  }

  // Details Modal Methods
  openDetailsModal(notification: NotificationItem): void {
    this.selectedNotificationDetails = notification;
    this.showDetailsModal = true;
  }

  closeDetailsModal(): void {
    this.showDetailsModal = false;
    this.selectedNotificationDetails = null;
  }

  getNotificationTypeText(type: string): string {
    const types: { [key: string]: string } = {
      'appointment': 'Agendamento',
      'reminder': 'Lembrete',
      'promotion': 'Promoção',
      'message': 'Mensagem',
      'system': 'Sistema',
      'review': 'Avaliação'
    };
    return types[type] || 'Notificação';
  }

  submitReview(reviewData: any): void {
    // Salvar avaliação no serviço de dados
    console.log('Avaliação enviada:', reviewData);

    // Criar notificação de confirmação
    const confirmationNotification: NotificationItem = {
      id: Date.now().toString(),
      type: 'system',
      title: '✅ Avaliação Enviada',
      message: `Obrigado pela sua avaliação de ${reviewData.rating} estrelas para ${reviewData.hairdresserName}!`,
      timestamp: new Date(),
      read: false,
      priority: 'medium',
      category: 'system'
    };

    this.notifications.unshift(confirmationNotification);
    this.filterNotifications();

    // Fechar modal
    this.closeReviewModal();

    alert('🎉 Avaliação enviada com sucesso! Obrigado pelo feedback.');
  }

  executeAction(action: NotificationAction, notification: NotificationItem): void {
    console.log('Executing action:', action.action, 'for notification:', notification.id);

    switch (action.action) {
      case 'view':
        this.viewAppointmentDetails(notification);
        break;
      case 'reschedule':
        this.rescheduleAppointment(notification);
        break;
      case 'review':
        this.openReviewModal(notification);
        break;
      case 'reply':
        this.openChat(notification);
        break;
      case 'schedule':
        this.scheduleNewAppointment(notification);
        break;
      case 'calendar':
        this.addToCalendar(notification);
        break;
      case 'accept':
        this.acceptReschedule(notification);
        break;
      case 'use':
        this.usePromotion(notification);
        break;
      case 'details':
        this.viewPromotionDetails(notification);
        break;
      case 'remind':
        this.setReminder(notification);
        break;
    }
  }

  // Action Implementations
  viewAppointmentDetails(notification: NotificationItem): void {
    this.openDetailsModal(notification);
  }

  rescheduleAppointment(notification: NotificationItem): void {
    if (notification.metadata) {
      this.rescheduleData = {
        originalDate: notification.metadata.date || '',
        originalTime: notification.metadata.time || '',
        newDate: '',
        newTime: '',
        reason: '',
        hairdresser: notification.metadata.hairdresser || '',
        service: notification.metadata.service || ''
      };
      this.showRescheduleModal = true;
    }
  }

  // Reschedule Modal Methods
  closeRescheduleModal(): void {
    this.showRescheduleModal = false;
    this.rescheduleData = {
      originalDate: '',
      originalTime: '',
      newDate: '',
      newTime: '',
      reason: '',
      hairdresser: '',
      service: ''
    };
  }

  canSubmitReschedule(): boolean {
    return !!(this.rescheduleData.newDate && this.rescheduleData.newTime);
  }

  submitReschedule(): void {
    if (!this.canSubmitReschedule()) return;

    // Criar solicitação de reagendamento
    const rescheduleRequest = {
      originalAppointment: {
        date: this.rescheduleData.originalDate,
        time: this.rescheduleData.originalTime,
        hairdresser: this.rescheduleData.hairdresser,
        service: this.rescheduleData.service
      },
      newDate: this.rescheduleData.newDate,
      newTime: this.rescheduleData.newTime,
      reason: this.rescheduleData.reason || 'Cliente solicitou reagendamento'
    };

    console.log('Reagendamento solicitado:', rescheduleRequest);

    // Criar notificação de confirmação
    const confirmationNotification: NotificationItem = {
      id: Date.now().toString(),
      type: 'system',
      title: '📅 Solicitação de Reagendamento Enviada',
      message: `Sua solicitação de reagendamento para ${this.rescheduleData.hairdresser} foi enviada. Aguarde a confirmação.`,
      timestamp: new Date(),
      read: false,
      priority: 'medium',
      category: 'system'
    };

    this.notifications.unshift(confirmationNotification);
    this.filterNotifications();

    // Fechar modal
    this.closeRescheduleModal();

    alert('✅ Solicitação de reagendamento enviada! Aguarde confirmação do cabeleireiro.');
  }

  getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // Reminder Modal Methods
  openReminderModal(notification: NotificationItem): void {
    this.reminderData = {
      minutes: 60,
      message: `Lembrete: ${notification.title}`
    };
    this.showReminderModal = true;
  }

  closeReminderModal(): void {
    this.showReminderModal = false;
    this.reminderData = {
      minutes: 60,
      message: ''
    };
  }

  submitReminder(): void {
    console.log('Lembrete configurado:', this.reminderData);
    alert(`⏰ Lembrete configurado para daqui ${this.reminderData.minutes} minutos!`);
    this.closeReminderModal();
  }

  // Calendar Modal Methods
  openCalendarModal(notification: NotificationItem): void {
    if (notification.metadata) {
      this.calendarData = {
        title: `${notification.metadata.service} com ${notification.metadata.hairdresser}`,
        date: notification.metadata.date || '',
        time: notification.metadata.time || '',
        description: `Agendamento no salão de cabeleireiro - ${notification.metadata.notes || ''}`
      };
      this.showCalendarModal = true;
    }
  }

  closeCalendarModal(): void {
    this.showCalendarModal = false;
    this.calendarData = {
      title: '',
      date: '',
      time: '',
      description: ''
    };
  }

  // Confirmation Modal Methods
  openConfirmationModal(title: string, message: string, action: string, confirmText = 'Confirmar', cancelText = 'Cancelar'): void {
    this.confirmationData = {
      title,
      message,
      action,
      confirmText,
      cancelText
    };
    this.showConfirmationModal = true;
  }

  closeConfirmationModal(): void {
    this.showConfirmationModal = false;
    this.confirmationData = {
      title: '',
      message: '',
      action: '',
      confirmText: 'Confirmar',
      cancelText: 'Cancelar'
    };
  }

  executeConfirmation(): void {
    console.log('Confirmação executada:', this.confirmationData.action);
    alert('✅ Ação confirmada com sucesso!');
    this.closeConfirmationModal();
  }

  // Discount Modal Methods
  openDiscountModal(notification: NotificationItem): void {
    if (notification.metadata) {
      this.discountData = {
        code: notification.metadata.code || 'DESCONTO30',
        percentage: notification.metadata.discount || 30,
        validUntil: notification.metadata.validUntil || '',
        conditions: notification.metadata.conditions || 'Aplicam-se termos e condições'
      };
      this.showDiscountModal = true;
    }
  }

  closeDiscountModal(): void {
    this.showDiscountModal = false;
    this.discountData = {
      code: '',
      percentage: 0,
      validUntil: '',
      conditions: ''
    };
  }

  copyDiscountCode(): void {
    navigator.clipboard.writeText(this.discountData.code);
    alert('📋 Código copiado para a área de transferência!');
  }

  useDiscount(): void {
    console.log('Desconto usado:', this.discountData.code);
    alert(`🎉 Desconto de ${this.discountData.percentage}% aplicado!`);
    this.closeDiscountModal();
  }

  // Gift Modal Methods
  openGiftModal(notification: NotificationItem): void {
    if (notification.metadata) {
      this.giftData = {
        giftName: notification.metadata.gift || 'Tratamento Facial Grátis',
        validUntil: notification.metadata.validUntil || '',
        description: notification.metadata.description || 'Presente especial para clientes fiéis'
      };
      this.showGiftModal = true;
    }
  }

  closeGiftModal(): void {
    this.showGiftModal = false;
    this.giftData = {
      giftName: '',
      validUntil: '',
      description: ''
    };
  }

  scheduleGift(): void {
    console.log('Agendamento de presente:', this.giftData);
    alert('🎁 Agendamento do presente realizado com sucesso!');
    this.closeGiftModal();
  }

  openChat(notification: NotificationItem): void {
    if (notification.metadata?.hairdresser) {
      // Simular abertura do chat
      alert(`💬 Abrindo chat com ${notification.metadata.hairdresser}...`);
      console.log('Abrir chat com:', notification.metadata.hairdresser);
    }
  }

  scheduleNewAppointment(notification: NotificationItem): void {
    this.openGiftModal(notification);
  }

  addToCalendar(notification: NotificationItem): void {
    this.openCalendarModal(notification);
  }

  acceptReschedule(notification: NotificationItem): void {
    this.openConfirmationModal(
      'Aceitar Reagendamento',
      'Deseja aceitar o novo horário proposto pelo cabeleireiro?',
      'accept_reschedule',
      'Aceitar',
      'Cancelar'
    );
  }

  usePromotion(notification: NotificationItem): void {
    this.openDiscountModal(notification);
  }

  viewPromotionDetails(notification: NotificationItem): void {
    this.openDiscountModal(notification);
  }

  setReminder(notification: NotificationItem): void {
    this.openReminderModal(notification);
  }

  getActionDescription(action: string): string {
    const descriptions: { [key: string]: string } = {
      'view': 'Visualizar detalhes completos',
      'reschedule': 'Alterar data e horário',
      'review': 'Avaliar o serviço prestado',
      'reply': 'Responder à mensagem',
      'schedule': 'Agendar novo atendimento',
      'calendar': 'Adicionar ao calendário',
      'accept': 'Aceitar alteração proposta',
      'use': 'Aplicar desconto',
      'details': 'Ver condições do desconto',
      'remind': 'Configurar lembrete'
    };
    return descriptions[action] || 'Executar ação';
  }

  viewNotificationDetails(notification: NotificationItem): void {
    this.openDetailsModal(notification);
  }

  shareNotification(notification: NotificationItem): void {
    if (navigator.share) {
      navigator.share({
        title: notification.title,
        text: notification.message,
        url: window.location.href
      }).catch(() => {
        // Fallback para copiar para clipboard
        navigator.clipboard.writeText(`${notification.title}\n${notification.message}`);
        alert('📋 Conteúdo copiado para a área de transferência!');
      });
    } else {
      // Fallback para copiar para clipboard
      navigator.clipboard.writeText(`${notification.title}\n${notification.message}`);
      alert('📋 Conteúdo copiado para a área de transferência!');
    }
  }

  snoozeNotification(notification: NotificationItem): void {
    this.openReminderModal(notification);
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

  formatNotificationDate(dateStr: string): string {
    if (!dateStr) return '';
    try {
      const date = new Date(dateStr);
      return date.toLocaleDateString('pt-PT');
    } catch (e) {
      return dateStr;
    }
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
    const types: NotificationItem['type'][] = ['appointment', 'promotion', 'reminder'];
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
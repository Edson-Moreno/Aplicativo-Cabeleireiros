import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../data.service';

export interface Notification {
  id: number;
  type: 'hairstyle-request' | 'appointment-reminder' | 'appointment-delay' | 'admin-update' | 'special-time-request';
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  clientName?: string;
  appointmentTime?: string;
  hairstyleName?: string;
  specialRequestId?: number;
  status?: 'pending' | 'confirmed' | 'rejected';
  showFeedback?: boolean;
  feedbackMessage?: string;
}

@Component({
  selector: 'app-notifications',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="notifications-container">
      <div class="notifications-header">
        <h3>Notificações</h3>
        <button class="btn-clear" (click)="clearAll()" *ngIf="notifications.length > 0">
          Limpar todas
        </button>
      </div>
      
      <div class="notifications-list">
        <div *ngIf="notifications.length === 0" class="empty-state">
          <p>Nenhuma notificação</p>
        </div>
        
        <div *ngFor="let notification of notifications" 
             class="notification-item" 
             [class.unread]="!notification.read"
             [class.has-actions]="notification.type === 'special-time-request' && notification.status === 'pending'"
             (click)="markAsRead(notification.id)">
          
          <div class="notification-icon">
            <span [ngSwitch]="notification.type">
              <span *ngSwitchCase="'hairstyle-request'">✂️</span>
              <span *ngSwitchCase="'appointment-reminder'">⏰</span>
              <span *ngSwitchCase="'appointment-delay'">⚠️</span>
              <span *ngSwitchCase="'admin-update'">👤</span>
              <span *ngSwitchCase="'special-time-request'">⏱️</span>
              <span *ngSwitchDefault>📢</span>
            </span>
          </div>
          
          <div class="notification-content">
            <h4>{{ notification.title }}</h4>
            <p>{{ notification.message }}</p>
            
            <div *ngIf="notification.clientName" class="notification-details">
              <small><strong>Cliente:</strong> {{ notification.clientName }}</small>
            </div>
            
            <div *ngIf="notification.appointmentTime" class="notification-details">
              <small><strong>Horário:</strong> {{ notification.appointmentTime }}</small>
            </div>
            
            <div *ngIf="notification.hairstyleName" class="notification-details">
              <small><strong>Penteado:</strong> {{ notification.hairstyleName }}</small>
            </div>

            <div *ngIf="notification.status" class="notification-status-badge">
              <span [class]="'status-' + notification.status">
                {{ getStatusText(notification.status) }}
              </span>
            </div>
            
            <small class="notification-time">{{ notification.timestamp | date:'dd/MM/yyyy HH:mm' }}</small>

            <!-- Ações para solicitação de horário especial -->
            <div *ngIf="notification.type === 'special-time-request' && notification.status === 'pending'"
                 class="notification-actions">
              <button class="btn-confirm" (click)="confirmSpecialRequest(notification, $event)">
                ✅ Confirmar
              </button>
              <button class="btn-reject" (click)="rejectSpecialRequest(notification, $event)">
                ❌ Rejeitar
              </button>
              <button class="btn-feedback" (click)="requestFeedback(notification, $event)">
                💬 Feedback
              </button>
            </div>

            <!-- Ações rápidas para outros tipos de notificação -->
            <div *ngIf="notification.type !== 'special-time-request'" class="notification-quick-actions">
              <button class="btn-navigate" (click)="navigateToRelatedPage(notification, $event)">
                <span *ngSwitch="notification.type">
                  <span *ngSwitchCase="'appointment-reminder'">📅 Ver Agendamento</span>
                  <span *ngSwitchCase="'appointment-delay'">⚠️ Ver Detalhes</span>
                  <span *ngSwitchCase="'hairstyle-request'">✂️ Ver Solicitação</span>
                  <span *ngSwitchCase="'admin-update'">👤 Ver Perfil</span>
                  <span *ngSwitchDefault>🔗 Ver Detalhes</span>
                </span>
              </button>
              <button class="btn-mark-read" *ngIf="!notification.read" (click)="markAsRead(notification.id); $event.stopPropagation()">
                ✓ Marcar como lida
              </button>
            </div>

            <!-- Área de feedback -->
            <div *ngIf="notification.showFeedback" class="feedback-area">
              <textarea 
                [(ngModel)]="notification.feedbackMessage" 
                placeholder="Digite sua mensagem de feedback..."
                rows="3"
                class="feedback-input">
              </textarea>
              <div class="feedback-actions">
                <button class="btn-send" (click)="sendFeedback(notification, $event)">
                  Enviar
                </button>
                <button class="btn-cancel" (click)="cancelFeedback(notification, $event)">
                  Cancelar
                </button>
              </div>
            </div>
          </div>
          
          <button class="btn-delete" (click)="deleteNotification(notification.id); $event.stopPropagation()">
            ×
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .notifications-container {
      background: white;
      border-radius: 8px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      width: 400px;
      max-height: 500px;
      overflow-y: auto;
    }

    .notifications-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border-bottom: 1px solid #e9ecef;
      background: #f8f9fa;
      border-radius: 8px 8px 0 0;
    }

    .notifications-header h3 {
      margin: 0;
      color: #2c3e50;
    }

    .btn-clear {
      background: #dc3545;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      cursor: pointer;
      font-size: 0.8rem;
    }

    .btn-clear:hover {
      background: #c82333;
    }

    .notifications-list {
      padding: 0;
    }

    .notification-item {
      display: flex;
      align-items: flex-start;
      padding: 1rem;
      border-bottom: 1px solid #e9ecef;
      cursor: pointer;
      transition: background-color 0.2s;
      position: relative;
    }

    .notification-item:hover {
      background-color: #f8f9fa;
    }

    .notification-item.unread {
      background-color: #e3f2fd;
    }

    .notification-item.unread:hover {
      background-color: #d1e7ff;
    }

    .notification-item.has-actions {
      padding-bottom: 1.5rem;
    }

    .notification-icon {
      font-size: 1.5rem;
      margin-right: 1rem;
      flex-shrink: 0;
    }

    .notification-content {
      flex: 1;
      min-width: 0;
    }

    .notification-content h4 {
      margin: 0 0 0.5rem 0;
      color: #2c3e50;
      font-size: 0.9rem;
    }

    .notification-content p {
      margin: 0 0 0.5rem 0;
      color: #6c757d;
      font-size: 0.8rem;
      line-height: 1.4;
    }

    .notification-details {
      margin-bottom: 0.5rem;
    }

    .notification-details small {
      color: #6c757d;
      font-size: 0.75rem;
    }

    .notification-status-badge {
      margin-bottom: 0.5rem;
    }

    .notification-status-badge span {
      padding: 0.2rem 0.5rem;
      border-radius: 12px;
      font-size: 0.7rem;
      font-weight: 500;
    }

    .status-pending {
      background-color: #fff3cd;
      color: #856404;
    }

    .status-confirmed {
      background-color: #d4edda;
      color: #155724;
    }

    .status-rejected {
      background-color: #f8d7da;
      color: #721c24;
    }

    .notification-time {
      color: #999;
      font-size: 0.7rem;
      display: block;
      margin-top: 0.5rem;
    }

    .notification-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.8rem;
      flex-wrap: wrap;
    }

    .notification-actions button {
      padding: 0.3rem 0.6rem;
      border: none;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .btn-confirm {
      background-color: #28a745;
      color: white;
    }

    .btn-confirm:hover {
      background-color: #218838;
    }

    .btn-reject {
      background-color: #dc3545;
      color: white;
    }

    .btn-reject:hover {
      background-color: #c82333;
    }

    .btn-feedback {
      background-color: #17a2b8;
      color: white;
    }

    .btn-feedback:hover {
      background-color: #138496;
    }

    .feedback-area {
      margin-top: 0.8rem;
      padding: 0.8rem;
      background-color: #f8f9fa;
      border-radius: 4px;
      border: 1px solid #e9ecef;
    }

    .feedback-input {
      width: 100%;
      border: 1px solid #ced4da;
      border-radius: 4px;
      padding: 0.5rem;
      font-size: 0.8rem;
      resize: vertical;
      margin-bottom: 0.5rem;
    }

    .feedback-input:focus {
      outline: none;
      border-color: #80bdff;
      box-shadow: 0 0 0 0.2rem rgba(0, 123, 255, 0.25);
    }

    .feedback-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    .btn-send {
      background-color: #28a745;
      color: white;
      border: none;
      padding: 0.3rem 0.8rem;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
    }

    .btn-send:hover {
      background-color: #218838;
    }

    .btn-cancel {
      background-color: #6c757d;
      color: white;
      border: none;
      padding: 0.3rem 0.8rem;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
    }

    .btn-cancel:hover {
      background-color: #5a6268;
    }

    .btn-delete {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: #999;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      flex-shrink: 0;
      margin-left: 0.5rem;
    }

    .btn-delete:hover {
      background: #f8f9fa;
      color: #dc3545;
    }

    .empty-state {
      text-align: center;
      padding: 2rem;
      color: #6c757d;
    }

    /* Quick Actions Styles */
    .notification-quick-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 0.8rem;
      flex-wrap: wrap;
      align-items: center;
    }

    .btn-navigate {
      background-color: #007bff;
      color: white;
      border: none;
      padding: 0.3rem 0.6rem;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
      transition: background-color 0.2s;
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .btn-navigate:hover {
      background-color: #0056b3;
    }

    .btn-mark-read {
      background-color: #28a745;
      color: white;
      border: none;
      padding: 0.3rem 0.6rem;
      border-radius: 4px;
      font-size: 0.75rem;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .btn-mark-read:hover {
      background-color: #218838;
    }
  `]
})
export class NotificationsComponent {
  @Input() notifications: Notification[] = [];
  @Output() notificationAction = new EventEmitter<any>();

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.dataService.notifications$.subscribe(notifications => {
      this.notifications = notifications;
    });
  }

  markAsRead(id: number) {
    this.dataService.markNotificationAsRead(id);
  }

  deleteNotification(id: number) {
    this.dataService.deleteNotification(id);
  }

  clearAll() {
    this.notifications.forEach(notification => {
      this.dataService.deleteNotification(notification.id);
    });
  }

  getStatusText(status: string): string {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'confirmed': return 'Confirmado';
      case 'rejected': return 'Rejeitado';
      default: return status;
    }
  }

  confirmSpecialRequest(notification: Notification, event: Event) {
    event.stopPropagation();
    notification.status = 'confirmed';
    this.markAsRead(notification.id);

    // Sincronizar com DataService
    this.dataService.handleSpecialRequestAction(notification.id, 'confirm', {
      date: new Date().toISOString().split('T')[0],
      price: 500,
      notes: 'Horário especial confirmado via notificação'
    });

    this.notificationAction.emit({
      type: 'confirm',
      notification: notification,
      message: 'Horário especial confirmado com sucesso!'
    });
  }

  rejectSpecialRequest(notification: Notification, event: Event) {
    event.stopPropagation();
    notification.status = 'rejected';
    this.markAsRead(notification.id);

    // Sincronizar com DataService
    this.dataService.handleSpecialRequestAction(notification.id, 'reject');

    this.notificationAction.emit({
      type: 'reject',
      notification: notification,
      message: 'Horário especial rejeitado.'
    });
  }

  requestFeedback(notification: Notification, event: Event) {
    event.stopPropagation();
    notification.showFeedback = true;
  }

  sendFeedback(notification: Notification, event: Event) {
    event.stopPropagation();
    
    this.notificationAction.emit({
      type: 'feedback',
      notification: notification,
      message: notification.feedbackMessage,
      feedback: notification.feedbackMessage
    });
    
    notification.showFeedback = false;
    delete notification.feedbackMessage;
  }

  cancelFeedback(notification: Notification, event: Event) {
    event.stopPropagation();
    notification.showFeedback = false;
    delete notification.feedbackMessage;
  }

  getUnreadCount(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  navigateToRelatedPage(notification: Notification, event: Event) {
    event.stopPropagation();
    this.markAsRead(notification.id);

    let navigationTarget = '';

    switch (notification.type) {
      case 'appointment-reminder':
      case 'appointment-delay':
        navigationTarget = 'appointments';
        break;
      case 'hairstyle-request':
        navigationTarget = 'hairstyles';
        break;
      case 'admin-update':
        navigationTarget = 'profile';
        break;
      case 'special-time-request':
        navigationTarget = 'special-requests';
        break;
      default:
        navigationTarget = 'dashboard';
    }

    this.notificationAction.emit({
      type: 'navigate',
      notification: notification,
      target: navigationTarget,
      message: `Navegando para ${navigationTarget}`
    });
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-special-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="special-requests">
      <h2>Solicitações de Horários Especiais</h2>

      <!-- Estatísticas Rápidas -->
      <fieldset class="stats-section">
        <legend>
          <i class="fas fa-chart-line"></i>
          Estatísticas Rápidas
        </legend>
        <p class="description">Acompanhe o status das suas solicitações especiais.</p>

        <div class="stats-grid">
          <div class="stat-card primary">
            <div class="stat-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getPendingRequests() }}</h3>
              <p>Pendentes</p>
              <span class="stat-trend">Aguardando resposta</span>
            </div>
          </div>

          <div class="stat-card success">
            <div class="stat-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getConfirmedRequests() }}</h3>
              <p>Confirmadas</p>
              <span class="stat-trend">Agendadas</span>
            </div>
          </div>

          <div class="stat-card danger">
            <div class="stat-icon">
              <i class="fas fa-times-circle"></i>
            </div>
            <div class="stat-content">
              <h3>{{ getRejectedRequests() }}</h3>
              <p>Rejeitadas</p>
              <span class="stat-trend">Este mês</span>
            </div>
          </div>

          <div class="stat-card revenue">
            <div class="stat-icon">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="stat-content">
              <h3>CVE {{ getTotalRevenue() }}</h3>
              <p>Receita Estimada</p>
              <span class="stat-trend">Solicitações confirmadas</span>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Lista de Solicitações -->
      <fieldset class="requests-section">
        <legend>
          <i class="fas fa-list"></i>
          Solicitações
        </legend>
        <p class="description">Gerencie todas as solicitações de horários especiais dos seus clientes.</p>

        <div *ngIf="specialRequests.length === 0" class="empty-state">
          <div class="empty-state-content">
            <i class="fas fa-calendar-times"></i>
            <h4>Nenhuma solicitação especial</h4>
            <p>As solicitações de horários fora do expediente aparecerão aqui.</p>
          </div>
        </div>

        <div *ngIf="specialRequests.length > 0" class="requests-grid">
          <div *ngFor="let request of specialRequests; let i = index"
               class="request-card"
               [class]="request.status">
            <div class="request-header">
              <div class="client-info">
                <h4>{{ request.clientName }}</h4>
                <span class="request-date">{{ formatDate(request.requestedDate) }}</span>
              </div>
              <div class="status-badge" [class]="request.status">
                <i class="fas" [class]="getStatusIcon(request.status)"></i>
                {{ getStatusText(request.status) }}
              </div>
            </div>

            <div class="request-content">
              <div class="service-info">
                <div class="service-name">
                  <i class="fas fa-cut"></i>
                  {{ request.hairstyleName }}
                </div>
                <div class="service-time">
                  <i class="fas fa-clock"></i>
                  {{ request.requestedTime }}
                  <span class="duration">({{ getServiceDuration(request) }}min)</span>
                </div>
              </div>

              <div class="request-details">
                <div class="detail-item" *ngIf="request.estimatedPrice">
                  <i class="fas fa-dollar-sign"></i>
                  <span>CVE {{ request.estimatedPrice }}</span>
                </div>
                <div class="detail-item" *ngIf="request.clientNotes">
                  <i class="fas fa-sticky-note"></i>
                  <span>{{ request.clientNotes }}</span>
                </div>
              </div>
            </div>

            <div class="request-actions" *ngIf="request.status === 'pending'">
              <button (click)="confirmRequest(request)"
                     class="btn-action btn-confirm"
                     title="Confirmar solicitação">
                <i class="fas fa-check"></i>
                Confirmar
              </button>

              <button (click)="rejectRequest(request)"
                     class="btn-action btn-reject"
                     title="Rejeitar solicitação">
                <i class="fas fa-times"></i>
                Rejeitar
              </button>

              <button (click)="requestFeedback(request)"
                     class="btn-action btn-feedback"
                     title="Solicitar mais informações">
                <i class="fas fa-comment"></i>
                Feedback
              </button>
            </div>

            <div class="feedback-area" *ngIf="request.showFeedback">
              <div class="feedback-header">
                <i class="fas fa-reply"></i>
                <span>Enviar mensagem para o cliente</span>
              </div>
              <textarea
                [(ngModel)]="request.feedbackMessage"
                placeholder="Digite sua mensagem para o cliente..."
                rows="3"
                class="feedback-input">
              </textarea>
              <div class="feedback-actions">
                <button class="btn-send" (click)="sendFeedback(request)">
                  <i class="fas fa-paper-plane"></i>
                  Enviar
                </button>
                <button class="btn-cancel" (click)="cancelFeedback(request)">
                  <i class="fas fa-times"></i>
                  Cancelar
                </button>
              </div>
            </div>

            <div class="request-history" *ngIf="request.history && request.history.length > 0">
              <div class="history-header">
                <i class="fas fa-history"></i>
                <span>Histórico da Solicitação</span>
              </div>
              <div class="history-list">
                <div *ngFor="let event of request.history" class="history-item">
                  <div class="history-content">
                    <span class="event-type">{{ event.type }}</span>
                    <span class="event-message">{{ event.message }}</span>
                  </div>
                  <small class="event-time">{{ formatDateTime(event.timestamp) }}</small>
                </div>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Modal de Confirmação -->
      <div *ngIf="showConfirmModal" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-check-circle"></i>
              Confirmar Solicitação
            </h3>
            <button type="button" (click)="closeConfirmModal()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-content">
            <div class="confirm-details">
              <div class="confirm-item">
                <strong>Cliente:</strong> {{ selectedRequest?.clientName }}
              </div>
              <div class="confirm-item">
                <strong>Serviço:</strong> {{ selectedRequest?.hairstyleName }}
              </div>
              <div class="confirm-item">
                <strong>Data e Hora:</strong> {{ formatDate(selectedRequest?.requestedDate) }} às {{ selectedRequest?.requestedTime }}
              </div>
              <div class="confirm-item">
                <strong>Preço:</strong> CVE {{ selectedRequest?.estimatedPrice }}
              </div>
            </div>

            <div class="confirm-notice">
              <i class="fas fa-info-circle"></i>
              <p>Ao confirmar, esta solicitação será automaticamente adicionada aos seus agendamentos.</p>
            </div>
          </div>

          <div class="modal-actions">
            <button type="button" (click)="confirmRequestFinal()" class="btn-primary">
              <i class="fas fa-check"></i>
              Confirmar Solicitação
            </button>
            <button type="button" (click)="closeConfirmModal()" class="btn-secondary">
              <i class="fas fa-times"></i>
              Cancelar
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .special-requests {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(37, 99, 235, 0.3);
      color: #1f2937;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    h2 {
      margin-bottom: 2rem;
      color: #1e40af;
      text-align: center;
      font-weight: 700;
      font-size: 2rem;
    }

    fieldset {
      border: none;
      border-radius: 12px;
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
      background: white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    legend {
      font-weight: 700;
      color: #2563eb;
      padding: 0 0.5rem;
      font-size: 1.25rem;
      margin-bottom: 1rem;
      border-bottom: 2px solid var(--primary-color, #2563eb);
      display: inline-block;
    }

    legend i {
      color: var(--primary-color, #2563eb);
      font-size: 1.25rem;
      margin-right: 0.5rem;
    }

    .description {
      color: #4b5563;
      font-size: 1rem;
      margin-bottom: 1.5rem;
      font-style: normal;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1.5rem;
    }

    .stat-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .stat-card.primary {
      border: 2px solid var(--primary-color, #3b82f6);
    }

    .stat-card.success {
      border: 2px solid #10b981;
    }

    .stat-card.danger {
      border: 2px solid #ef4444;
    }

    .stat-card.revenue {
      border: 2px solid #8b5cf6;
    }

    .stat-icon {
      font-size: 2rem;
      color: var(--primary-color, #2563eb);
      margin-bottom: 1rem;
    }

    .stat-card.primary .stat-icon {
      color: #3b82f6;
    }

    .stat-card.success .stat-icon {
      color: #10b981;
    }

    .stat-card.danger .stat-icon {
      color: #ef4444;
    }

    .stat-card.revenue .stat-icon {
      color: #8b5cf6;
    }

    .stat-content h3 {
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
      color: #1e40af;
    }

    .stat-content p {
      margin: 0.25rem 0 0.5rem 0;
      font-weight: 600;
      color: #374151;
    }

    .stat-trend {
      font-size: 0.8rem;
      color: #6b7280;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .requests-section {
      margin-top: 2rem;
    }

    .requests-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .request-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .request-card.pending {
      border-left: 4px solid #f59e0b;
    }

    .request-card.confirmed {
      border-left: 4px solid var(--primary-color, #3b82f6);
    }

    .request-card.rejected {
      border-left: 4px solid #ef4444;
    }

    .request-card.completed {
      border-left: 4px solid #10b981;
    }

    .request-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .client-info h4 {
      margin: 0;
      color: #1e40af;
    }

    .request-date {
      font-size: 0.9rem;
      color: #6b7280;
    }

    .status-badge {
      padding: 0.3rem 0.8rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
      display: flex;
      align-items: center;
      gap: 0.3rem;
    }

    .pending {
      background-color: #fff3cd;
      color: #856404;
    }

    .confirmed {
      background-color: #d4edda;
      color: #155724;
    }

    .rejected {
      background-color: #f8d7da;
      color: #721c24;
    }

    .completed {
      background-color: #d1fae5;
      color: #065f46;
    }

    .request-content {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .service-info {
      display: flex;
      gap: 1rem;
      font-weight: 600;
      color: #374151;
    }

    .service-name, .service-time {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .request-details {
      font-size: 0.9rem;
      color: #4b5563;
    }

    .detail-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.25rem;
    }

    .detail-item i {
      color: #9ca3af;
    }

    .request-actions {
      display: flex;
      gap: 0.5rem;
      flex-wrap: wrap;
    }

    .btn-action {
      background: none;
      border: 2px solid transparent;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin: 0.25rem 0;
    }

    .btn-confirm {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border-color: #10b981;
    }

    .btn-confirm:hover {
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      border-color: #059669;
    }

    .btn-reject {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      border-color: #ef4444;
    }

    .btn-reject:hover {
      background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
      border-color: #dc2626;
    }

    .btn-feedback {
      background: var(--primary-color, #3b82f6);
      color: white;
      border-color: var(--primary-color, #3b82f6);
    }

    .btn-feedback:hover {
      background: var(--primary-color, #2563eb);
      border-color: var(--primary-color, #2563eb);
    }

    .feedback-area {
      margin-top: 1rem;
      padding: 1rem;
      background-color: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;
    }

    .feedback-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      color: #2563eb;
      font-weight: 700;
    }

    .feedback-input {
      width: 100%;
      border: 1px solid #ced4da;
      border-radius: 8px;
      padding: 0.5rem;
      font-size: 0.9rem;
      resize: vertical;
      margin-bottom: 0.5rem;
    }

    .feedback-actions {
      display: flex;
      gap: 0.5rem;
      justify-content: flex-end;
    }

    .btn-send {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }

    .btn-send:hover {
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
    }

    .btn-cancel {
      background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      cursor: pointer;
      font-weight: 600;
    }

    .btn-cancel:hover {
      background: linear-gradient(135deg, #4b5563 0%, #374151 100%);
    }

    .request-history {
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #e9ecef;
    }

    .history-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 0.5rem;
      color: #2563eb;
      font-weight: 700;
    }

    .history-list {
      max-height: 200px;
      overflow-y: auto;
    }

    .history-item {
      padding: 0.5rem;
      margin-bottom: 0.5rem;
      background-color: #f8f9fa;
      border-radius: 8px;
      font-size: 0.85rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .history-content {
      display: flex;
      gap: 0.5rem;
      align-items: center;
    }

    .event-type {
      font-weight: 600;
      color: #1e40af;
    }

    .event-message {
      color: #4b5563;
    }

    .event-time {
      color: #6b7280;
      font-size: 0.75rem;
      font-style: italic;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      max-width: 600px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .modal-header h3 {
      margin: 0;
      color: #1e40af;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 1.5rem;
      color: #6b7280;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .btn-close:hover {
      background: #f3f4f6;
      color: #ef4444;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 2px solid #e5e7eb;
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      border: none;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
    }

    .btn-secondary {
      background: white;
      color: #6b7280;
      border: 2px solid #e5e7eb;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-secondary:hover {
      background: #f9fafb;
      border-color: #d1d5db;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .special-requests {
        padding: 1rem;
        max-width: 100%;
      }

      fieldset {
        padding: 1rem;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .requests-grid {
        grid-template-columns: 1fr;
      }

      .request-card {
        padding: 1rem;
      }

      .request-header {
        flex-direction: column;
        gap: 0.5rem;
        align-items: flex-start;
      }

      .request-content {
        gap: 0.5rem;
      }

      .request-actions {
        flex-direction: column;
      }

      .modal {
        width: 95%;
        padding: 1.5rem;
      }

      .modal-actions {
        flex-direction: column;
      }

      .btn-primary, .btn-secondary {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class SpecialRequestsComponent implements OnInit {
  specialRequests: any[] = [];
  showConfirmModal = false;
  selectedRequest: any = null;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    // Usar as notificações existentes como solicitações
    this.dataService.notifications$.subscribe(notifications => {
      this.specialRequests = notifications
        .filter(n => n.type === 'special-time-request')
        .map(notification => ({
          ...notification,
          requestedDate: '2024-09-03', // Data base para consistência
          requestedTime: notification.appointmentTime, // Usar o horário real da notificação
          estimatedPrice: 500, // Preço exemplo
          clientNotes: 'Cliente solicitou horário após o expediente',
          history: [
            {
              type: 'Solicitação',
              message: 'Cliente solicitou horário especial',
              timestamp: notification.timestamp
            }
          ],
          status: 'pending',
          showFeedback: false
        }));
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

  getStatusIcon(status: string): string {
    const icons: {[key: string]: string} = {
      'pending': 'fa-hourglass-start',
      'confirmed': 'fa-check-circle',
      'rejected': 'fa-times-circle',
      'completed': 'fa-check-double'
    };
    return icons[status] || 'fa-question-circle';
  }

  getServiceDuration(request: any): number {
    // Assuming hairstyles data is available in dataService
    const hairstyles = this.dataService.getHairstyles();
    const found = hairstyles.find(h => h.name === request.hairstyleName);
    return found ? found.duration : 60;
  }

  getPendingRequests(): number {
    return this.specialRequests.filter(r => r.status === 'pending').length;
  }

  getConfirmedRequests(): number {
    return this.specialRequests.filter(r => r.status === 'confirmed').length;
  }

  getRejectedRequests(): number {
    return this.specialRequests.filter(r => r.status === 'rejected').length;
  }

  getTotalRevenue(): number {
    return this.specialRequests
      .filter(r => r.status === 'confirmed')
      .reduce((sum, r) => sum + (r.estimatedPrice || 0), 0);
  }

  confirmRequest(request: any) {
    this.selectedRequest = request;
    this.showConfirmModal = true;
  }

  confirmRequestFinal() {
    if (!this.selectedRequest) return;

    this.selectedRequest.status = 'confirmed';
    this.selectedRequest.history.push({
      type: 'Confirmação',
      message: 'Solicitação confirmada pelo cabeleireiro',
      timestamp: new Date()
    });

    this.dataService.addAppointment({
      clientName: this.selectedRequest.clientName,
      service: this.selectedRequest.hairstyleName,
      date: this.selectedRequest.requestedDate,
      time: this.selectedRequest.requestedTime,
      price: this.selectedRequest.estimatedPrice,
      status: 'confirmed',
      isSpecial: true,
      notes: this.selectedRequest.clientNotes
    });

    this.showConfirmModal = false;
    this.selectedRequest = null;
    alert('✅ Solicitação confirmada e adicionada aos agendamentos!');
  }

  closeConfirmModal() {
    this.showConfirmModal = false;
    this.selectedRequest = null;
  }

  rejectRequest(request: any) {
    request.status = 'rejected';
    request.history.push({
      type: 'Rejeição',
      message: 'Solicitação rejeitada pelo cabeleireiro',
      timestamp: new Date()
    });
    alert('❌ Solicitação rejeitada!');
  }

  requestFeedback(request: any) {
    request.showFeedback = true;
  }

  sendFeedback(request: any) {
    if (!request.feedbackMessage || request.feedbackMessage.trim() === '') {
      alert('Por favor, digite uma mensagem para enviar.');
      return;
    }
    request.history.push({
      type: 'Feedback',
      message: `Feedback enviado: ${request.feedbackMessage}`,
      timestamp: new Date()
    });
    request.showFeedback = false;
    request.feedbackMessage = '';
    alert('💬 Feedback enviado com sucesso!');
  }

  cancelFeedback(request: any) {
    request.showFeedback = false;
    request.feedbackMessage = '';
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-PT');
  }

  formatDateTime(dateTime: string | Date): string {
    const date = new Date(dateTime);
    return date.toLocaleString('pt-PT', { hour12: false });
  }
}

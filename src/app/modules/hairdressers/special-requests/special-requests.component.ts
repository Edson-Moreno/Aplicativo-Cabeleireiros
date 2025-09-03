import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-special-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="special-requests">
      <h2>Centro de Solicitações Especiais</h2>

      <!-- Sistema de Abas -->
      <div class="requests-tabs">
        <button
          class="tab-button"
          [class.active]="activeTab === 'time'"
          (click)="setActiveTab('time')">
          <i class="fas fa-clock"></i>
          <span>Horários Especiais</span>
          <span class="tab-count">{{ getTimeRequestsCount() }}</span>
        </button>

        <button
          class="tab-button"
          [class.active]="activeTab === 'hairstyle'"
          (click)="setActiveTab('hairstyle')">
          <i class="fas fa-cut"></i>
          <span>Penteados Especiais</span>
          <span class="tab-count">{{ getHairstyleRequestsCount() }}</span>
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

      <!-- Conteúdo das Abas -->
      <div class="tab-content">
        <!-- Aba de Horários Especiais -->
        <div *ngIf="activeTab === 'time'" class="tab-pane">
          <fieldset class="requests-section">
            <legend>
              <i class="fas fa-clock"></i>
              Solicitações de Horários
            </legend>
            <p class="description">Gerencie solicitações de horários fora do expediente normal.</p>

            <div *ngIf="specialRequests.length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-calendar-times"></i>
                <h4>Nenhuma solicitação de horário</h4>
                <p>As solicitações de horários especiais aparecerão aqui.</p>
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
        </div>

        <!-- Aba de Penteados Especiais -->
        <div *ngIf="activeTab === 'hairstyle'" class="tab-pane">
          <fieldset class="requests-section">
            <legend>
              <i class="fas fa-cut"></i>
              Solicitações de Penteados
            </legend>
            <p class="description">Visualize solicitações de penteados especiais com imagens dos clientes.</p>

            <div *ngIf="hairstyleRequests.length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-cut"></i>
                <h4>Nenhuma solicitação de penteado</h4>
                <p>As solicitações de penteados especiais aparecerão aqui.</p>
              </div>
            </div>

            <div *ngIf="hairstyleRequests.length > 0" class="requests-grid">
              <div *ngFor="let request of hairstyleRequests; let i = index"
                   class="request-card hairstyle-card"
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

                <!-- Imagem do Penteado -->
                <div class="hairstyle-image-container">
                  <img [src]="request.hairstyleImage"
                       [alt]="request.hairstyleName"
                       class="hairstyle-image"
                       (click)="openImageModal(request.hairstyleImage)">
                  <div class="image-overlay">
                    <button class="btn-view-image" (click)="openImageModal(request.hairstyleImage)">
                      <i class="fas fa-eye"></i>
                      Ver Imagem
                    </button>
                  </div>
                </div>

                <div class="request-content">
                  <div class="service-info">
                    <div class="service-name">
                      <i class="fas fa-cut"></i>
                      {{ request.hairstyleName }}
                    </div>
                    <div class="service-price">
                      <i class="fas fa-dollar-sign"></i>
                      CVE {{ request.estimatedPrice }}
                    </div>
                  </div>

                  <div class="request-details">
                    <div class="detail-item" *ngIf="request.clientNotes">
                      <i class="fas fa-sticky-note"></i>
                      <span>{{ request.clientNotes }}</span>
                    </div>
                  </div>
                </div>

                <div class="request-actions" *ngIf="request.status === 'pending'">
                  <button (click)="confirmHairstyleRequest(request)"
                         class="btn-action btn-confirm"
                         title="Confirmar solicitação">
                    <i class="fas fa-check"></i>
                    Confirmar
                  </button>

                  <button (click)="rejectHairstyleRequest(request)"
                         class="btn-action btn-reject"
                         title="Rejeitar solicitação">
                    <i class="fas fa-times"></i>
                    Rejeitar
                  </button>

                  <button (click)="requestHairstyleFeedback(request)"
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
                    <button class="btn-send" (click)="sendHairstyleFeedback(request)">
                      <i class="fas fa-paper-plane"></i>
                      Enviar
                    </button>
                    <button class="btn-cancel" (click)="cancelHairstyleFeedback(request)">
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
        </div>
      </div>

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

      <!-- Modal de Visualização de Imagem -->
      <div *ngIf="showImageModal" class="modal-overlay" (click)="closeImageModal()">
        <div class="image-modal" (click)="$event.stopPropagation()">
          <div class="image-modal-header">
            <h3>
              <i class="fas fa-image"></i>
              Visualizar Penteado
            </h3>
            <button type="button" (click)="closeImageModal()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="image-modal-content">
            <img [src]="selectedImage" [alt]="'Penteado solicitado'" class="modal-image">
          </div>

          <div class="image-modal-actions">
            <button type="button" (click)="closeImageModal()" class="btn-secondary">
              <i class="fas fa-times"></i>
              Fechar
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styleUrls: ['./special-requests.component.scss']
})
export class SpecialRequestsComponent implements OnInit {
  specialRequests: any[] = [];
  hairstyleRequests: any[] = [];
  showConfirmModal = false;
  selectedRequest: any = null;
  activeTab: string = 'time';
  showImageModal = false;
  selectedImage: string = '';

  constructor(private dataService: DataService, private router: Router) {}

  ngOnInit() {
    // Carregar solicitações de horário
    this.dataService.notifications$.subscribe(notifications => {
      this.specialRequests = notifications
        .filter(n => n.type === 'special-time-request')
        .map(notification => ({
          ...notification,
          requestedDate: new Date().toISOString().split('T')[0], // Data atual
          requestedTime: notification.appointmentTime,
          estimatedPrice: 500,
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

    // Carregar solicitações de penteados especiais (dados mock)
    this.loadHairstyleRequests();
  }

  // Carregar dados mock para solicitações de penteados especiais
  loadHairstyleRequests() {
    this.hairstyleRequests = [
      {
        id: 1,
        clientName: 'Ana Silva',
        hairstyleName: 'Tranças Africanas',
        hairstyleImage: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        requestedDate: new Date().toISOString().split('T')[0],
        estimatedPrice: 800,
        clientNotes: 'Gostaria de tranças africanas com padrão personalizado',
        status: 'pending',
        showFeedback: false,
        history: [
          {
            type: 'Solicitação',
            message: 'Cliente solicitou penteado especial',
            timestamp: new Date()
          }
        ]
      },
      {
        id: 2,
        clientName: 'Maria Santos',
        hairstyleName: 'Ondas Hollywood',
        hairstyleImage: 'https://images.unsplash.com/photo-1605497787865-93dd15b4cd05?w=400&h=400&fit=crop',
        requestedDate: new Date(Date.now() + 86400000).toISOString().split('T')[0], // Amanhã
        estimatedPrice: 600,
        clientNotes: 'Quero ondas hollywood com volume extra',
        status: 'confirmed',
        showFeedback: false,
        history: [
          {
            type: 'Solicitação',
            message: 'Cliente solicitou penteado especial',
            timestamp: new Date()
          },
          {
            type: 'Confirmação',
            message: 'Solicitação confirmada pelo cabeleireiro',
            timestamp: new Date()
          }
        ]
      },
      {
        id: 3,
        clientName: 'Carla Oliveira',
        hairstyleName: 'Coloração Ombre',
        hairstyleImage: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=400&fit=crop',
        requestedDate: new Date(Date.now() + 172800000).toISOString().split('T')[0], // Depois de amanhã
        estimatedPrice: 1200,
        clientNotes: 'Coloração ombre com tons de caramelo e mel',
        status: 'pending',
        showFeedback: false,
        history: [
          {
            type: 'Solicitação',
            message: 'Cliente solicitou penteado especial',
            timestamp: new Date()
          }
        ]
      }
    ];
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
    const timeRequests = this.specialRequests.filter(r => r.status === 'pending').length;
    const hairstyleRequests = this.hairstyleRequests.filter(r => r.status === 'pending').length;
    return timeRequests + hairstyleRequests;
  }

  getConfirmedRequests(): number {
    const timeRequests = this.specialRequests.filter(r => r.status === 'confirmed').length;
    const hairstyleRequests = this.hairstyleRequests.filter(r => r.status === 'confirmed').length;
    return timeRequests + hairstyleRequests;
  }

  getRejectedRequests(): number {
    const timeRequests = this.specialRequests.filter(r => r.status === 'rejected').length;
    const hairstyleRequests = this.hairstyleRequests.filter(r => r.status === 'rejected').length;
    return timeRequests + hairstyleRequests;
  }

  getTotalRevenue(): number {
    const timeRevenue = this.specialRequests
      .filter(r => r.status === 'confirmed')
      .reduce((sum, r) => sum + (r.estimatedPrice || 0), 0);

    const hairstyleRevenue = this.hairstyleRequests
      .filter(r => r.status === 'confirmed')
      .reduce((sum, r) => sum + (r.estimatedPrice || 0), 0);

    return timeRevenue + hairstyleRevenue;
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
    const message = (request.feedbackMessage || '').trim();
    if (!message) {
      alert('Por favor, digite uma mensagem para enviar.');
      return;
    }

    // Registrar histórico local
    request.history.push({
      type: 'Feedback',
      message: `Feedback enviado: ${message}`,
      timestamp: new Date()
    });

    // Vincular ao chat do cliente
    const participant = { id: `client-${request.clientName}`, name: request.clientName, role: 'client' } as const;
    const conv = this.dataService.getOrCreateConversationWith(participant);
    const subject = `Solicitação de Horário Especial${request.requestedDate ? ` (${this.formatDate(request.requestedDate)}${request.requestedTime ? ' ' + request.requestedTime : ''})` : ''}`;

    // Enviar assunto se conversa estiver vazia
    const isEmpty = !conv.conversation || conv.conversation.length === 0;
    if (isEmpty) {
      this.dataService.sendChatMessage(conv.id, `[Assunto] ${subject}`);
    }
    this.dataService.sendChatMessage(conv.id, message);

    // Abrir chat focado no cliente
    this.dataService.setChatTarget({ id: participant.id, name: participant.name, role: participant.role });
    this.router.navigateByUrl('/hairdressers/chat');

    // Fechar editor local
    request.showFeedback = false;
    request.feedbackMessage = '';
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

  // Tab system methods
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  getTabIcon(tab: string): string {
    const icons: {[key: string]: string} = {
      'time': 'fa-clock',
      'hairstyle': 'fa-cut'
    };
    return icons[tab] || 'fa-clock';
  }

  getTabTitle(tab: string): string {
    const titles: {[key: string]: string} = {
      'time': 'Solicitações de Horários Especiais',
      'hairstyle': 'Solicitações de Penteados Especiais'
    };
    return titles[tab] || 'Solicitações Especiais';
  }

  getTabDescription(tab: string): string {
    const descriptions: {[key: string]: string} = {
      'time': 'Gerencie solicitações de horários fora do expediente normal',
      'hairstyle': 'Visualize e aprove solicitações de penteados especiais com imagens'
    };
    return descriptions[tab] || 'Gerencie suas solicitações especiais';
  }

  getTimeRequestsCount(): number {
    return this.specialRequests.length;
  }

  getHairstyleRequestsCount(): number {
    return this.hairstyleRequests.length;
  }

  // Get filtered requests based on active tab
  getFilteredRequests(): any[] {
    if (this.activeTab === 'time') {
      return this.specialRequests;
    } else if (this.activeTab === 'hairstyle') {
      return this.hairstyleRequests;
    }
    return [];
  }

  // Image modal methods
  openImageModal(imageUrl: string): void {
    this.selectedImage = imageUrl;
    this.showImageModal = true;
  }

  closeImageModal(): void {
    this.showImageModal = false;
    this.selectedImage = '';
  }

  // Hairstyle request methods
  confirmHairstyleRequest(request: any): void {
    request.status = 'confirmed';
    request.history.push({
      type: 'Confirmação',
      message: 'Solicitação de penteado confirmada pelo cabeleireiro',
      timestamp: new Date()
    });

    // Adicionar aos agendamentos
    this.dataService.addAppointment({
      clientName: request.clientName,
      service: request.hairstyleName,
      date: request.requestedDate,
      time: '10:00', // Horário padrão
      price: request.estimatedPrice,
      status: 'confirmed',
      isSpecial: true,
      notes: request.clientNotes
    });

    alert('✅ Solicitação de penteado confirmada e adicionada aos agendamentos!');
  }

  rejectHairstyleRequest(request: any): void {
    request.status = 'rejected';
    request.history.push({
      type: 'Rejeição',
      message: 'Solicitação de penteado rejeitada pelo cabeleireiro',
      timestamp: new Date()
    });
    alert('❌ Solicitação de penteado rejeitada!');
  }

  requestHairstyleFeedback(request: any): void {
    request.showFeedback = true;
  }

  sendHairstyleFeedback(request: any): void {
    const message = (request.feedbackMessage || '').trim();
    if (!message) {
      alert('Por favor, digite uma mensagem para enviar.');
      return;
    }

    // Registrar histórico local
    request.history.push({
      type: 'Feedback',
      message: `Feedback enviado: ${message}`,
      timestamp: new Date()
    });

    // Vincular ao chat do cliente
    const participant = { id: `client-${request.clientName}`, name: request.clientName, role: 'client' } as const;
    const conv = this.dataService.getOrCreateConversationWith(participant);
    const subject = `Solicitação de Penteado Especial: ${request.hairstyleName}`;

    // Enviar assunto se conversa estiver vazia
    const isEmpty = !conv.conversation || conv.conversation.length === 0;
    if (isEmpty) {
      this.dataService.sendChatMessage(conv.id, `[Assunto] ${subject}`);
    }
    this.dataService.sendChatMessage(conv.id, message);

    // Abrir chat focado no cliente
    this.dataService.setChatTarget({ id: participant.id, name: participant.name, role: participant.role });
    this.router.navigateByUrl('/hairdressers/chat');

    // Fechar editor local
    request.showFeedback = false;
    request.feedbackMessage = '';
  }

  cancelHairstyleFeedback(request: any): void {
    request.showFeedback = false;
    request.feedbackMessage = '';
  }
}

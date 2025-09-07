import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

interface SpecialRequest {
  id: string;
  type: 'time' | 'hairstyle';
  clientName: string;
  clientEmail: string;
  hairdresserId: string;
  hairdresserName: string;
  service?: string;
  hairstyleName?: string;
  hairstyleImage?: string;
  requestedDate: string;
  requestedTime: string;
  estimatedPrice: number;
  clientNotes: string;
  status: 'pending' | 'confirmed' | 'rejected' | 'completed';
  createdAt: string;
  history: Array<{
    type: string;
    message: string;
    timestamp: Date;
  }>;
}

@Component({
  selector: 'app-client-special-requests',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="client-special-requests">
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

        <button
          class="tab-button create"
          (click)="openCreateModal()">
          <i class="fas fa-plus"></i>
          <span>Nova Solicitação</span>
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
        </div>
      </fieldset>

      <!-- Conteúdo das Abas -->
      <div class="tab-content">
        <!-- Aba de Horários Especiais -->
        <div *ngIf="activeTab === 'time'" class="tab-pane">
          <fieldset class="requests-section">
            <legend>
              <i class="fas fa-clock"></i>
              Minhas Solicitações de Horários
            </legend>
            <p class="description">Gerencie suas solicitações de horários fora do expediente normal.</p>

            <div *ngIf="getTimeRequests().length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-calendar-times"></i>
                <h4>Nenhuma solicitação de horário</h4>
                <p>Suas solicitações de horários especiais aparecerão aqui.</p>
                <button class="btn-primary" (click)="openCreateModal('time')">
                  <i class="fas fa-plus"></i>
                  Criar Primeira Solicitação
                </button>
              </div>
            </div>

            <div *ngIf="getTimeRequests().length > 0" class="requests-grid">
              <div *ngFor="let request of getTimeRequests()"
                   class="request-card"
                   [class]="request.status">
                <div class="request-header">
                  <div class="client-info">
                    <h4>{{ request.hairdresserName }}</h4>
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
                      {{ request.service }}
                    </div>
                    <div class="service-time">
                      <i class="fas fa-clock"></i>
                      {{ request.requestedTime }}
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
              Minhas Solicitações de Penteados
            </legend>
            <p class="description">Visualize suas solicitações de penteados especiais com imagens.</p>

            <div *ngIf="getHairstyleRequests().length === 0" class="empty-state">
              <div class="empty-state-content">
                <i class="fas fa-cut"></i>
                <h4>Nenhuma solicitação de penteado</h4>
                <p>Suas solicitações de penteados especiais aparecerão aqui.</p>
                <button class="btn-primary" (click)="openCreateModal('hairstyle')">
                  <i class="fas fa-plus"></i>
                  Criar Primeira Solicitação
                </button>
              </div>
            </div>

            <div *ngIf="getHairstyleRequests().length > 0" class="requests-grid">
              <div *ngFor="let request of getHairstyleRequests()"
                   class="request-card hairstyle-card"
                   [class]="request.status">
                <div class="request-header">
                  <div class="client-info">
                    <h4>{{ request.hairdresserName }}</h4>
                    <span class="request-date">{{ formatDate(request.requestedDate) }}</span>
                  </div>
                  <div class="status-badge" [class]="request.status">
                    <i class="fas" [class]="getStatusIcon(request.status)"></i>
                    {{ getStatusText(request.status) }}
                  </div>
                </div>

                <!-- Imagem do Penteado -->
                <div class="hairstyle-image-container" *ngIf="request.hairstyleImage">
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

      <!-- Modal de Criar Solicitação -->
      <div *ngIf="showCreateModal" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-plus"></i>
              Nova Solicitação Especial
            </h3>
            <button type="button" (click)="closeCreateModal()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-content">
            <!-- Seleção do Tipo -->
            <div class="form-section" *ngIf="!newRequest.type">
              <h4>Que tipo de solicitação deseja fazer?</h4>
              <div class="type-selection">
                <div class="type-card" (click)="selectRequestType('time')">
                  <i class="fas fa-clock"></i>
                  <h5>Horário Especial</h5>
                  <p>Solicitar horário fora do expediente normal</p>
                </div>
                <div class="type-card" (click)="selectRequestType('hairstyle')">
                  <i class="fas fa-cut"></i>
                  <h5>Penteado Especial</h5>
                  <p>Solicitar penteado personalizado com imagem</p>
                </div>
              </div>
            </div>

            <!-- Formulário de Horário Especial -->
            <div class="form-section" *ngIf="newRequest.type === 'time'">
              <h4>Detalhes do Horário Especial</h4>
              <div class="form-grid">
                <label>Cabeleireiro
                  <select [(ngModel)]="newRequest.hairdresserId" required>
                    <option [ngValue]="''">Selecione...</option>
                    <option *ngFor="let h of hairdressers" [ngValue]="h.id">{{ h.name }}</option>
                  </select>
                </label>

                <label>Serviço
                  <select [(ngModel)]="newRequest.service" required>
                    <option [ngValue]="''">Selecione...</option>
                    <option *ngFor="let s of services" [ngValue]="s.name">{{ s.name }} - CVE {{ s.price }}</option>
                  </select>
                </label>

                <label>Data pretendida
                  <input [(ngModel)]="newRequest.requestedDate" type="date" [min]="minDate" required>
                </label>

                <label>Hora pretendida
                  <input [(ngModel)]="newRequest.requestedTime" type="time" required>
                </label>

                <label>Observações
                  <textarea [(ngModel)]="newRequest.clientNotes" rows="3" placeholder="Descreva sua necessidade específica"></textarea>
                </label>
              </div>
            </div>

            <!-- Formulário de Penteado Especial -->
            <div class="form-section" *ngIf="newRequest.type === 'hairstyle'">
              <h4>Detalhes do Penteado Especial</h4>
              <div class="form-grid">
                <label>Cabeleireiro
                  <select [(ngModel)]="newRequest.hairdresserId" required>
                    <option [ngValue]="''">Selecione...</option>
                    <option *ngFor="let h of hairdressers" [ngValue]="h.id">{{ h.name }}</option>
                  </select>
                </label>

                <label>Nome do Penteado
                  <input [(ngModel)]="newRequest.hairstyleName" type="text" placeholder="Ex: Ondas Hollywood" required>
                </label>

                <label>Data pretendida
                  <input [(ngModel)]="newRequest.requestedDate" type="date" [min]="minDate" required>
                </label>

                <label>Hora pretendida
                  <input [(ngModel)]="newRequest.requestedTime" type="time" required>
                </label>

                <!-- Upload de Imagem -->
                <label>Imagem de Referência
                  <div class="image-upload">
                    <input type="file" accept="image/*" (change)="onImageSelected($event)" #imageInput>
                    <div class="upload-area" (click)="imageInput.click()">
                      <i class="fas fa-cloud-upload-alt"></i>
                      <p>{{ selectedImageFile ? selectedImageFile.name : 'Clique para selecionar imagem' }}</p>
                      <small>PNG, JPG até 5MB</small>
                    </div>
                    <div class="image-preview" *ngIf="imagePreview">
                      <img [src]="imagePreview" alt="Preview">
                    </div>
                  </div>
                </label>

                <label>Observações
                  <textarea [(ngModel)]="newRequest.clientNotes" rows="3" placeholder="Descreva o penteado desejado"></textarea>
                </label>
              </div>
            </div>
          </div>

          <div class="modal-actions" *ngIf="newRequest.type">
            <button type="button" (click)="submitRequest()" class="btn-primary" [disabled]="!canSubmitRequest()">
              <i class="fas fa-paper-plane"></i>
              Enviar Solicitação
            </button>
            <button type="button" (click)="closeCreateModal()" class="btn-secondary">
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
export class ClientSpecialRequestsComponent implements OnInit {
  specialRequests: SpecialRequest[] = [];
  activeTab: string = 'time';
  showCreateModal = false;
  showImageModal = false;
  selectedImage: string = '';

  hairdressers: Array<{ id: string; name: string; role: string }> = [];
  services: any[] = [];

  newRequest: Partial<SpecialRequest> = {};
  selectedImageFile: File | null = null;
  imagePreview: string | null = null;
  minDate = '';

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadBase();
    this.loadRequests();
    this.minDate = this.localISO(new Date());
  }

  private loadBase(): void {
    const chat = this.dataService.getChatUsers();
    this.hairdressers = (chat?.hairdressers || []).map((h: any) => ({ id: h.id, name: h.name, role: h.role }));
    this.services = this.dataService.getHairstyles();
  }

  private loadRequests(): void {
    // Carregar solicitações do cliente (simuladas por enquanto)
    this.specialRequests = [
      {
        id: 'csr-001',
        type: 'time',
        clientName: 'Fred Centeio',
        clientEmail: 'fred.centeio@example.com',
        hairdresserId: 'hd-1',
        hairdresserName: 'Carlos Barber',
        service: 'Corte Moderno',
        requestedDate: '2025-09-10',
        requestedTime: '19:00',
        estimatedPrice: 220,
        clientNotes: 'Preciso de um horário após o expediente normal',
        status: 'pending',
        createdAt: '2025-09-07T10:30:00',
        history: [
          {
            type: 'Solicitação',
            message: 'Cliente solicitou horário especial',
            timestamp: new Date('2025-09-07T10:30:00')
          }
        ]
      },
      {
        id: 'csr-002',
        type: 'hairstyle',
        clientName: 'Fred Centeio',
        clientEmail: 'fred.centeio@example.com',
        hairdresserId: 'hd-2',
        hairdresserName: 'Luisa Stylist',
        hairstyleName: 'Ondas Hollywood',
        hairstyleImage: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop',
        requestedDate: '2025-09-12',
        requestedTime: '15:00',
        estimatedPrice: 350,
        clientNotes: 'Gostaria de ondas hollywood com volume extra',
        status: 'confirmed',
        createdAt: '2025-09-06T14:20:00',
        history: [
          {
            type: 'Solicitação',
            message: 'Cliente solicitou penteado especial',
            timestamp: new Date('2025-09-06T14:20:00')
          },
          {
            type: 'Confirmação',
            message: 'Solicitação confirmada pelo cabeleireiro',
            timestamp: new Date('2025-09-07T09:15:00')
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
      case 'completed': return 'Concluído';
      default: return status;
    }
  }

  getStatusIcon(status: string): string {
    const icons: { [key: string]: string } = {
      'pending': 'fa-hourglass-start',
      'confirmed': 'fa-check-circle',
      'rejected': 'fa-times-circle',
      'completed': 'fa-check-double'
    };
    return icons[status] || 'fa-question-circle';
  }

  getTimeRequests(): SpecialRequest[] {
    return this.specialRequests.filter(r => r.type === 'time');
  }

  getHairstyleRequests(): SpecialRequest[] {
    return this.specialRequests.filter(r => r.type === 'hairstyle');
  }

  getTimeRequestsCount(): number {
    return this.getTimeRequests().length;
  }

  getHairstyleRequestsCount(): number {
    return this.getHairstyleRequests().length;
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

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  getTabIcon(tab: string): string {
    const icons: { [key: string]: string } = {
      'time': 'fa-clock',
      'hairstyle': 'fa-cut'
    };
    return icons[tab] || 'fa-clock';
  }

  getTabTitle(tab: string): string {
    const titles: { [key: string]: string } = {
      'time': 'Solicitações de Horários Especiais',
      'hairstyle': 'Solicitações de Penteados Especiais'
    };
    return titles[tab] || 'Solicitações Especiais';
  }

  getTabDescription(tab: string): string {
    const descriptions: { [key: string]: string } = {
      'time': 'Gerencie suas solicitações de horários fora do expediente normal',
      'hairstyle': 'Visualize suas solicitações de penteados especiais com imagens'
    };
    return descriptions[tab] || 'Gerencie suas solicitações especiais';
  }

  openCreateModal(type?: string): void {
    this.newRequest = {};
    if (type) {
      this.newRequest.type = type as 'time' | 'hairstyle';
    }
    this.showCreateModal = true;
  }

  closeCreateModal(): void {
    this.showCreateModal = false;
    this.newRequest = {};
    this.selectedImageFile = null;
    this.imagePreview = null;
  }

  selectRequestType(type: 'time' | 'hairstyle'): void {
    this.newRequest.type = type;
  }

  onImageSelected(event: any): void {
    const file = event.target.files[0];
    if (file) {
      this.selectedImageFile = file;

      // Criar preview da imagem
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imagePreview = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  }

  canSubmitRequest(): boolean {
    if (!this.newRequest.type || !this.newRequest.hairdresserId || !this.newRequest.requestedDate || !this.newRequest.requestedTime) {
      return false;
    }

    if (this.newRequest.type === 'time' && !this.newRequest.service) {
      return false;
    }

    if (this.newRequest.type === 'hairstyle' && !this.newRequest.hairstyleName) {
      return false;
    }

    return true;
  }

  submitRequest(): void {
    if (!this.canSubmitRequest()) return;

    const hairdresser = this.hairdressers.find(h => h.id === this.newRequest.hairdresserId);
    const service = this.services.find(s => s.name === this.newRequest.service);

    const request: SpecialRequest = {
      id: `csr-${Date.now()}`,
      type: this.newRequest.type!,
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      hairdresserId: this.newRequest.hairdresserId!,
      hairdresserName: hairdresser?.name || 'Cabeleireiro',
      service: this.newRequest.service,
      hairstyleName: this.newRequest.hairstyleName,
      hairstyleImage: this.imagePreview || undefined,
      requestedDate: this.newRequest.requestedDate!,
      requestedTime: this.newRequest.requestedTime!,
      estimatedPrice: service?.price || this.newRequest.estimatedPrice || 300,
      clientNotes: this.newRequest.clientNotes || '',
      status: 'pending',
      createdAt: new Date().toISOString(),
      history: [
        {
          type: 'Solicitação',
          message: 'Cliente criou solicitação especial',
          timestamp: new Date()
        }
      ]
    };

    this.specialRequests.unshift(request);

    // Criar notificação para o cabeleireiro
    this.dataService.addNotification({
      type: 'special-time-request',
      title: 'Nova Solicitação Especial',
      message: `${request.clientName} fez uma solicitação especial`,
      clientName: request.clientName,
      hairstyleName: request.service || request.hairstyleName || 'Serviço Especial',
      appointmentTime: request.requestedTime,
      specialRequestId: request.id
    });

    this.closeCreateModal();
    alert('✅ Solicitação enviada com sucesso! O cabeleireiro será notificado.');
  }

  openImageModal(imageUrl: string): void {
    this.selectedImage = imageUrl;
    this.showImageModal = true;
  }

  closeImageModal(): void {
    this.showImageModal = false;
    this.selectedImage = '';
  }

  formatDate(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-PT');
  }

  formatDateTime(dateTime: string | Date): string {
    const date = new Date(dateTime);
    return date.toLocaleString('pt-PT', { hour12: false });
  }

  private localISO(date: Date): string {
    const tzOffset = date.getTimezoneOffset() * 60000;
    const localISOTime = (new Date(date.getTime() - tzOffset)).toISOString().split('T')[0];
    return localISOTime;
  }
}
import { Component, OnDestroy, OnInit, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DataService } from '../../../shared/data.service';
import { ApiService } from '../../../core/services/api.service';

interface ChatParticipant {
  id: string;
  name: string;
  role: 'admin' | 'hairdresser' | 'client';
  specialty?: string;
  rating?: number;
}

interface QuickMessage {
  id: string;
  text: string;
  category: 'greeting' | 'appointment' | 'feedback' | 'general';
  icon: string;
}

@Component({
  selector: 'app-client-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="client-chat-page">
      <div class="chat-container">
        <!-- Sidebar com Cabeleireiros -->
        <aside class="chat-sidebar">
          <div class="sidebar-header">
            <h3><i class="fas fa-comments"></i> Conversas</h3>
            <div class="sidebar-search">
              <i class="fas fa-search"></i>
              <input type="text" placeholder="Buscar cabeleireiros..." [(ngModel)]="sidebarSearch" />
            </div>
          </div>

          <!-- Cabeleireiros Disponíveis -->
          <div class="hairdressers-section">
            <div class="section-title">
              <i class="fas fa-user-tie"></i>
              Cabeleireiros Disponíveis
            </div>
            <div class="hairdresser-item" *ngFor="let hd of filteredHairdressers()" (click)="openConversationWith(hd)">
              <div class="avatar status"
                   [class.online]="presence[hd.id] === 'online'"
                   [class.away]="presence[hd.id] === 'away'"
                   [class.offline]="presence[hd.id] !== 'online' && presence[hd.id] !== 'away'">
                {{ getInitials(hd.name) }}
              </div>
              <div class="meta">
                <div class="name">{{ hd.name }}</div>
                <div class="specialty" *ngIf="hd.specialty">{{ hd.specialty }}</div>
                <div class="rating" *ngIf="hd.rating">
                  <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="hd.rating >= s"></i>
                  <span class="rating-text">{{ hd.rating }}</span>
                </div>
              </div>
              <div class="status-indicator">
                <i class="fas fa-circle" [class]="getStatusClass(hd.id)"></i>
              </div>
            </div>
          </div>

          <!-- Conversas Recentes -->
          <div class="conversations-section" *ngIf="conversations && conversations.length">
            <div class="section-title">
              <i class="fas fa-clock"></i>
              Conversas Recentes
            </div>
            <div class="conversation-item" *ngFor="let conv of filteredConversations()" (click)="openConversationById(conv.id)">
              <div class="avatar status"
                   [class.online]="presence[(conv.participantId || ('hairdresser-' + conv.hairdresserName))] === 'online'"
                   [class.away]="presence[(conv.participantId || ('hairdresser-' + conv.hairdresserName))] === 'away'"
                   [class.offline]="presence[(conv.participantId || ('hairdresser-' + conv.hairdresserName))] !== 'online' && presence[(conv.participantId || ('hairdresser-' + conv.hairdresserName))] !== 'away'">
                {{ getInitials(conv.hairdresserName) }}
              </div>
              <div class="meta">
                <div class="name">{{ conv.hairdresserName }}</div>
                <div class="last">{{ conv.lastMessage }}</div>
              </div>
              <div class="tags">
                <span class="badge" *ngIf="conv.unreadCount > 0">{{ conv.unreadCount }}</span>
              </div>
            </div>
          </div>
        </aside>

        <!-- Área Principal do Chat -->
        <section class="chat-main" *ngIf="activeConversationId; else emptyState">
          <!-- Header do Chat -->
          <header class="chat-header">
            <div class="participant-info">
              <div class="avatar-large status"
                   [class.online]="activeParticipant && presence[activeParticipant.id] === 'online'"
                   [class.away]="activeParticipant && presence[activeParticipant.id] === 'away'"
                   [class.offline]="activeParticipant && presence[activeParticipant.id] !== 'online' && presence[activeParticipant.id] !== 'away'">
                {{ activeParticipant ? getInitials(activeParticipant.name) : '?' }}
              </div>
              <div class="info">
                <div class="name">{{ activeParticipant?.name }}</div>
                <div class="specialty" *ngIf="activeParticipant?.specialty">{{ activeParticipant!.specialty }}</div>
                <div class="status-text">{{ getStatusText(activeParticipant?.id) }}</div>
              </div>
            </div>

            <!-- Ações Rápidas -->
            <div class="quick-actions">
              <button class="action-btn" (click)="showQuickMessages = !showQuickMessages" title="Mensagens Rápidas">
                <i class="fas fa-lightbulb"></i>
              </button>
              <button class="action-btn" (click)="showEmojiPicker = !showEmojiPicker" title="Emojis">
                <i class="fas fa-smile"></i>
              </button>
              <button class="action-btn" (click)="showAppointmentModal = true" title="Agendar">
                <i class="fas fa-calendar-plus"></i>
              </button>
            </div>
          </header>

          <!-- Mensagens -->
          <div class="chat-messages" #messagesPane>
            <div class="message" *ngFor="let m of activeMessages; trackBy: trackByMessageId"
                 [class.me]="m.sender === 'client'"
                 [class.them]="m.sender !== 'client'">
              <div class="message-content">
                <div class="bubble" [class]="getMessageTypeClass(m)">
                  {{ m.message }}
                  <div class="message-actions" *ngIf="m.sender === 'client'">
                    <button class="edit-btn" (click)="editMessage(m)" title="Editar">
                      <i class="fas fa-edit"></i>
                    </button>
                  </div>
                </div>
                <div class="message-meta">
                  <span class="time">{{ formatMessageTime(m.timestamp) }}</span>
                  <span class="status" *ngIf="m.sender === 'client'">
                    <i class="fas" [class]="getMessageStatusIcon(m.status)"></i>
                  </span>
                </div>
              </div>
            </div>

            <!-- Typing Indicator -->
            <div class="typing-indicator" *ngIf="isTyping">
              <div class="typing-dots">
                <span></span>
                <span></span>
                <span></span>
              </div>
              <span class="typing-text">Você está digitando...</span>
            </div>
          </div>

          <!-- Quick Messages Panel -->
          <div class="quick-messages-panel" *ngIf="showQuickMessages">
            <div class="quick-messages-header">
              <h4>Mensagens Rápidas</h4>
              <button class="close-btn" (click)="showQuickMessages = false">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="quick-messages-grid">
              <button class="quick-msg-btn" *ngFor="let msg of quickMessages"
                      (click)="sendQuickMessage(msg)"
                      [attr.title]="msg.text">
                <i [class]="msg.icon"></i>
                <span>{{ msg.text }}</span>
              </button>
            </div>
          </div>

          <!-- Emoji Picker -->
          <div class="emoji-picker" *ngIf="showEmojiPicker">
            <div class="emoji-header">
              <h4>Emojis</h4>
              <button class="close-btn" (click)="showEmojiPicker = false">
                <i class="fas fa-times"></i>
              </button>
            </div>
            <div class="emoji-grid">
              <button class="emoji-btn" *ngFor="let emoji of emojis" (click)="addEmoji(emoji)">
                {{ emoji }}
              </button>
            </div>
          </div>

          <!-- Input de Mensagem -->
          <footer class="chat-input">
            <div class="input-container">
              <input type="text"
                     placeholder="Digite sua mensagem..."
                     [(ngModel)]="composeText"
                     (keyup.enter)="send()"
                     (input)="onTyping()"
                     #messageInput />

              <div class="input-actions">
                <button class="attach-btn" (click)="showAttachmentOptions = !showAttachmentOptions" title="Anexar">
                  <i class="fas fa-paperclip"></i>
                </button>
                <button class="voice-btn" (click)="startVoiceRecording()" title="Gravação de Voz">
                  <i class="fas fa-microphone"></i>
                </button>
                <button class="send-btn" (click)="send()" [disabled]="!composeText.trim()">
                  <i class="fas fa-paper-plane"></i>
                </button>
              </div>
            </div>

            <!-- Attachment Options -->
            <div class="attachment-options" *ngIf="showAttachmentOptions">
              <button class="attachment-option" (click)="attachImage()">
                <i class="fas fa-image"></i>
                <span>Imagem</span>
              </button>
              <button class="attachment-option" (click)="attachHairstyle()">
                <i class="fas fa-cut"></i>
                <span>Penteado</span>
              </button>
              <button class="attachment-option" (click)="attachLocation()">
                <i class="fas fa-map-marker-alt"></i>
                <span>Localização</span>
              </button>
            </div>
          </footer>
        </section>

        <!-- Estado Vazio -->
        <ng-template #emptyState>
          <div class="chat-empty">
            <div class="empty-content">
              <i class="fas fa-comments"></i>
              <h3>Bem-vindo ao Chat!</h3>
              <p>Converse com nossos cabeleireiros especializados</p>

              <!-- Destaques dos Cabeleireiros -->
              <div class="featured-hairdressers">
                <h4>Cabeleireiros em Destaque</h4>
                <div class="featured-grid">
                  <div class="featured-item" *ngFor="let hd of getFeaturedHairdressers()" (click)="openConversationWith(hd)">
                    <div class="featured-avatar">
                      {{ getInitials(hd.name) }}
                    </div>
                    <div class="featured-info">
                      <div class="featured-name">{{ hd.name }}</div>
                      <div class="featured-specialty">{{ hd.specialty }}</div>
                      <div class="featured-rating">
                        <i class="fas fa-star" *ngFor="let s of [1,2,3,4,5]" [class.active]="(hd.rating || 0) >= s"></i>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </ng-template>
      </div>

      <!-- Modal de Agendamento Rápido -->
      <div class="modal-overlay" *ngIf="showAppointmentModal" (click)="showAppointmentModal = false">
        <div class="modal" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3><i class="fas fa-calendar-plus"></i> Agendamento Rápido</h3>
            <button class="close-btn" (click)="showAppointmentModal = false">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-body">
            <div class="appointment-form">
              <div class="form-group">
                <label>Serviço</label>
                <select [(ngModel)]="quickAppointment.service">
                  <option value="">Selecione um serviço</option>
                  <option *ngFor="let service of availableServices" [ngValue]="service.name">
                    {{ service.name }} - CVE {{ service.price }}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label>Data</label>
                <input type="date" [(ngModel)]="quickAppointment.date" [min]="minDate" />
              </div>

              <div class="form-group">
                <label>Horário</label>
                <select [(ngModel)]="quickAppointment.time">
                  <option value="">Selecione horário</option>
                  <option value="09:00">09:00</option>
                  <option value="10:00">10:00</option>
                  <option value="11:00">11:00</option>
                  <option value="14:00">14:00</option>
                  <option value="15:00">15:00</option>
                  <option value="16:00">16:00</option>
                </select>
              </div>

              <div class="form-group">
                <label>Observações (opcional)</label>
                <textarea [(ngModel)]="quickAppointment.notes" rows="3" placeholder="Alguma observação especial?"></textarea>
              </div>
            </div>
          </div>

          <div class="modal-footer">
            <button class="btn-secondary" (click)="showAppointmentModal = false">Cancelar</button>
            <button class="btn-primary" (click)="sendQuickAppointment()" [disabled]="!canSendAppointment()">
              <i class="fas fa-paper-plane"></i>
              Enviar Solicitação
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./chat.component.scss']
})
export class ClientChatComponent implements OnInit, OnDestroy {
  @ViewChild('messagesPane') messagesPane!: ElementRef;
  @ViewChild('messageInput') messageInput!: ElementRef;

  conversations: any[] = [];
  activeConversationId: number | null = null;
  activeMessages: any[] = [];
  activeParticipant: ChatParticipant | null = null;

  hairdressers: ChatParticipant[] = [];
  sidebarSearch: string = '';
  composeText: string = '';
  presence: Record<string, 'online' | 'offline' | 'away'> = {};

  // UI States
  showQuickMessages = false;
  showEmojiPicker = false;
  showAppointmentModal = false;
  showAttachmentOptions = false;
  isTyping = false;
  isRecording = false;

  // Quick Messages
  quickMessages: QuickMessage[] = [
    { id: '1', text: 'Olá! Gostaria de agendar um horário', category: 'greeting', icon: 'fas fa-hand-wave' },
    { id: '2', text: 'Qual é a sua disponibilidade hoje?', category: 'appointment', icon: 'fas fa-calendar' },
    { id: '3', text: 'Gostei muito do meu último corte!', category: 'feedback', icon: 'fas fa-thumbs-up' },
    { id: '4', text: 'Preciso remarcar meu horário', category: 'appointment', icon: 'fas fa-calendar-times' },
    { id: '5', text: 'Quais serviços vocês oferecem?', category: 'general', icon: 'fas fa-question' },
    { id: '6', text: 'Obrigado pelo atendimento!', category: 'feedback', icon: 'fas fa-heart' }
  ];

  // Emojis
  emojis = ['😊', '😂', '🥰', '😍', '🤗', '😉', '🙌', '👍', '👏', '💕', '✨', '🌟', '💫', '🎉', '🎊'];

  // Quick Appointment
  quickAppointment = {
    service: '',
    date: '',
    time: '',
    notes: ''
  };

  availableServices: any[] = [];
  minDate = '';

  private subs: Subscription[] = [];
  private typingTimeout: any;

  constructor(private dataService: DataService, private apiService: ApiService) {}

  ngOnInit(): void {
    this.loadHairdressers();
    this.loadServices();
    this.minDate = this.getMinDate();

    this.subs.push(
      this.dataService.messages$.subscribe((msgs) => {
        this.conversations = (msgs || []).sort((a: any, b: any) =>
          new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        if (this.activeConversationId) this.refreshActive();
      })
    );

    this.subs.push(
      this.dataService.presence$.subscribe(p => {
        this.presence = p || {};
      })
    );

    // Listen for chat target changes (when user navigates from My Hairdressers)
    this.subs.push(
      this.dataService.chatTarget$.subscribe(target => {
        if (target) {
          this.openConversationFromTarget(target);
        }
      })
    );

    // Simulate typing indicator
    this.simulateTyping();
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }
  }

  // Data Loading
  private loadHairdressers(): void {
    // Use the same hairdressers data as My Hairdressers component
    const chatUsers = this.dataService.getChatUsers();
    const baseHairdressers = (chatUsers?.hairdressers || []).map((h: any) => ({
      id: h.id,
      name: h.name,
      role: 'hairdresser' as const,
      specialty: this.getRandomSpecialty(),
      rating: Math.floor(Math.random() * 2) + 4 // 4-5 stars
    }));

    // Add hairdressers from appointments (those that appear in My Hairdressers)
    const appointments = this.dataService.getAppointments();
    const appointmentHairdressers = new Map();

    appointments.forEach((appointment: any) => {
      if (appointment.hairdresserId && appointment.hairdresserName) {
        if (!appointmentHairdressers.has(appointment.hairdresserId)) {
          appointmentHairdressers.set(appointment.hairdresserId, {
            id: appointment.hairdresserId,
            name: appointment.hairdresserName,
            role: 'hairdresser' as const,
            specialty: this.getRandomSpecialty(),
            rating: Math.floor(Math.random() * 2) + 4 // 4-5 stars
          });
        }
      }
    });

    // Combine both lists and remove duplicates
    const allHairdressers = [...baseHairdressers];
    appointmentHairdressers.forEach(hairdresser => {
      if (!allHairdressers.find(h => h.id === hairdresser.id)) {
        allHairdressers.push(hairdresser);
      }
    });

    this.hairdressers = allHairdressers;
  }

  private loadServices(): void {
    this.availableServices = this.dataService.getHairstyles() || [];
  }

  private getRandomSpecialty(): string {
    const specialties = [
      'Cortes Modernos', 'Coloração Profissional', 'Penteados para Eventos',
      'Tratamentos Capilares', 'Barba e Bigode', 'Maquiagem', 'Cortes Infantis',
      'Tratamentos Reconstrutores', 'Penteados Noiva', 'Reflexos e Luzes'
    ];
    return specialties[Math.floor(Math.random() * specialties.length)];
  }

  private getMinDate(): string {
    const today = new Date();
    return today.toISOString().split('T')[0];
  }

  // UI Helpers
  getInitials(name: string): string {
    if (!name || name.trim() === '') return 'U'; // 'U' for User/Unknown
    const parts = name.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    const first = parts[0][0] || 'U';
    const second = parts.length > 1 ? parts[1][0] || '' : '';
    return (first + second).toUpperCase();
  }

  getStatusClass(id: string): string {
    const status = this.presence[id];
    switch (status) {
      case 'online': return 'online';
      case 'away': return 'away';
      default: return 'offline';
    }
  }

  getStatusText(id?: string): string {
    if (!id) return 'Offline';
    const status = this.presence[id];
    switch (status) {
      case 'online': return 'Online';
      case 'away': return 'Ausente';
      default: return 'Offline';
    }
  }

  getMessageTypeClass(message: any): string {
    if (message.type === 'appointment') return 'appointment';
    if (message.type === 'image') return 'image';
    return '';
  }

  getMessageStatusIcon(status: string): string {
    switch (status) {
      case 'sent': return 'fa-check';
      case 'delivered': return 'fa-check-double';
      case 'read': return 'fa-check-double text-primary';
      default: return 'fa-clock';
    }
  }

  formatMessageTime(timestamp: any): string {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    if (diff < 60000) return 'Agora';
    if (diff < 3600000) return `${Math.floor(diff / 60000)}min`;
    if (diff < 86400000) return date.toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });

    return date.toLocaleDateString('pt-PT');
  }

  trackByMessageId(index: number, message: any): any {
    return message.id || index;
  }

  // Filtering
  filteredHairdressers(): ChatParticipant[] {
    const q = this.sidebarSearch.toLowerCase().trim();
    if (!q) return this.hairdressers;
    return this.hairdressers.filter(h => h.name.toLowerCase().includes(q));
  }

  filteredConversations(): any[] {
    const q = this.sidebarSearch.toLowerCase().trim();
    if (!q) return this.conversations;
    return this.conversations.filter((c: any) => (c.hairdresserName || '').toLowerCase().includes(q));
  }

  getFeaturedHairdressers(): ChatParticipant[] {
    return this.hairdressers.slice(0, 3);
  }

  // Chat Actions
  openConversationWith(user: ChatParticipant): void {
    const conv = this.dataService.getOrCreateConversationWith(user);
    this.activeConversationId = conv.id;
    this.activeParticipant = user;
    this.dataService.markConversationAsRead(conv.id);
    this.refreshActive(true);
  }

  openConversationById(id: number): void {
    this.activeConversationId = id;
    const conv = this.conversations.find(c => c.id === id);
    if (conv) {
      this.activeParticipant = {
        id: conv.participantId || `hairdresser-${conv.hairdresserName}`,
        name: conv.hairdresserName,
        role: 'hairdresser',
        specialty: this.getRandomSpecialty()
      };
    }
    this.dataService.markConversationAsRead(id);
    this.refreshActive(true);
  }

  openConversationFromTarget(target: any): void {
    if (!target) return;

    // Ensure the target hairdresser exists in our list
    let participant = this.hairdressers.find(h => h.id === target.id);

    if (!participant) {
      // If not found, create a participant from the target
      participant = {
        id: target.id,
        name: target.name,
        role: target.role as 'admin' | 'hairdresser' | 'client',
        specialty: target.role === 'hairdresser' ? this.getRandomSpecialty() : undefined,
        rating: target.role === 'hairdresser' ? 4 : undefined
      };

      // Add to hairdressers list if it's a hairdresser
      if (target.role === 'hairdresser') {
        this.hairdressers = [...this.hairdressers, participant];
      }
    }

    // Create or get existing conversation
    const conv = this.dataService.getOrCreateConversationWith(participant);

    // Set as active conversation
    this.activeConversationId = conv.id;
    this.activeParticipant = participant;

    // Mark as read
    this.dataService.markConversationAsRead(conv.id);

    // Refresh messages
    this.refreshActive(true);

    // Clear the target after opening
    this.dataService.setChatTarget(null);
  }

  private refreshActive(scroll = false): void {
    const conv = this.conversations.find(c => c.id === this.activeConversationId);
    this.activeMessages = conv ? (conv.conversation || []) : [];
    if (scroll) setTimeout(() => this.scrollToBottom(), 0);
  }

  private scrollToBottom(): void {
    if (this.messagesPane) {
      this.messagesPane.nativeElement.scrollTop = this.messagesPane.nativeElement.scrollHeight;
    }
  }

  // Message Actions
  send(): void {
    const text = this.composeText.trim();
    if (!text || !this.activeParticipant) return;

    // Send message via API
    const messageData = {
      receiverId: parseInt(this.activeParticipant.id),
      content: text,
      messageType: 'text'
    };

    this.apiService.sendMessage(messageData).subscribe({
      next: (response) => {
        if (response.success) {
          this.composeText = '';
          this.showQuickMessages = false;
          this.showEmojiPicker = false;
          // In a real app, you'd refresh messages or use WebSocket for real-time updates
          alert('Mensagem enviada com sucesso!');
        } else {
          alert('Erro ao enviar mensagem: ' + (response.message || 'Erro desconhecido'));
        }
      },
      error: (error) => {
        console.error('Error sending message:', error);
        alert('Erro ao enviar mensagem. Tente novamente.');
      }
    });
  }

  sendQuickMessage(msg: QuickMessage): void {
    if (this.activeConversationId == null) return;
    this.dataService.sendChatMessage(this.activeConversationId, msg.text);
    this.showQuickMessages = false;
    this.refreshActive(true);
  }

  addEmoji(emoji: string): void {
    this.composeText += emoji;
    if (this.messageInput) {
      this.messageInput.nativeElement.focus();
    }
  }

  editMessage(message: any): void {
    this.composeText = message.message;
    if (this.messageInput) {
      this.messageInput.nativeElement.focus();
    }
  }

  onTyping(): void {
    // Show typing indicator when client is typing
    this.isTyping = true;
    if (this.typingTimeout) {
      clearTimeout(this.typingTimeout);
    }
    this.typingTimeout = setTimeout(() => {
      this.isTyping = false;
    }, 2000);
  }

  private simulateTyping(): void {
    setInterval(() => {
      if (this.activeConversationId && Math.random() < 0.1) {
        this.isTyping = true;
        setTimeout(() => this.isTyping = false, 3000);
      }
    }, 10000);
  }

  // Attachment Actions
  attachImage(): void {
    // Simulate image attachment
    const mockImageMessage = {
      message: '📸 Imagem enviada',
      type: 'image',
      timestamp: new Date()
    };
    this.showAttachmentOptions = false;
  }

  attachHairstyle(): void {
    // Simulate hairstyle attachment
    const mockHairstyleMessage = {
      message: '💇‍♀️ Compartilhei um penteado de referência',
      type: 'hairstyle',
      timestamp: new Date()
    };
    this.showAttachmentOptions = false;
  }

  attachLocation(): void {
    // Simulate location attachment
    const mockLocationMessage = {
      message: '📍 Minha localização atual',
      type: 'location',
      timestamp: new Date()
    };
    this.showAttachmentOptions = false;
  }

  startVoiceRecording(): void {
    this.isRecording = !this.isRecording;
    if (this.isRecording) {
      // Simulate voice recording
      setTimeout(() => {
        this.isRecording = false;
        const mockVoiceMessage = {
          message: '🎤 Mensagem de voz (simulada)',
          type: 'voice',
          timestamp: new Date()
        };
      }, 3000);
    }
  }

  // Quick Appointment
  canSendAppointment(): boolean {
    return !!(this.quickAppointment.service && this.quickAppointment.date && this.quickAppointment.time);
  }

  sendQuickAppointment(): void {
    if (!this.canSendAppointment() || !this.activeConversationId) return;

    const appointmentMessage = `📅 Solicitação de Agendamento:
• Serviço: ${this.quickAppointment.service}
• Data: ${this.quickAppointment.date}
• Horário: ${this.quickAppointment.time}
${this.quickAppointment.notes ? `• Observações: ${this.quickAppointment.notes}` : ''}`;

    this.dataService.sendChatMessage(this.activeConversationId, appointmentMessage);
    this.showAppointmentModal = false;
    this.quickAppointment = { service: '', date: '', time: '', notes: '' };
    this.refreshActive(true);
  }
}
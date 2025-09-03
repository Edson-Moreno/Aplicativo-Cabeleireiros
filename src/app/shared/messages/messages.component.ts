import { Component, EventEmitter, Output, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../data.service';

@Component({
  selector: 'app-messages',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="messages-dropdown">
      <div class="messages-header">
        <h3>Mensagens</h3>
        <button class="mark-all-read" (click)="markAllAsRead()" *ngIf="unreadMessagesCount > 0">
          Marcar todas como lidas
        </button>
      </div>

      <div class="messages-list" *ngIf="messages.length > 0; else noMessages">
        <div
          class="message-item"
          *ngFor="let message of messages"
          [class.unread]="!message.read"
          (click)="onMessageClick(message)"
        >
          <div class="message-avatar">
            <span>{{ message.clientName.charAt(0) }}</span>
          </div>
          <div class="message-content">
            <div class="message-header">
              <span class="client-name">{{ message.clientName }}</span>
              <span class="message-time">{{ formatTime(message.timestamp) }}</span>
            </div>
            <div class="message-preview">{{ message.lastMessage }}</div>
          </div>
          <div class="message-indicator" *ngIf="!message.read">
            <span class="unread-dot"></span>
          </div>
        </div>
      </div>

      <ng-template #noMessages>
        <div class="no-messages">
          <i class="fas fa-comments"></i>
          <p>Nenhuma mensagem ainda</p>
        </div>
      </ng-template>

      <!-- Quick Reply Section -->
      <div class="quick-reply-section" *ngIf="selectedMessage">
        <div class="quick-reply-header">
          <span>Responder a {{ selectedMessage.clientName }}</span>
          <button class="close-reply" (click)="closeQuickReply()">×</button>
        </div>
        <div class="quick-reply-input">
          <input
            type="text"
            [(ngModel)]="quickReplyText"
            placeholder="Digite sua resposta..."
            (keyup.enter)="sendQuickReply()"
            maxlength="200"
          />
          <button class="send-reply" (click)="sendQuickReply()" [disabled]="!quickReplyText.trim()">
            <i class="fas fa-paper-plane"></i>
          </button>
        </div>
        <div class="quick-replies">
          <button class="quick-reply-btn" (click)="useQuickReply('Olá! Como posso ajudar?')">Olá! Como posso ajudar?</button>
          <button class="quick-reply-btn" (click)="useQuickReply('Perfeito! Agendamento confirmado!')">Confirmado!</button>
          <button class="quick-reply-btn" (click)="useQuickReply('Obrigado pelo contato!')">Obrigado!</button>
        </div>
      </div>

      <div class="messages-footer">
        <button class="view-all-messages" (click)="viewAllMessages()">
          Ver todas as mensagens
        </button>
      </div>
    </div>
  `,
  styles: [`
    .messages-dropdown {
      background: white;
      border-radius: 12px;
      box-shadow: 0 8px 25px rgba(0, 0, 0, 0.15);
      min-width: 320px;
      max-width: 400px;
      max-height: 500px;
      overflow: hidden;
      display: flex;
      flex-direction: column;
    }

    .messages-header {
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #f8fafc;
    }

    .messages-header h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
      color: #1f2937;
    }

    .mark-all-read {
      background: none;
      border: none;
      color: #2563eb;
      font-size: 0.85rem;
      cursor: pointer;
      padding: 0.25rem 0.5rem;
      border-radius: 6px;
      transition: background-color 0.2s;
    }

    .mark-all-read:hover {
      background: rgba(37, 99, 235, 0.1);
    }

    .messages-list {
      flex: 1;
      overflow-y: auto;
      max-height: 350px;
    }

    .message-item {
      display: flex;
      align-items: center;
      padding: 1rem 1.5rem;
      border-bottom: 1px solid #f3f4f6;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .message-item:hover {
      background: #f8fafc;
    }

    .message-item.unread {
      background: #eff6ff;
    }

    .message-item.unread:hover {
      background: #dbeafe;
    }

    .message-avatar {
      width: 40px;
      height: 40px;
      border-radius: 50%;
      background: linear-gradient(135deg, #2563eb 0%, #1e40af 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      font-weight: 600;
      font-size: 1rem;
      margin-right: 1rem;
      flex-shrink: 0;
    }

    .message-content {
      flex: 1;
      min-width: 0;
    }

    .message-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.25rem;
    }

    .client-name {
      font-weight: 600;
      color: #1f2937;
      font-size: 0.9rem;
    }

    .message-time {
      font-size: 0.75rem;
      color: #6b7280;
    }

    .message-preview {
      font-size: 0.85rem;
      color: #6b7280;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .message-indicator {
      margin-left: 0.5rem;
    }

    .unread-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #2563eb;
      display: block;
    }

    .no-messages {
      padding: 2rem 1.5rem;
      text-align: center;
      color: #6b7280;
    }

    .no-messages i {
      font-size: 2rem;
      margin-bottom: 0.5rem;
      display: block;
    }

    .messages-footer {
      padding: 1rem 1.5rem;
      border-top: 1px solid #e5e7eb;
      background: #f8fafc;
    }

    .view-all-messages {
      width: 100%;
      padding: 0.75rem 1rem;
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 8px;
      font-size: 0.9rem;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s;
    }

    .view-all-messages:hover {
      background: #1d4ed8;
    }

    /* Quick Reply Styles */
    .quick-reply-section {
      border-top: 1px solid #e5e7eb;
      background: #f8fafc;
      padding: 1rem 1.5rem;
    }

    .quick-reply-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .quick-reply-header span {
      font-weight: 600;
      color: #1f2937;
      font-size: 0.9rem;
    }

    .close-reply {
      background: none;
      border: none;
      font-size: 1.2rem;
      color: #6b7280;
      cursor: pointer;
      padding: 0;
      width: 24px;
      height: 24px;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      transition: background-color 0.2s;
    }

    .close-reply:hover {
      background: rgba(107, 114, 128, 0.1);
      color: #374151;
    }

    .quick-reply-input {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 0.75rem;
    }

    .quick-reply-input input {
      flex: 1;
      padding: 0.5rem 0.75rem;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      font-size: 0.85rem;
      transition: border-color 0.2s;
    }

    .quick-reply-input input:focus {
      outline: none;
      border-color: #2563eb;
      box-shadow: 0 0 0 3px rgba(37, 99, 235, 0.1);
    }

    .send-reply {
      background: #2563eb;
      color: white;
      border: none;
      border-radius: 6px;
      padding: 0.5rem 0.75rem;
      cursor: pointer;
      transition: background-color 0.2s;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .send-reply:hover:not(:disabled) {
      background: #1d4ed8;
    }

    .send-reply:disabled {
      background: #d1d5db;
      cursor: not-allowed;
    }

    .quick-replies {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .quick-reply-btn {
      background: white;
      border: 1px solid #d1d5db;
      border-radius: 6px;
      padding: 0.375rem 0.75rem;
      font-size: 0.75rem;
      color: #374151;
      cursor: pointer;
      transition: all 0.2s;
    }

    .quick-reply-btn:hover {
      background: #f3f4f6;
      border-color: #9ca3af;
    }

    .quick-reply-btn:active {
      background: #e5e7eb;
    }
  `]
})
export class MessagesComponent implements OnInit {
  @Output() messageAction = new EventEmitter<any>();

  messages: any[] = [];
  unreadMessagesCount = 0;
  selectedMessage: any = null;
  quickReplyText: string = '';

  constructor(private dataService: DataService) {
    this.loadMessages();
  }

  ngOnInit() {
    // Initialize component
  }

  private loadMessages() {
    // Subscribe to messages from DataService
    this.dataService.messages$.subscribe(messages => {
      this.messages = messages;
      this.unreadMessagesCount = messages.reduce((total, message) => total + message.unreadCount, 0);
    });
  }

  onMessageClick(message: any) {
    // Mark message as read
    message.read = true;
    message.unreadCount = 0;
    this.unreadMessagesCount = this.messages.filter(m => !m.read).length;

    // Emit action to parent component
    this.messageAction.emit({
      action: 'open-chat',
      message: message
    });
  }

  markAllAsRead() {
    this.messages.forEach(message => {
      message.read = true;
      message.unreadCount = 0;
    });
    this.unreadMessagesCount = 0;
  }

  viewAllMessages() {
    this.messageAction.emit({
      action: 'view-all-messages'
    });
  }

  formatTime(timestamp: Date): string {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));

    if (minutes < 1) return 'Agora';
    if (minutes < 60) return `${minutes}m`;
    if (hours < 24) return `${hours}h`;
    if (days < 7) return `${days}d`;

    return timestamp.toLocaleDateString('pt-BR');
  }

  // Quick Reply Methods
  closeQuickReply() {
    this.selectedMessage = null;
    this.quickReplyText = '';
  }

  sendQuickReply() {
    if (this.quickReplyText.trim() && this.selectedMessage) {
      // Add message to conversation
      this.dataService.addMessageToConversation(this.selectedMessage.id, {
        sender: 'hairdresser',
        message: this.quickReplyText.trim(),
        timestamp: new Date(),
        read: true
      });

      // Update last message
      this.selectedMessage.lastMessage = this.quickReplyText.trim();
      this.selectedMessage.timestamp = new Date();

      // Emit action
      this.messageAction.emit({
        action: 'quick-reply-sent',
        message: this.selectedMessage,
        reply: this.quickReplyText.trim()
      });

      // Close quick reply
      this.closeQuickReply();
    }
  }

  useQuickReply(text: string) {
    this.quickReplyText = text;
    this.sendQuickReply();
  }
}

import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { DataService } from '../../../shared/data.service';

interface ChatParticipant {
  id: string;
  name: string;
  role: 'admin' | 'hairdresser' | 'client';
}

@Component({
  selector: 'app-hairdressers-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="chat-page">
      <div class="chat-container">
        <aside class="chat-sidebar">
          <div class="sidebar-header">
            <h3>Mensagens</h3>
            <div class="sidebar-search">
              <i class="fas fa-search"></i>
              <input type="text" placeholder="Procurar conversas ou contactos" [(ngModel)]="sidebarSearch" />
            </div>
          </div>

          <div class="sidebar-section" *ngIf="conversations && conversations.length">
            <div class="section-title">Conversas Recentes</div>
            <div class="conversation-item" *ngFor="let conv of filteredConversations()" (click)="openConversationById(conv.id)">
              <div class="avatar status" [class.online]="presence[(conv.participantId || ('client-' + conv.clientName))] === 'online'" [class.away]="presence[(conv.participantId || ('client-' + conv.clientName))] === 'away'" [class.offline]="presence[(conv.participantId || ('client-' + conv.clientName))] !== 'online' && presence[(conv.participantId || ('client-' + conv.clientName))] !== 'away'">{{ getInitials(conv.clientName) }}</div>
              <div class="meta">
                <div class="name">{{ conv.clientName }}</div>
                <div class="last">{{ conv.lastMessage }}</div>
              </div>
              <div class="tags">
                <span class="badge" *ngIf="conv.unreadCount > 0">{{ conv.unreadCount }}</span>
              </div>
            </div>
          </div>

          <div class="sidebar-section">
            <div class="section-title">Contactos</div>
            <div class="contact-item" *ngFor="let u of filteredContacts()" (click)="openConversationWith(u)">
              <div class="avatar status" [class.online]="presence[u.id] === 'online'" [class.away]="presence[u.id] === 'away'" [class.offline]="presence[u.id] !== 'online' && presence[u.id] !== 'away'">{{ getInitials(u.name) }}</div>
              <div class="meta">
                <div class="name">{{ u.name }}</div>
                <div class="role">{{ mapRole(u.role) }}</div>
              </div>
            </div>
          </div>
        </aside>

        <section class="chat-main" *ngIf="activeConversationId; else emptyState">
          <header class="chat-header">
            <div class="info">
              <div class="avatar-large status" [class.online]="activeParticipant && presence[activeParticipant.id] === 'online'" [class.away]="activeParticipant && presence[activeParticipant.id] === 'away'" [class.offline]="activeParticipant && presence[activeParticipant.id] !== 'online' && presence[activeParticipant.id] !== 'away'">{{ activeParticipant ? getInitials(activeParticipant.name) : '?' }}</div>
              <div>
                <div class="name">{{ activeParticipant?.name }}</div>
                <div class="role">{{ activeParticipant ? mapRole(activeParticipant.role) : '' }}</div>
              </div>
            </div>
          </header>

          <div class="chat-messages" #messagesPane>
            <div class="message" *ngFor="let m of activeMessages">
              <div class="bubble" [class.me]="m.sender === 'hairdresser'">{{ m.message }}</div>
              <div class="time">{{ m.timestamp | date:'short' }}</div>
            </div>
          </div>

          <footer class="chat-input">
            <input type="text" placeholder="Escreva a sua mensagem..." [(ngModel)]="composeText" (keyup.enter)="send()" />
            <button class="send-btn" (click)="send()" [disabled]="!composeText.trim()"><i class="fas fa-paper-plane"></i></button>
          </footer>
        </section>

        <ng-template #emptyState>
          <div class="chat-empty">
            <i class="fas fa-comments"></i>
            <p>Selecione uma conversa ou contacto para começar</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    .chat-page { display: block; }
    .chat-container {
      background: #fff;
      border-radius: 12px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.08);
      display: grid;
      grid-template-columns: 320px 1fr;
      min-height: 60vh;
      overflow: hidden;
    }
    .chat-sidebar { background: #f8fafc; border-right: 1px solid #e5e7eb; display: flex; flex-direction: column; }
    .sidebar-header { padding: 12px 12px 0 12px; border-bottom: 1px solid #e5e7eb; }
    .sidebar-header h3 { margin: 0 0 8px 0; font-size: 16px; color: #111827; }
    .sidebar-search { position: relative; margin-bottom: 10px; }
    .sidebar-search i { position: absolute; left: 12px; top: 50%; transform: translateY(-50%); color: #9ca3af; }
    .sidebar-search input { width: 100%; padding: 10px 12px 10px 34px; border: 1px solid #e5e7eb; border-radius: 8px; font-size: 14px; }

    .sidebar-section { padding: 8px 0; overflow-y: auto; }
    .section-title { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.05em; padding: 6px 16px; }

    .conversation-item, .contact-item { display: flex; align-items: center; gap: 10px; padding: 10px 16px; cursor: pointer; }
    .conversation-item:hover, .contact-item:hover { background: #f3f4f6; }

    .avatar { width: 28px; height: 28px; border-radius: 50%; background: var(--primary-color, #2563eb); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; font-size: 12px; position: relative; }
    .avatar.status::after { content: ''; position: absolute; width: 8px; height: 8px; border-radius: 50%; right: -2px; bottom: -2px; border: 2px solid #fff; background: #9ca3af; }
    .avatar.status.online::after { background: #10b981; }
    .avatar.status.away::after { background: #f59e0b; }
    .avatar.status.offline::after { background: #9ca3af; }

    .meta { flex: 1; min-width: 0; }
    .meta .name { font-weight: 600; color: #111827; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .meta .last { font-size: 12px; color: #6b7280; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .tags .badge { background: #ef4444; color: #fff; border-radius: 999px; padding: 0 6px; font-size: 12px; }

    .contact-item .role { font-size: 12px; color: #6b7280; }

    .chat-main { display: flex; flex-direction: column; height: 100%; }
    .chat-header { padding: 12px 16px; border-bottom: 1px solid #e5e7eb; display: flex; align-items: center; justify-content: space-between; }
    .chat-header .info { display: flex; align-items: center; gap: 10px; }
    .avatar-large { width: 40px; height: 40px; border-radius: 50%; background: var(--primary-color, #2563eb); color: #fff; display: flex; align-items: center; justify-content: center; font-weight: 700; }
    .avatar-large.status { position: relative; }
    .avatar-large.status::after { content: ''; position: absolute; width: 10px; height: 10px; border-radius: 50%; right: -2px; bottom: -2px; border: 2px solid #fff; background: #9ca3af; }
    .avatar-large.status.online::after { background: #10b981; }
    .avatar-large.status.away::after { background: #f59e0b; }
    .avatar-large.status.offline::after { background: #9ca3af; }
    .chat-header .name { font-weight: 700; color: #111827; }
    .chat-header .role { font-size: 12px; color: #6b7280; }

    .chat-messages { flex: 1; padding: 12px 16px; overflow-y: auto; background: #fafafa; }
    .message { margin-bottom: 10px; }
    .bubble { display: inline-block; padding: 8px 12px; border-radius: 14px; background: #e5e7eb; color: #111827; max-width: 70%; }
    .bubble.me { background: var(--primary-color, #2563eb); color: #fff; margin-left: auto; display: block; }
    .time { font-size: 11px; color: #9ca3af; margin-top: 2px; }

    .chat-input { display: flex; gap: 8px; padding: 12px 16px; border-top: 1px solid #e5e7eb; background: #fff; }
    .chat-input input { flex: 1; border: 1px solid #e5e7eb; border-radius: 999px; padding: 10px 14px; font-size: 14px; }
    .send-btn { background: var(--primary-color, #2563eb); color: #fff; border: none; border-radius: 999px; padding: 0 14px; cursor: pointer; }
    .send-btn:disabled { opacity: 0.6; cursor: not-allowed; }

    .chat-empty { flex: 1; display: flex; flex-direction: column; align-items: center; justify-content: center; color: #6b7280; padding: 40px; }
    .chat-empty i { font-size: 48px; margin-bottom: 8px; }

    @media (max-width: 900px) {
      .chat-container { grid-template-columns: 1fr; }
      .chat-sidebar { display: none; }
    }
  `]
})
export class HairdressersChatComponent implements OnInit, OnDestroy {
  conversations: any[] = [];
  activeConversationId: number | null = null;
  activeMessages: any[] = [];
  activeParticipant: ChatParticipant | null = null;

  contacts: ChatParticipant[] = [];
  sidebarSearch: string = '';
  composeText: string = '';
  presence: Record<string, 'online' | 'offline' | 'away'> = {};

  private subs: Subscription[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.subs.push(
      this.dataService.messages$.subscribe((msgs) => {
        this.conversations = (msgs || []).sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        if (this.activeConversationId) this.refreshActive();
      })
    );

    this.subs.push(
      this.dataService.presence$.subscribe(p => {
        this.presence = p || {};
      })
    );

    const users = this.dataService.getChatUsers();
    const admin: ChatParticipant = users.admin;
    const hairdressers: ChatParticipant[] = (users.hairdressers || []);
    const clients: ChatParticipant[] = this.dataService.getClientsFromAppointments();

    this.contacts = [admin, ...hairdressers, ...clients];

    // Open a conversation automatically if a chat target is provided (e.g., from notifications "Pedir Feedback")
    this.subs.push(
      this.dataService.chatTarget$.subscribe(target => {
        if (target) {
          const conv = this.dataService.getOrCreateConversationWith({ id: target.id, name: target.name, role: target.role });
          this.openConversationById(conv.id);
          // Optionally send initial subject/message
          const subject = target.subject || 'Solicitação de Feedback sobre Penteado Especial';
          const initial = target.initialMessage || 'Olá, poderia partilhar o seu feedback sobre a solicitação de penteado especial?';
          // Only send auto message if there are no messages yet to avoid duplicates on repeated navs
          const isEmpty = !conv.conversation || conv.conversation.length === 0;
          if (isEmpty) {
            this.dataService.sendChatMessage(conv.id, `[Assunto] ${subject}`);
            this.dataService.sendChatMessage(conv.id, initial);
          }
          this.dataService.setChatTarget(null);
        }
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  getInitials(name: string): string {
    if (!name) return '?';
    const parts = name.trim().split(' ').filter(Boolean);
    return (parts[0][0] + (parts[1] ? parts[1][0] : '')).toUpperCase();
  }

  mapRole(role: string): string {
    switch(role) {
      case 'admin': return 'Administrador';
      case 'hairdresser': return 'Cabeleireiro(a)';
      case 'client': return 'Cliente';
      default: return role;
    }
  }

  filteredConversations() {
    const q = this.sidebarSearch.toLowerCase().trim();
    if (!q) return this.conversations;
    return this.conversations.filter((c: any) => (c.clientName || '').toLowerCase().includes(q));
  }

  filteredContacts() {
    const q = this.sidebarSearch.toLowerCase().trim();
    if (!q) return this.contacts;
    return this.contacts.filter(c => c.name.toLowerCase().includes(q));
  }

  openConversationById(id: number) {
    this.activeConversationId = id;
    const conv = this.conversations.find(c => c.id === id);
    if (conv) {
      this.activeParticipant = {
        id: conv.participantId || `client-${conv.clientName}`,
        name: conv.clientName,
        role: (conv.participantRole || 'client') as any
      };
    }
    this.dataService.markConversationAsRead(id);
    this.refreshActive(true);
  }

  openConversationWith(user: ChatParticipant) {
    const conv = this.dataService.getOrCreateConversationWith(user);
    this.activeConversationId = conv.id;
    this.activeParticipant = user;
    this.dataService.markConversationAsRead(conv.id);
    this.refreshActive(true);
  }

  private refreshActive(scroll = false) {
    const conv = this.conversations.find(c => c.id === this.activeConversationId);
    this.activeMessages = conv ? (conv.conversation || []) : [];
    if (scroll) setTimeout(() => this.scrollToBottom(), 0);
  }

  private scrollToBottom() {
    const panes = document.getElementsByClassName('chat-messages');
    if (panes && panes[0]) panes[0].scrollTop = panes[0].scrollHeight;
  }

  send() {
    const text = this.composeText.trim();
    if (!text || this.activeConversationId == null) return;
    this.dataService.sendChatMessage(this.activeConversationId, text);
    this.composeText = '';
    this.refreshActive(true);
  }
}

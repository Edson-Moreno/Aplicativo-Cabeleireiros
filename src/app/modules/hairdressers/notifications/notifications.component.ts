import { Component, OnDestroy, OnInit } from '@angular/core';
import { CommonModule, DatePipe, NgClass } from '@angular/common';
import { Subscription } from 'rxjs';
import { DataService } from '../../../shared/data.service';
import { Router } from '@angular/router';

@Component({
  selector: 'app-hairdressers-notifications',
  standalone: true,
  imports: [CommonModule, DatePipe, NgClass],
  template: `
    <div class="ntf-page">
      <header class="ntf-header">
        <div class="title-group">
          <h2>Notificações</h2>
          <span class="badge" *ngIf="unreadCount > 0">{{ unreadCount }} não lidas</span>
        </div>
        <div class="header-actions">
          <button class="btn subtle" (click)="markAllAsRead()" [disabled]="!unreadCount">
            <i class="fas fa-check-double"></i>
            Marcar todas como lidas
          </button>
          <button class="btn subtle danger" (click)="clearRead()" [disabled]="!hasRead">
            <i class="fas fa-trash"></i>
            Limpar lidas
          </button>
        </div>
      </header>

      <div class="ntf-body">
        <aside class="filters">
          <div class="filter-title">Filtrar por</div>
          <button class="chip" [class.active]="filter === 'all'" (click)="setFilter('all')">
            <i class="fas fa-inbox"></i>
            Todas
            <span class="count" *ngIf="counts.all">{{ counts.all }}</span>
          </button>
          <button class="chip" [class.active]="filter === 'unread'" (click)="setFilter('unread')">
            <i class="fas fa-envelope-open-text"></i>
            Não lidas
            <span class="count" *ngIf="counts.unread">{{ counts.unread }}</span>
          </button>
          <button class="chip" [class.active]="filter === 'special'" (click)="setFilter('special')">
            <i class="fas fa-star"></i>
            Solicitações Especiais
            <span class="count" *ngIf="counts.special">{{ counts.special }}</span>
          </button>
          <button class="chip" [class.active]="filter === 'admin'" (click)="setFilter('admin')">
            <i class="fas fa-user-shield"></i>
            Atualizações Admin
            <span class="count" *ngIf="counts.admin">{{ counts.admin }}</span>
          </button>
          <button class="chip" [class.active]="filter === 'reminders'" (click)="setFilter('reminders')">
            <i class="fas fa-bell"></i>
            Lembretes
            <span class="count" *ngIf="counts.reminders">{{ counts.reminders }}</span>
          </button>
        </aside>

        <section class="ntf-list" *ngIf="filtered.length; else empty">
          <article class="ntf-card" *ngFor="let n of filtered" [class.unread]="!n.read" [ngClass]="typeClass(n)" (click)="onNotificationClick(n)">
            <div class="color-bar"></div>

            <div class="icon">
              <div class="icon-circle" [ngClass]="iconTone(n)">
                <i class="fas" [ngClass]="iconName(n)"></i>
              </div>
            </div>

            <div class="content">
              <div class="title-row">
                <h3 class="title">{{ n.title }}</h3>
                <time class="time">{{ n.timestamp | date:'short' }}</time>
              </div>
              <p class="message">{{ n.message }}</p>

              <div class="meta" *ngIf="n.clientName || n.hairstyleName || n.appointmentDate || n.appointmentTime || n.status">
                <span class="tag" *ngIf="n.clientName"><i class="fas fa-user"></i>{{ n.clientName }}</span>
                <span class="tag" *ngIf="n.hairstyleName"><i class="fas fa-cut"></i>{{ n.hairstyleName }}</span>
                <span class="tag date" *ngIf="n.appointmentDate"><i class="fas fa-calendar-alt"></i>{{ n.appointmentDate }}</span>
                <span class="tag time" *ngIf="n.appointmentTime"><i class="fas fa-clock"></i>{{ n.appointmentTime }}</span>
                <span class="tag status" *ngIf="n.status" [ngClass]="n.status"><i class="fas fa-info-circle"></i>{{ mapStatus(n.status) }}</span>
              </div>

              <div class="actions">
                <button class="btn ghost" *ngIf="!n.read" (click)="markAsRead(n, $event)"><i class="fas fa-check"></i>Marcar como lida</button>
                <button class="btn ghost danger" (click)="delete(n, $event)"><i class="fas fa-trash-alt"></i>Eliminar</button>
                <ng-container *ngIf="n.type === 'special-time-request' || n.type === 'hairstyle-request'">
                  <button class="btn primary" (click)="confirmSpecial(n, $event)"><i class="fas fa-check-circle"></i>Confirmar</button>
                  <button class="btn warning" (click)="requestFeedback(n, $event)"><i class="fas fa-comment-dots"></i>Pedir Feedback</button>
                  <button class="btn danger" (click)="rejectSpecial(n, $event)"><i class="fas fa-times-circle"></i>Rejeitar</button>
                </ng-container>
              </div>
            </div>
          </article>
        </section>

        <ng-template #empty>
          <div class="empty">
            <div class="empty-illustration">
              <i class="fas fa-bell"></i>
            </div>
            <h3>Sem notificações</h3>
            <p>Quando novas notificações chegarem, aparecerão aqui.</p>
          </div>
        </ng-template>
      </div>
    </div>
  `,
  styles: [`
    :host { display: block; }
    .ntf-page { display: flex; flex-direction: column; gap: 16px; }

    /* Header */
    .ntf-header {
      display: flex; align-items: center; justify-content: space-between; gap: 12px;
      background: linear-gradient(135deg, var(--navbar-bg-start, #2c3e50), var(--navbar-bg-end, #34495e));
      color: #fff; border-radius: 12px; padding: 14px 16px; box-shadow: 0 6px 16px rgba(0,0,0,0.1);
    }
    .title-group { display: flex; align-items: center; gap: 10px; }
    .ntf-header h2 { margin: 0; font-size: 18px; font-weight: 700; }
    .badge { background: rgba(255,255,255,0.18); color: #fff; border: 1px solid rgba(255,255,255,0.25); border-radius: 999px; padding: 4px 10px; font-size: 12px; }

    .header-actions { display: flex; gap: 8px; }

    /* Layout */
    .ntf-body { display: grid; grid-template-columns: 260px 1fr; gap: 16px; }

    /* Filters */
    .filters { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 12px; box-shadow: 0 4px 12px rgba(0,0,0,0.04); position: sticky; top: 86px; height: max-content; }
    .filter-title { font-size: 12px; color: #6b7280; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 8px; }
    .chip { width: 100%; display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 10px; margin: 6px 0; border-radius: 10px; cursor: pointer; border: 1px solid #e5e7eb; background: #f9fafb; color: #374151; transition: all 0.2s ease; }
    .chip i { color: var(--primary-color, #3b82f6); margin-right: auto; }
    .chip .count { background: #111827; color: #fff; border-radius: 999px; padding: 2px 8px; font-size: 12px; }
    .chip:hover { background: #f3f4f6; transform: translateY(-1px); }
    .chip.active { background: #eef2ff; border-color: #c7d2fe; color: #1f2937; box-shadow: inset 0 0 0 1px rgba(59,130,246,0.25); }

    /* List */
    .ntf-list { display: grid; gap: 12px; }
    .ntf-card {
      position: relative; display: grid; grid-template-columns: 10px 54px 1fr; gap: 12px;
      background: #fff; border: 1px solid #e5e7eb; border-radius: 14px; padding: 12px; box-shadow: 0 6px 16px rgba(0,0,0,0.06);
      transition: transform 0.15s ease, box-shadow 0.15s ease, border-color 0.15s ease;
    }
    .ntf-card:hover { transform: translateY(-2px); box-shadow: 0 12px 28px rgba(0,0,0,0.08); }
    .ntf-card.unread { border-color: #dbeafe; background: #f8fbff; }

    .color-bar { border-radius: 12px; }
    .ntf-card.info .color-bar { background: linear-gradient(180deg, #3b82f6, #60a5fa); }
    .ntf-card.success .color-bar { background: linear-gradient(180deg, #10b981, #34d399); }
    .ntf-card.warning .color-bar { background: linear-gradient(180deg, #f59e0b, #fbbf24); }
    .ntf-card.danger .color-bar { background: linear-gradient(180deg, #ef4444, #f87171); }

    .icon { display: flex; align-items: start; justify-content: center; }
    .icon-circle { width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; color: #fff; box-shadow: 0 6px 16px rgba(0,0,0,0.15); }
    .icon-circle.info { background: linear-gradient(135deg, #3b82f6, #60a5fa); }
    .icon-circle.success { background: linear-gradient(135deg, #10b981, #34d399); }
    .icon-circle.warning { background: linear-gradient(135deg, #f59e0b, #fbbf24); }
    .icon-circle.danger { background: linear-gradient(135deg, #ef4444, #f87171); }

    .content { display: flex; flex-direction: column; gap: 8px; }
    .title-row { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
    .title { margin: 0; font-size: 16px; font-weight: 700; color: #111827; }
    .time { color: #6b7280; font-size: 12px; }
    .message { margin: 0; color: #374151; font-size: 14px; line-height: 1.45; }

    .meta { display: flex; gap: 8px; flex-wrap: wrap; }
    .tag { display: inline-flex; align-items: center; gap: 6px; background: #f3f4f6; color: #374151; border: 1px solid #e5e7eb; border-radius: 999px; padding: 4px 10px; font-size: 12px; }
    .tag i { color: var(--primary-color, #3b82f6); }

    .tag.status { background: #eef2ff; border-color: #c7d2fe; }
    .tag.status.pending { background: #fff7ed; border-color: #fed7aa; color: #9a3412; }
    .tag.status.confirmed { background: #ecfdf5; border-color: #a7f3d0; color: #065f46; }
    .tag.status.rejected { background: #fef2f2; border-color: #fecaca; color: #7f1d1d; }
    .tag.status.feedback-requested { background: #eff6ff; border-color: #bfdbfe; color: #1e3a8a; }

    /* Date/Time tags */
    .tag.date { background: #eef2ff; border-color: #c7d2fe; color: #1e3a8a; }
    .tag.time { background: #ecfeff; border-color: #a5f3fc; color: #155e75; }

    .actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; }

    .btn { display: inline-flex; align-items: center; gap: 6px; border: 1px solid transparent; border-radius: 8px; padding: 8px 10px; font-size: 12px; cursor: pointer; transition: all .15s ease; }
    .btn i { font-size: 12px; }

    .btn.primary { background: var(--primary-color, #3b82f6); color: #fff; }
    .btn.primary:hover { filter: brightness(0.95); }

    .btn.warning { background: #f59e0b; color: #fff; border-color: #d97706; }
    .btn.warning:hover { filter: brightness(0.95); }

    .btn.danger { background: #ef4444; color: #fff; border-color: #dc2626; }
    .btn.danger:hover { filter: brightness(0.95); }

    .btn.ghost { background: #fff; color: #374151; border-color: #e5e7eb; }
    .btn.ghost:hover { background: #f9fafb; }

    .btn.subtle { background: rgba(255,255,255,0.15); color: #fff; border-color: rgba(255,255,255,0.3); }
    .btn.subtle:hover { background: rgba(255,255,255,0.22); }
    .btn.subtle.danger { background: rgba(239,68,68,0.15); color: #fff; border-color: rgba(239,68,68,0.35); }

    .empty { background: #fff; border: 1px solid #e5e7eb; border-radius: 12px; padding: 32px; text-align: center; color: #6b7280; box-shadow: 0 4px 12px rgba(0,0,0,0.04); }
    .empty-illustration { display: grid; place-items: center; width: 80px; height: 80px; margin: 0 auto 8px; border-radius: 50%; background: linear-gradient(135deg, #3b82f6, #60a5fa); color: #fff; box-shadow: 0 12px 28px rgba(59,130,246,0.35); }
    .empty-illustration i { font-size: 32px; }

    /* Responsive */
    @media (max-width: 980px) {
      .ntf-body { grid-template-columns: 1fr; }
      .filters { position: static; display: flex; gap: 8px; flex-wrap: wrap; }
      .chip { width: auto; }
    }
  `]
})
export class HairdressersNotificationsComponent implements OnInit, OnDestroy {
  notifications: any[] = [];
  filtered: any[] = [];
  filter: 'all' | 'unread' | 'special' | 'admin' | 'reminders' = 'all';
  counts = { all: 0, unread: 0, special: 0, admin: 0, reminders: 0 };
  unreadCount = 0;
  hasRead = false;

  private subs: Subscription[] = [];

  constructor(private dataService: DataService, private router: Router) {}

  ngOnInit(): void {
    this.subs.push(
      this.dataService.notifications$.subscribe(list => {
        this.notifications = (list || []).slice().sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
        this.updateCounts();
        this.applyFilter();
      })
    );
  }

  ngOnDestroy(): void {
    this.subs.forEach(s => s.unsubscribe());
  }

  setFilter(f: 'all' | 'unread' | 'special' | 'admin' | 'reminders') {
    this.filter = f;
    this.applyFilter();
  }

  applyFilter() {
    switch (this.filter) {
      case 'unread':
        this.filtered = this.notifications.filter(n => !n.read);
        break;
      case 'special':
        this.filtered = this.notifications.filter(n => n.type === 'special-time-request');
        break;
      case 'admin':
        this.filtered = this.notifications.filter(n => n.type === 'admin-update');
        break;
      case 'reminders':
        this.filtered = this.notifications.filter(n => n.type === 'appointment-reminder');
        break;
      default:
        this.filtered = this.notifications;
    }
  }

  updateCounts() {
    const list = this.notifications || [];
    this.counts.all = list.length;
    this.counts.unread = list.filter(n => !n.read).length;
    this.counts.special = list.filter(n => n.type === 'special-time-request').length;
    this.counts.admin = list.filter(n => n.type === 'admin-update').length;
    this.counts.reminders = list.filter(n => n.type === 'appointment-reminder').length;
    this.unreadCount = this.counts.unread;
    this.hasRead = list.some(n => !!n.read);
  }

  iconName(n: any) {
    switch (n.type) {
      case 'special-time-request': return 'fa-star';
      case 'appointment-reminder': return 'fa-bell';
      case 'admin-update': return 'fa-user-shield';
      case 'appointment-delay': return 'fa-clock';
      case 'new-appointment': return 'fa-calendar-plus';
      default: return 'fa-info-circle';
    }
  }

  iconTone(n: any) {
    switch (n.type) {
      case 'special-time-request': return 'warning';
      case 'appointment-reminder': return 'info';
      case 'admin-update': return 'success';
      case 'appointment-delay': return 'danger';
      default: return 'info';
    }
  }

  typeClass(n: any) {
    switch (n.type) {
      case 'special-time-request': return 'warning';
      case 'appointment-reminder': return 'info';
      case 'admin-update': return 'success';
      case 'appointment-delay': return 'danger';
      default: return 'info';
    }
  }

  mapStatus(status: string) {
    if (!status) return '';
    switch (status) {
      case 'pending': return 'pendente';
      case 'confirmed': return 'confirmada';
      case 'rejected': return 'rejeitada';
      case 'feedback-requested': return 'feedback solicitado';
      default: return status;
    }
  }

  markAsRead(n: any, event?: Event) {
    event?.stopPropagation();
    this.dataService.markNotificationAsRead(n.id);
  }

  delete(n: any, event?: Event) {
    event?.stopPropagation();
    this.dataService.deleteNotification(n.id);
  }

  markAllAsRead() {
    (this.notifications || []).forEach(n => {
      if (!n.read) this.dataService.markNotificationAsRead(n.id);
    });
  }

  clearRead() {
    (this.notifications || []).forEach(n => {
      if (n.read) this.dataService.deleteNotification(n.id);
    });
  }

  confirmSpecial(n: any, event?: Event) {
    event?.stopPropagation();
    this.dataService.handleSpecialRequestAction(n.id, 'confirm', { date: new Date().toISOString().split('T')[0], price: 500 });
  }

  rejectSpecial(n: any, event?: Event) {
    event?.stopPropagation();
    this.dataService.handleSpecialRequestAction(n.id, 'reject');
  }

  requestFeedback(n: any, event?: Event) {
    event?.stopPropagation();
    this.dataService.handleSpecialRequestAction(n.id, 'feedback');
    // Open chat with this client and prefill subject/message based on type
    let subject = 'Solicitação de Feedback';
    let initialMessage = `Olá ${n.clientName}, poderia partilhar o seu feedback?`;

    if (n.type === 'special-time-request') {
      subject = 'Solicitação de Horário Especial';
      const timePart = n.appointmentTime ? ` às ${n.appointmentTime}` : '';
      initialMessage = `Olá ${n.clientName}, poderia partilhar o seu feedback sobre a sua solicitação de horário especial${timePart}?`;
    } else if (n.type === 'hairstyle-request') {
      subject = 'Solicitação de Penteado Especial';
      const hair = n.hairstyleName ? ` "${n.hairstyleName}"` : '';
      initialMessage = `Olá ${n.clientName}, poderia partilhar o seu feedback sobre a sua solicitação de penteado especial${hair}?`;
    }

    const target = { id: `client-${n.clientName}`, name: n.clientName, role: 'client', subject, initialMessage } as any;
    this.dataService.setChatTarget(target);
    this.router.navigateByUrl('/hairdressers/chat');
  }

  onNotificationClick(n: any) {
    // Mark as read and route based on type
    this.dataService.markNotificationAsRead(n.id);

    switch (n.type) {
      case 'appointment-reminder':
      case 'new-appointment': {
        this.router.navigate(['/hairdressers/appointments'], {
          queryParams: {
            client: n.clientName || '',
            date: n.appointmentDate || '',
            time: n.appointmentTime || ''
          }
        });
        break;
      }
      case 'special-time-request':
      case 'hairstyle-request': {
        this.router.navigate(['/hairdressers/special-requests'], {
          queryParams: {
            client: n.clientName || '',
            time: n.appointmentTime || '',
            id: n.specialRequestId || ''
          }
        });
        break;
      }
      default:
        // For other types keep user on page or navigate to a general destination if needed
        break;
    }
  }
}

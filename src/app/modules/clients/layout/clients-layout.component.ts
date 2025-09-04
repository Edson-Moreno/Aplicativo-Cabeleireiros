import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-clients-layout',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <nav class="clients-navbar">
      <div class="nav-container">
        <!-- Left: Menu toggle and salon logo/name -->
        <div class="nav-left">
          <a class="nav-brand" routerLink="/clients">
            <img class="nav-logo" [src]="salonLogoUrl" alt="Logo" />
            <div>
              <div class="nav-title">{{ salonName }}</div>
              <div class="nav-subtitle">Clientes</div>
            </div>
          </a>

          <div class="nav-toggle" (click)="toggleSidebar()" tabindex="0" role="button" aria-label="Abrir menu lateral">
            <span></span>
            <span></span>
            <span></span>
          </div>
        </div>

        <!-- Right: Notifications, messages, user profile -->
        <div class="nav-tools">
          <div class="message-container">
            <button class="message-btn" title="Mensagens">
              <i class="fas fa-envelope"></i>
              <span *ngIf="unreadMessagesCount > 0" class="message-badge">{{ unreadMessagesCount }}</span>
            </button>
          </div>

          <div class="notification-container">
            <button class="notification-btn" title="Notificações">
              <i class="fas fa-bell"></i>
              <span *ngIf="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
            </button>
          </div>

          <div class="nav-user" (click)="toggleUserMenu()">
            <span class="user-name">{{ userName }}</span>
            <img class="user-avatar" [src]="userPhotoUrl" alt="User Photo" />
            <i class="fas fa-chevron-down caret"></i>
            <div *ngIf="showUserMenu" class="user-menu-dropdown" (click)="$event.stopPropagation()">
              <div class="user-menu-header">
                <img class="avatar-large" [src]="userPhotoUrl" alt="Foto do utilizador" />
                <div class="user-meta">
                  <div class="name">{{ userName }}</div>
                  <div class="role">Cliente</div>
                </div>
              </div>
              <div class="menu-list">
                <a routerLink="/clients" class="menu-item">
                  <i class="fas fa-home"></i>
                  Meu Painel
                </a>
                <a routerLink="/clients/appointments" class="menu-item">
                  <i class="fas fa-calendar-check"></i>
                  Meus Agendamentos
                </a>
                <a class="menu-item">
                  <i class="fas fa-cog"></i>
                  Configurações
                </a>
                <button class="menu-item" (click)="toggleTheme($event)">
                  <i class="fas fa-adjust"></i>
                  Alternar Tema
                </button>
                <div class="menu-separator"></div>
                <a class="menu-item">
                  <i class="fas fa-life-ring"></i>
                  Ajuda & Suporte
                </a>
                <div class="menu-separator"></div>
                <button class="menu-item danger" (click)="logout()">
                  <i class="fas fa-sign-out-alt"></i>
                  Sair
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </nav>

    <div class="layout-container">
      <main class="main-content">
        <section class="content">
          <router-outlet></router-outlet>
        </section>
      </main>
    </div>
  `,
  styleUrls: ['./clients-layout.component.scss']
})
export class ClientsLayoutComponent implements OnInit {
  salonName = 'Salão de Beleza';
  salonLogoUrl = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop';
  userName = 'Cliente User';
  userPhotoUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop';
  unreadCount = 0;
  unreadMessagesCount = 0;
  showUserMenu = false;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    // Initialize counts from DataService
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
    });

    this.dataService.messages$.subscribe(messages => {
      this.unreadMessagesCount = messages.reduce((total, message) => total + message.unreadCount, 0);
    });
  }

  toggleSidebar(): void {
    this.dataService.toggleSidebar();
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  toggleTheme(event: Event): void {
    event.stopPropagation();
    // Implement theme toggle logic
    console.log('Alternar tema');
  }

  logout(): void {
    // Implement logout logic
    console.log('Logout');
  }
}

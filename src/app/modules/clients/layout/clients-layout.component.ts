import { Component, OnInit, OnDestroy } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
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
            <button class="message-btn" title="Mensagens" (click)="toggleChatModal()">
              <i class="fas fa-envelope"></i>
              <span *ngIf="unreadMessagesCount > 0" class="message-badge">{{ unreadMessagesCount }}</span>
            </button>
          </div>

          <div class="notification-container">
            <button class="notification-btn" title="Notificações" (click)="openNotifications()">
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
                <a routerLink="/clients/profile" class="menu-item" (click)="closeUserMenu()">
                  <i class="fas fa-user"></i>
                  Meu Perfil
                </a>
                <a routerLink="/clients/my-appointments" class="menu-item" (click)="closeUserMenu()">
                  <i class="fas fa-calendar-check"></i>
                  Meus Agendamentos
                </a>
                <a routerLink="/clients/settings" class="menu-item" (click)="closeUserMenu()">
                  <i class="fas fa-cog"></i>
                  Configurações
                </a>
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


    <div class="layout-container" [class.sidebar-open]="sidebarOpen">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="sidebar-logo">
            <i class="fas fa-cut"></i>
            <span>{{ salonName }}</span>
          </div>
          <button class="sidebar-close" (click)="closeSidebar()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <nav class="sidebar-menu">
          <a routerLink="/clients" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-home"></i>
            <span>Dashboard</span>
          </a>

          <a routerLink="/clients/profile" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-user"></i>
            <span>Meu Perfil</span>
          </a>

          <a routerLink="/clients/my-appointments" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-calendar-check"></i>
            <span>Meus Agendamentos</span>
          </a>

          <a routerLink="/clients" fragment="hairdressers" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-user-tie"></i>
            <span>Cabeleireiros</span>
          </a>

          <a routerLink="/clients" fragment="services" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-cut"></i>
            <span>Serviços</span>
          </a>

          <a routerLink="/clients" fragment="favorites" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-heart"></i>
            <span>Favoritos</span>
          </a>

          <a routerLink="/clients/settings" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-cog"></i>
            <span>Configurações</span>
          </a>


          <a routerLink="/clients" fragment="history" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-history"></i>
            <span>Histórico</span>
          </a>
        </nav>

        <div class="sidebar-footer">
          <div class="user-info-sidebar">
            <img class="user-avatar-sidebar" [src]="userPhotoUrl" alt="User Photo" />
            <div class="user-details">
              <span class="user-name-sidebar">{{ userName }}</span>
              <span class="user-role-sidebar">Cliente</span>
            </div>
          </div>
          <button class="logout-btn" (click)="logout()">
            <i class="fas fa-sign-out-alt"></i>
            <span>Sair</span>
          </button>
        </div>
      </aside>

      <main class="main-content">
        <section class="content">
          <router-outlet></router-outlet>
        </section>
      </main>
    </div>

    <!-- Sidebar Overlay -->
    <div class="sidebar-overlay" [class.active]="sidebarOpen" (click)="closeSidebar()"></div>
  `,
  styleUrls: ['./clients-layout.component.scss']
})
export class ClientsLayoutComponent implements OnInit, OnDestroy {
  salonName = 'Salão de Beleza';
  salonLogoUrl = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop';
  userName = 'Cliente User';
  userPhotoUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop';
  unreadCount = 0;
  unreadMessagesCount = 0;
  showUserMenu = false;
  sidebarOpen = false;
  showChatModal = false;

  constructor(private dataService: DataService, private router: Router) {}

  ngOnInit() {
    // Initialize counts from DataService
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
    });

    this.dataService.messages$.subscribe(messages => {
      this.unreadMessagesCount = messages.reduce((total, message) => total + message.unreadCount, 0);
    });

    // Subscribe to client profile changes for synchronization
    this.dataService.clientProfile$.subscribe(profile => {
      if (profile) {
        this.userName = profile.name || 'Cliente User';
        this.userPhotoUrl = profile.photoUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop';
      }
    });

    // Load initial profile data
    const savedProfile = localStorage.getItem('clientProfile');
    if (savedProfile) {
      try {
        const profile = JSON.parse(savedProfile);
        this.userName = profile.name || 'Cliente User';
        this.userPhotoUrl = profile.photoUrl || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop';
      } catch (e) {
        console.warn('Failed to load client profile from localStorage', e);
      }
    }

    // Initialize theme
    const savedTheme = localStorage.getItem('clientTheme') || 'light';
    this.applyTheme(savedTheme);

    // Add global click listener to close dropdown when clicking outside
    document.addEventListener('click', this.handleGlobalClick.bind(this));
  }

  ngOnDestroy() {
    // Remove global click listener
    document.removeEventListener('click', this.handleGlobalClick.bind(this));
  }

  private handleGlobalClick(event: Event) {
    const target = event.target as HTMLElement;
    const userMenu = document.querySelector('.user-menu-dropdown');
    const userButton = document.querySelector('.nav-user');

    // Close user menu if clicked outside
    if (this.showUserMenu && userMenu && userButton &&
        !userMenu.contains(target) && !userButton.contains(target)) {
      this.showUserMenu = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }

  toggleTheme(event: Event): void {
    event.stopPropagation();

    // Quick theme toggle
    const currentTheme = localStorage.getItem('clientTheme') || 'light';
    const newTheme = currentTheme === 'light' ? 'dark' : 'light';

    // Apply theme immediately
    this.applyTheme(newTheme);

    // Save preference
    localStorage.setItem('clientTheme', newTheme);

    // Show feedback
    alert(`Tema alterado para ${newTheme === 'light' ? 'claro' : 'escuro'}`);
  }

  private applyTheme(theme: string): void {
    const body = document.body;
    if (theme === 'dark') {
      body.classList.add('dark-theme');
    } else {
      body.classList.remove('dark-theme');
    }
  }

  toggleChatModal(): void {
    // Navigate to chat page
    this.router.navigate(['/clients/chat']);
  }

  closeChatModal(): void {
    this.showChatModal = false;
  }

  // Notifications Methods
  openNotifications(): void {
    this.router.navigate(['/clients/notifications']);
  }

  logout(): void {
    // Implement logout logic
    console.log('Logout');
  }
}

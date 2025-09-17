import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-clients-navigation',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <nav class="navbar">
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
            <button class="message-btn" title="Mensagens" [routerLink]="['/clients/chat']">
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
  `,
  styleUrls: ['./clients-navigation.component.scss']
})
export class ClientsNavigationComponent implements OnInit {
  salonName = 'Salão de Beleza';
  salonLogoUrl = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop';
  userName = 'Cliente User';
  userPhotoUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop';
  unreadCount = 0;
  unreadMessagesCount = 0;
  showUserMenu = false;

  constructor(
    private dataService: DataService,
    private router: Router,
    private elementRef: ElementRef,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    // Initialize counts from DataService
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
    });

    // Initialize messages count from DataService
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
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    // Verificar se a sidebar está aberta
    const sidebarVisible = this.dataService.getSidebarVisible();

    if (sidebarVisible) {
      // Verificar se o clique foi fora da sidebar
      const sidebarElement = document.querySelector('.sidebar');
      const hamburgerElement = document.querySelector('.nav-toggle');

      if (sidebarElement && hamburgerElement) {
        const clickedOutsideSidebar = !sidebarElement.contains(event.target as Node);
        const clickedOutsideHamburger = !hamburgerElement.contains(event.target as Node);

        // Se clicou fora da sidebar E fora do hamburger, fechar a sidebar
        if (clickedOutsideSidebar && clickedOutsideHamburger) {
          this.dataService.setSidebarVisible(false);
        }
      }
    }

    // Fechar dropdowns do menu do usuário se clicar fora
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showUserMenu = false;
    }
  }

  toggleSidebar() {
    this.dataService.toggleSidebar();
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  closeUserMenu(): void {
    this.showUserMenu = false;
  }

  openNotifications(): void {
    this.router.navigate(['/clients/notifications']);
  }

  async logout(): Promise<void> {
    try {
      console.log('Iniciando logout do cliente...');

      // Chamar API de logout
      await this.apiService.logout().toPromise();

      console.log('Logout realizado com sucesso na API');

      // Limpar dados locais
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_profile');
      localStorage.removeItem('clientProfile');

      // Fechar menu do usuário
      this.showUserMenu = false;

      // Redirecionar para login
      this.router.navigate(['/auth/login']);

      console.log('Logout completo - redirecionando para login');

    } catch (error) {
      console.error('Erro durante logout:', error);

      // Mesmo com erro na API, fazer logout local
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_profile');
      localStorage.removeItem('clientProfile');
      this.showUserMenu = false;
      this.router.navigate(['/auth/login']);
    }
  }
}
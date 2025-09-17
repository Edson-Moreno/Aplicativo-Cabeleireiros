import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { RouterModule, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-admin-navigation',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <nav class="navbar">
      <div class="nav-container">
        <!-- Left: Menu toggle and salon logo/name -->
        <div class="nav-left">
          <a class="nav-brand" routerLink="/admin/dashboard">
            <img class="nav-logo" [src]="salonLogoUrl" alt="Logo" />
            <div>
              <div class="nav-title">{{ salonName }}</div>
              <div class="nav-subtitle">Administração</div>
            </div>
          </a>

          <div class="nav-toggle" (click)="toggleSidebar()" tabindex="0" role="button" aria-label="Abrir menu lateral">
            <span></span>
            <span></span>
            <span></span>
          </div>

          <!-- Quick Actions Dropdown -->
          <div class="quick-actions-dropdown" *ngIf="false" role="menu" aria-label="Ações rápidas">
            <a routerLink="/admin/dashboard" routerLinkActive="active" (click)="closeDropdown()" class="sidebar-item" role="menuitem" tabindex="0">
              <i class="fas fa-home"></i>
              <span>Dashboard</span>
            </a>
            <a routerLink="/admin/hairdressers" routerLinkActive="active" (click)="closeDropdown()" class="sidebar-item" role="menuitem" tabindex="0">
              <i class="fas fa-user-tie"></i>
              <span>Cabeleireiros</span>
            </a>
            <a routerLink="/admin/clients" routerLinkActive="active" (click)="closeDropdown()" class="sidebar-item" role="menuitem" tabindex="0">
              <i class="fas fa-users"></i>
              <span>Clientes</span>
            </a>
            <a routerLink="/admin/appointments" routerLinkActive="active" (click)="closeDropdown()" class="sidebar-item" role="menuitem" tabindex="0">
              <i class="fas fa-calendar-alt"></i>
              <span>Agendamentos</span>
            </a>
          </div>
        </div>

        <!-- Center: Search bar -->
        <div class="nav-search">
          <div class="search-container">
            <input class="search-input" type="text" placeholder="Buscar usuários, agendamentos..." />
            <button class="search-btn" title="Pesquisar">
              <i class="fas fa-search"></i>
            </button>
          </div>
        </div>

        <!-- Right: System status, notifications, messages, user profile -->
        <div class="nav-tools">
          <!-- System Status -->
          <div class="system-status">
            <div class="status-indicator" [ngClass]="systemStatus" title="Status do Sistema">
              <i class="fas fa-circle"></i>
            </div>
          </div>

          <!-- Quick Stats -->
          <div class="quick-stats">
            <div class="stat-item">
              <i class="fas fa-users"></i>
              <span>{{ activeUsers }}</span>
            </div>
            <div class="stat-item">
              <i class="fas fa-clock"></i>
              <span>{{ pendingAppointments }}</span>
            </div>
          </div>

          <div class="message-container">
            <button class="message-btn" title="Mensagens do Sistema" [routerLink]="['/admin/messages']">
              <i class="fas fa-envelope"></i>
              <span *ngIf="unreadMessagesCount > 0" class="message-badge">{{ unreadMessagesCount }}</span>
            </button>
          </div>

          <div class="notification-container">
            <button class="notification-btn" title="Notificações" [routerLink]="['/admin/notifications']">
              <i class="fas fa-bell"></i>
              <span *ngIf="unreadCount > 0" class="notification-badge">{{ unreadCount }}</span>
            </button>
          </div>

          <!-- Settings -->
          <div class="settings-container">
            <button class="settings-btn" title="Configurações" (click)="toggleSettings()">
              <i class="fas fa-cog"></i>
            </button>
          </div>

          <div class="nav-user" (click)="toggleUserMenu()">
            <span class="user-name">{{ userName }}</span>
            <img class="user-avatar" [src]="userPhotoUrl" alt="User Photo" />
            <i class="fas fa-chevron-down caret"></i>
            <div *ngIf="showUserMenu" class="user-menu-dropdown" (click)="$event.stopPropagation()">
              <div class="user-menu-header">
                <img class="avatar-large" [src]="userPhotoUrl" alt="Foto do administrador" />
                <div class="user-meta">
                  <div class="name">{{ userName }}</div>
                  <div class="role">Administrador</div>
                </div>
              </div>
              <div class="menu-list">
                <a routerLink="/admin/profile" class="menu-item">
                  <i class="fas fa-user-shield"></i>
                  Meu Perfil
                </a>
                <a routerLink="/admin/settings" class="menu-item">
                  <i class="fas fa-cog"></i>
                  Configurações
                </a>
                <a routerLink="/admin/security" class="menu-item">
                  <i class="fas fa-shield-alt"></i>
                  Segurança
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
                <a class="menu-item">
                  <i class="fas fa-file-alt"></i>
                  Documentação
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

    <!-- Sidebar Navigation -->
    <div class="sidebar" [ngClass]="{'active': sidebarVisible}">
      <div class="sidebar-header">
        <div class="sidebar-logo">
          <i class="fas fa-crown"></i>
          <span>Admin Panel</span>
        </div>
        <button class="sidebar-close" (click)="closeSidebar()" title="Fechar menu">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <nav class="sidebar-menu">
        <a routerLink="/admin/dashboard" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
          <i class="fas fa-tachometer-alt"></i>
          <span>Dashboard</span>
        </a>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Gestão de Usuários</div>
          <a routerLink="/admin/hairdressers" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-user-tie"></i>
            <span>Cabeleireiros</span>
          </a>
          <a routerLink="/admin/clients" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-users"></i>
            <span>Clientes</span>
          </a>
          <a routerLink="/admin/user-management" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-user-cog"></i>
            <span>Gestão de Usuários</span>
          </a>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Agendamentos</div>
          <a routerLink="/admin/appointments" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-calendar-alt"></i>
            <span>Todos os Agendamentos</span>
          </a>
          <a routerLink="/admin/appointment-calendar" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-calendar-week"></i>
            <span>Calendário</span>
          </a>
          <a routerLink="/admin/appointment-analytics" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-chart-line"></i>
            <span>Análises</span>
          </a>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Relatórios</div>
          <a routerLink="/admin/financial-reports" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-chart-pie"></i>
            <span>Relatórios Financeiros</span>
          </a>
          <a routerLink="/admin/performance-reports" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-chart-bar"></i>
            <span>Relatórios de Performance</span>
          </a>
          <a routerLink="/admin/export-data" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-download"></i>
            <span>Exportar Dados</span>
          </a>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Sistema</div>
          <a routerLink="/admin/system-settings" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-sliders-h"></i>
            <span>Configurações do Sistema</span>
          </a>
          <a routerLink="/admin/notifications" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-bell"></i>
            <span>Centro de Notificações</span>
          </a>
          <a routerLink="/admin/backup-restore" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-database"></i>
            <span>Backup & Restauração</span>
          </a>
          <a routerLink="/admin/logs" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-file-alt"></i>
            <span>Logs do Sistema</span>
          </a>
        </div>

        <div class="sidebar-section">
          <div class="sidebar-section-title">Ferramentas</div>
          <a routerLink="/admin/marketing" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-bullhorn"></i>
            <span>Marketing</span>
          </a>
          <a routerLink="/admin/support" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-headset"></i>
            <span>Suporte</span>
          </a>
          <a routerLink="/admin/integrations" routerLinkActive="active" class="sidebar-item" (click)="closeSidebar()">
            <i class="fas fa-plug"></i>
            <span>Integrações</span>
          </a>
        </div>
      </nav>

      <div class="sidebar-footer">
        <div class="user-info-sidebar">
          <div class="user-avatar-sidebar">
            <img [src]="userPhotoUrl" alt="Avatar" />
          </div>
          <div class="user-details">
            <div class="user-name-sidebar">{{ userName }}</div>
            <div class="user-role-sidebar">Administrador</div>
          </div>
        </div>
        <button class="logout-btn" (click)="logout()">
          <i class="fas fa-sign-out-alt"></i>
          <span>Sair</span>
        </button>
      </div>
    </div>

    <!-- Sidebar Overlay -->
    <div class="sidebar-overlay" [ngClass]="{'active': sidebarVisible}" (click)="closeSidebar()"></div>
  `,
  styleUrls: ['./admin-navigation.component.scss']
})
export class AdminNavigationComponent implements OnInit {
  salonName = 'Salão de Beleza';
  salonLogoUrl = 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=100&h=100&fit=crop';
  userName = 'Admin User';
  userPhotoUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop';
  unreadCount = 0;
  unreadMessagesCount = 0;
  activeUsers = 24;
  pendingAppointments = 8;
  systemStatus = 'online'; // online, warning, error
  showUserMenu = false;
  sidebarVisible = false;

  constructor(
    private dataService: DataService,
    private router: Router,
    private elementRef: ElementRef
  ) {}

  ngOnInit() {
    // Initialize counts from DataService
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
    });

    // Initialize messages count
    this.unreadMessagesCount = 3; // Mock data

    // Subscribe to sidebar visibility
    this.dataService.sidebarVisible$.subscribe(visible => {
      this.sidebarVisible = visible;
    });
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (this.sidebarVisible) {
      const sidebarElement = document.querySelector('.sidebar');
      const hamburgerElement = document.querySelector('.nav-toggle');

      if (sidebarElement && hamburgerElement) {
        const clickedOutsideSidebar = !sidebarElement.contains(event.target as Node);
        const clickedOutsideHamburger = !hamburgerElement.contains(event.target as Node);

        if (clickedOutsideSidebar && clickedOutsideHamburger) {
          this.closeSidebar();
        }
      }
    }

    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showUserMenu = false;
    }
  }

  toggleSidebar() {
    this.sidebarVisible = !this.sidebarVisible;
    this.dataService.setSidebarVisible(this.sidebarVisible);
  }

  closeSidebar() {
    this.sidebarVisible = false;
    this.dataService.setSidebarVisible(false);
  }

  closeDropdown() {
    // Close any dropdowns
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  toggleSettings(): void {
    // Open settings modal or navigate to settings
    this.router.navigate(['/admin/settings']);
  }

  toggleTheme(event: Event): void {
    event.stopPropagation();
    // Toggle theme logic
    console.log('Toggle theme');
  }

  logout(): void {
    // Close user menu first
    this.showUserMenu = false;

    // Navigate to login page
    this.router.navigate(['/']);
  }
}
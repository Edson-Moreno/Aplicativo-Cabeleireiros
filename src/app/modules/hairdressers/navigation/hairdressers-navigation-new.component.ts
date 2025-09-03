import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';
import { NotificationsComponent } from '../../../shared/notifications/notifications.component';
import { MessagesComponent } from '../../../shared/messages/messages.component';

@Component({
  selector: 'app-hairdressers-navigation-new',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NotificationsComponent, MessagesComponent],
  template: `
    <nav class="navbar">
      <div class="nav-container">
        <!-- Toggle Mobile Menu -->
        <div class="nav-toggle" (click)="toggleMenuDropdown($event)" tabindex="0" role="button" aria-haspopup="true" aria-expanded="{{showMenuDropdown}}">
          <span></span>
          <span></span>
          <span></span>
        </div>

    <!-- Sidebar Menu Below Hamburger -->
    <div class="sidebar-menu-dropdown" *ngIf="showMenuDropdown" role="menu" aria-label="Menu de navegação">
      <a routerLink="/hairdressers/dashboard" class="sidebar-item" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="closeDropdown()" role="menuitem" tabindex="0">
        <i class="fas fa-home"></i>
        <span>Home</span>
      </a>
      <a routerLink="/hairdressers/hairstyles" class="sidebar-item" routerLinkActive="active" (click)="closeDropdown()" role="menuitem" tabindex="0">
        <i class="fas fa-cut"></i>
        <span>Penteados</span>
      </a>
      <a routerLink="/hairdressers/appointments" class="sidebar-item" routerLinkActive="active" (click)="closeDropdown()" role="menuitem" tabindex="0">
        <i class="fas fa-calendar-alt"></i>
        <span>Agendamentos</span>
      </a>
      <a routerLink="/hairdressers/special-requests" class="sidebar-item" routerLinkActive="active" (click)="closeDropdown()" role="menuitem" tabindex="0">
        <i class="fas fa-star"></i>
        <span>Solicitações Especiais</span>
      </a>
      <a routerLink="/hairdressers/reports" class="sidebar-item" routerLinkActive="active" (click)="closeDropdown()" role="menuitem" tabindex="0">
        <i class="fas fa-chart-bar"></i>
        <span>Relatórios</span>
      </a>
    </div>

        <!-- Logo e Brand -->
        <a href="/" class="nav-brand">
          <div class="nav-logo">
            <i class="fas fa-cut"></i>
          </div>
          <div>
            <h1 class="nav-title">Salão de Beleza</h1>
            <p class="nav-subtitle">Sistema de Gestão</p>
          </div>
        </a>

        <!-- Notification Icon moved here -->
        <div class="nav-tools">
          <!-- Theme Toggle Button -->
          <div class="theme-container">
            <button class="theme-toggle-btn"
                    title="Alternar Tema"
                    (click)="toggleTheme()">
              <i class="fas" [class]="colorSettings.theme === 'dark' ? 'fa-sun' : 'fa-moon'"></i>
            </button>
          </div>

          <div class="notification-container">
            <button class="notification-btn" title="Notificações" (click)="toggleNotifications($event)">
              🔔
              <span class="notification-badge" *ngIf="unreadCount > 0">{{ unreadCount }}</span>
            </button>
            <div class="notifications-dropdown" *ngIf="showNotifications">
              <app-notifications (notificationAction)="onNotificationAction($event)"></app-notifications>
            </div>
          </div>
          <div class="message-container">
            <button class="message-btn" title="Mensagens" (click)="toggleMessages($event)">
              <i class="fas fa-envelope"></i>
              <span class="message-badge" *ngIf="unreadMessagesCount > 0">{{ unreadMessagesCount }}</span>
            </button>
            <div class="messages-dropdown" *ngIf="showMessages">
              <app-messages (messageAction)="onMessageAction($event)"></app-messages>
            </div>
          </div>
          <div class="settings-container">
            <button class="settings-btn" title="Configurações" (click)="toggleSettingsModal($event)">
              <i class="fas fa-cog"></i>
            </button>
            <div class="settings-modal" *ngIf="showSettingsModal">
              <div class="settings-modal-content">
                <div class="settings-modal-header">
                  <h3>Configurações do Sistema</h3>
                  <button class="close-btn" (click)="toggleSettingsModal($event)">
                    <i class="fas fa-times"></i>
                  </button>
                </div>
                <div class="settings-modal-body">
                  <div class="settings-options">
                    <button class="settings-option" (click)="showReportSettingsSection()">
                      <i class="fas fa-chart-bar"></i>
                      <span>Personalize suas preferências de relatórios e configurações de exibição</span>
                    </button>
                    <button class="settings-option" (click)="showColorSettingsSection()">
                      <i class="fas fa-palette"></i>
                      <span>Personalização de Cores do seu interface</span>
                    </button>
                  </div>

                  <!-- Report Settings Section -->
                  <div class="settings-section" *ngIf="showReportSettings">
                    <h4>Configurações de Relatórios</h4>
                  <div class="settings-group">
                    <label>
                      <input type="checkbox" [(ngModel)]="reportSettings.showCharts" />
                      Mostrar gráficos nos relatórios
                    </label>
                    <label>
                      <input type="checkbox" [(ngModel)]="reportSettings.showTables" />
                      Mostrar tabelas detalhadas
                    </label>
                    <label>
                      <input type="checkbox" [(ngModel)]="reportSettings.showKPIs" />
                      Mostrar indicadores KPI
                    </label>
                    <label>
                      <input type="checkbox" [(ngModel)]="reportSettings.autoRefresh" />
                      Atualização automática dos dados
                    </label>
                  </div>
                  <div class="settings-group">
                    <label>Período padrão dos relatórios:</label>
                    <select [(ngModel)]="reportSettings.defaultPeriod">
                      <option value="7">Últimos 7 dias</option>
                      <option value="30">Últimos 30 dias</option>
                      <option value="90">Últimos 90 dias</option>
                      <option value="365">Último ano</option>
                    </select>
                  </div>
                  <div class="settings-group">
                    <label>Formato de exportação padrão:</label>
                    <select [(ngModel)]="reportSettings.exportFormat">
                      <option value="pdf">PDF</option>
                      <option value="excel">Excel</option>
                      <option value="csv">CSV</option>
                    </select>
                  </div>
                  <button class="save-btn" (click)="applyReportSettings()">Aplicar Configurações</button>
                  </div>

                  <!-- Color Settings Section -->
                  <div class="settings-section" *ngIf="showColorSettings">
                    <h4>Personalização de Cores</h4>
                    <div class="settings-group">
                      <label for="primaryColor">Cor Principal:</label>
                      <input id="primaryColor" type="color" [(ngModel)]="colorSettings.primary" />
                    </div>
                    <div class="settings-group">
                      <label for="cardBackgroundColor">Cor de Fundo dos Cards:</label>
                      <input id="cardBackgroundColor" type="color" [(ngModel)]="colorSettings.cardBackground" />
                    </div>
                    <div class="settings-group">
                      <label for="linkColor">Cor dos Links:</label>
                      <input id="linkColor" type="color" [(ngModel)]="colorSettings.linkColor" />
                    </div>
                    <div class="settings-group">
                      <label for="sidebarBackground">Cor de Fundo da Barra Lateral:</label>
                      <input id="sidebarBackground" type="color" [(ngModel)]="colorSettings.sidebarBackground" />
                    </div>
                    <div class="settings-group">
                      <label for="sidebarText">Cor do Texto da Barra Lateral:</label>
                      <input id="sidebarText" type="color" [(ngModel)]="colorSettings.sidebarText" />
                    </div>
                    <div class="settings-group">
                      <label for="sidebarHover">Cor de Hover da Barra Lateral:</label>
                      <input id="sidebarHover" type="color" [(ngModel)]="colorSettings.sidebarHover" />
                    </div>
                    <div class="settings-group">
                      <label>Tema:</label>
                      <div class="radio-group">
                        <label>
                          <input type="radio" name="theme" value="light" [(ngModel)]="colorSettings.theme" />
                          Claro
                        </label>
                        <label>
                          <input type="radio" name="theme" value="dark" [(ngModel)]="colorSettings.theme" />
                          Escuro
                        </label>
                      </div>
                    </div>
                    <button class="save-btn" (click)="applyColorSettings()">Aplicar Configurações</button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Menu Desktop -->
        <ul class="nav-menu">
          <!-- Removed Admin, Cabeleireiros, Clientes menu items -->
          <!-- Removed Configurações menu item as per user request -->
        </ul>

        <!-- User Menu -->
        <div class="nav-user">
          <div class="user-avatar">
            <span>A</span>
          </div>
          <div class="user-info">
            <span class="user-name">Admin User</span>
            <span class="user-role">Administrador</span>
          </div>
        </div>
      </div>

      <!-- Mobile Sidebar Menu -->
      <div class="mobile-sidebar" [class.active]="dataService.sidebarVisible$ | async">
        <div class="sidebar-header">
          <div class="sidebar-logo">
            <i class="fas fa-cut"></i>
            <span>Salão de Beleza</span>
          </div>
          <button class="sidebar-close" (click)="toggleSidebar()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="sidebar-menu">
          <a routerLink="/hairdressers/dashboard" class="sidebar-item" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}" (click)="toggleSidebar()">
            <i class="fas fa-home"></i>
            <span>Home</span>
          </a>

          <a routerLink="/hairdressers/hairstyles" class="sidebar-item" routerLinkActive="active" (click)="toggleSidebar()">
            <i class="fas fa-cut"></i>
            <span>Penteados</span>
          </a>

          <a routerLink="/hairdressers/appointments" class="sidebar-item" routerLinkActive="active" (click)="toggleSidebar()">
            <i class="fas fa-calendar-alt"></i>
            <span>Agendamentos</span>
          </a>

          <a routerLink="/hairdressers/availability" class="sidebar-item" routerLinkActive="active" (click)="toggleSidebar()">
            <i class="fas fa-clock"></i>
            <span>Disponibilidade</span>
          </a>

          <a routerLink="/hairdressers/special-requests" class="sidebar-item" routerLinkActive="active" (click)="toggleSidebar()">
            <i class="fas fa-star"></i>
            <span>Solicitações Especiais</span>
          </a>

          <a routerLink="/hairdressers/reports" class="sidebar-item" routerLinkActive="active" (click)="toggleSidebar()">
            <i class="fas fa-chart-bar"></i>
            <span>Relatórios</span>
          </a>
        </div>

        <div class="sidebar-footer">
          <div class="user-info-sidebar">
            <div class="user-avatar-sidebar">
              <span>A</span>
            </div>
            <div class="user-details">
              <span class="user-name-sidebar">Admin User</span>
              <span class="user-role-sidebar">Administrador</span>
            </div>
          </div>
          <button class="logout-btn">
            <i class="fas fa-sign-out-alt"></i>
            <span>Sair</span>
          </button>
        </div>
      </div>

      <!-- Sidebar Overlay -->
      <div class="sidebar-overlay" [class.active]="dataService.sidebarVisible$ | async" (click)="toggleSidebar()"></div>
    </nav>
  `,
  styleUrls: ['./hairdressers-navigation-new.component.scss']
})
export class HairdressersNavigationNewComponent implements OnInit {
  title = 'Salão de Beleza - Cabeleireiros';
  unreadCount = 0;
  showNotifications = false;
  unreadMessagesCount = 0;
  showMessages = false;

  showSettingsModal: boolean = false;
  showReportSettings: boolean = false;
  showColorSettings: boolean = false;

  todayAppointments: any[] = [];

  reportSettings = {
    showCharts: true,
    showTables: true,
    showKPIs: true,
    autoRefresh: false,
    defaultPeriod: '30',
    exportFormat: 'pdf'
  };

  colorSettings = {
    primary: '#3b82f6',
    cardBackground: '#e0e7ff',
    linkColor: '#3b82f6',
    sidebarBackground: '#1e293b',
    sidebarText: '#cbd5e1',
    sidebarHover: '#3b82f6',
    theme: 'light'
  };

  constructor(public dataService: DataService, private elementRef: ElementRef) {}

  ngOnInit(): void {
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
    });

    this.dataService.messages$.subscribe(messages => {
      this.unreadMessagesCount = messages.reduce((total, message) => total + message.unreadCount, 0);
    });

    this.reportSettings = { ...this.dataService.getReportSettings() };
    this.colorSettings = { ...this.dataService.getColorSettings() };

    // Carregar tema salvo na inicialização
    this.dataService.loadSavedTheme();

    // Carregar agendamentos de hoje
    this.loadTodayAppointments();
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showNotifications = false;
      this.showMessages = false;
      this.showUserMenu = false;
      this.showMenuDropdown = false;
    }
  }

  toggleSidebar(): void {
    this.dataService.toggleSidebar();
  }

  toggleNotifications(event: Event): void {
    event.stopPropagation();
    this.showNotifications = !this.showNotifications;
  }

  onNotificationAction(event: any): void {
    console.log('Notification action:', event);
    this.showNotifications = false;
  }

  toggleMessages(event: Event): void {
    event.stopPropagation();
    this.showMessages = !this.showMessages;
  }

  onMessageAction(event: any): void {
    console.log('Message action:', event);
    this.showMessages = false;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  logout(): void {
    // Implement logout logic here
    console.log('Logout clicked');
  }

  toggleSettingsModal(event: Event): void {
    event.stopPropagation();
    this.showSettingsModal = !this.showSettingsModal;
    this.showReportSettings = false;
    this.showColorSettings = false;
  }

  showReportSettingsSection(): void {
    this.showReportSettings = true;
    this.showColorSettings = false;
  }

  showColorSettingsSection(): void {
    this.showColorSettings = true;
    this.showReportSettings = false;
  }

  applyReportSettings(): void {
    this.dataService.updateReportSettings(this.reportSettings);
    alert('Configurações de relatórios aplicadas com sucesso!');
  }

  applyColorSettings(): void {
    this.dataService.updateColorSettings(this.colorSettings);
    this.dataService.applyColorSettings();
    alert('Configurações de cores aplicadas com sucesso!');
  }

  toggleTheme(): void {
    // Alternar entre tema claro e escuro
    const newTheme = this.colorSettings.theme === 'dark' ? 'light' : 'dark';
    this.colorSettings.theme = newTheme;

    // Aplicar as mudanças
    this.dataService.updateColorSettings(this.colorSettings);
    this.dataService.applyColorSettings();

    // Salvar no localStorage
    this.dataService.saveSettings(this.colorSettings);
  }

  showUserMenu: boolean = false;
  showMenuDropdown: boolean = false;

  toggleMenuDropdown(event: Event): void {
    event.stopPropagation();
    this.showMenuDropdown = !this.showMenuDropdown;
    // For debugging
    console.log('toggleMenuDropdown called, showMenuDropdown:', this.showMenuDropdown);
  }

  closeDropdown(): void {
    this.showMenuDropdown = false;
  }

  openSettings(event: Event): void {
    event.stopPropagation();
    this.showMenuDropdown = false;
    this.showSettingsModal = true;
    this.showReportSettings = false;
    this.showColorSettings = false;
  }

  // Método para carregar agendamentos de hoje
  loadTodayAppointments(): void {
    const today = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD
    const allAppointments = this.dataService.getAppointments();

    this.todayAppointments = allAppointments.filter(appointment =>
      appointment.date === today
    ).sort((a, b) => a.time.localeCompare(b.time)); // Ordenar por horário
  }

  // Método para obter texto do status
  getStatusText(status: string): string {
    const statusMap: { [key: string]: string } = {
      'pending': 'Pendente',
      'confirmed': 'Confirmado',
      'completed': 'Concluído',
      'cancelled': 'Cancelado',
      'no-show': 'Faltou'
    };
    return statusMap[status] || status;
  }

  // Método para visualizar agendamento
  viewAppointment(appointment: any): void {
    console.log('Visualizar agendamento:', appointment);
    // Aqui você pode implementar navegação para detalhes do agendamento
    // ou abrir um modal com mais informações
    this.closeDropdown();
  }
}

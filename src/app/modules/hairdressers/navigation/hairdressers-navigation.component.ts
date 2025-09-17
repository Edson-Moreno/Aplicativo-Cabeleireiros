import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { DataService } from '../../../shared/data.service';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-hairdressers-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './hairdressers-navigation.component.html',
  styleUrls: ['./hairdressers-navigation.component.scss']
})
export class HairdressersNavigationComponent implements OnInit {
  title = 'Salão de Beleza - Cabeleireiros';
  unreadCount = 0;
  showNotifications = false;
  unreadMessagesCount = 0;
  showMessages = false; // legacy dropdown not used
  showChatOverlay = false;

  showSettingsModal: boolean = false;
  showReportSettings: boolean = false;
  showColorSettings: boolean = false;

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

  salonLogoUrl: string = 'assets/default-salon-logo.png'; // Placeholder, replace with actual admin-defined logo URL
  salonName: string = 'Salão de Beleza'; // Placeholder, replace with actual salon name from admin

  userPhotoUrl: string = 'assets/default-user-photo.svg';
  userName: string = 'Cabeleireiro';

  showUserMenu: boolean = false;
  sidebarOpen: boolean = false;

  showMenuDropdown: boolean = false;

  // Sound and detection
  private audioCtx: any = null;
  private notificationsInitialized = false;
  private messagesInitialized = false;
  private prevNotificationIds = new Set<number>();
  private prevTotalMessagesCount = 0;

  constructor(
    public dataService: DataService,
    private elementRef: ElementRef,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
      const ids = new Set((notifications || []).map((n: any) => n.id));
      if (this.notificationsInitialized) {
        let hasNew = false;
        ids.forEach(id => { if (!this.prevNotificationIds.has(id)) hasNew = true; });
        if (hasNew) this.playSound('notification');
      }
      this.prevNotificationIds = ids;
      this.notificationsInitialized = true;
    });

    this.dataService.messages$.subscribe(messages => {
      this.unreadMessagesCount = messages.reduce((total, message) => total + message.unreadCount, 0);
      const totalMsgs = (messages || []).reduce((sum: number, m: any) => sum + ((m.conversation && m.conversation.length) ? m.conversation.length : 0), 0);
      if (this.messagesInitialized && totalMsgs > this.prevTotalMessagesCount) {
        this.playSound('message');
      }
      this.prevTotalMessagesCount = totalMsgs;
      this.messagesInitialized = true;
    });

    // Subscribe to user profile updates (name and photo)
    this.dataService.userProfile$.subscribe(profile => {
      if (profile) {
        this.userName = profile.name || this.userName;
        this.userPhotoUrl = profile.photoUrl || this.userPhotoUrl;
      }
    });

    this.reportSettings = { ...this.dataService.getReportSettings() };
    this.colorSettings = { ...this.dataService.getColorSettings() };
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    // Initialize audio context on first user interaction to comply with browser policies
    this.ensureAudio();
    if (!this.elementRef.nativeElement.contains(event.target)) {
      this.showNotifications = false;
      this.showMessages = false;
      this.showUserMenu = false;
      this.showMenuDropdown = false;
    }
  }

  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
    this.dataService.toggleSidebar();
  }

  closeSidebar(): void {
    this.sidebarOpen = false;
    this.dataService.toggleSidebar();
  }

  toggleNotifications(event: Event): void {
    event.stopPropagation();
    this.showNotifications = !this.showNotifications;
    if (this.showNotifications) {
      this.showMessages = false;
    }
  }

  onNotificationAction(event: any): void {
    console.log('Notification action:', event);
    this.showNotifications = false;
  }

  toggleMessages(event: Event): void {
    event.stopPropagation();
    // Open full chat overlay instead of small dropdown
    this.showChatOverlay = true;
    this.showMessages = false;
    this.showNotifications = false;
  }

  onMessageAction(event: any): void {
    console.log('Message action:', event);
    this.showMessages = false;
  }

  closeChatOverlay() {
    this.showChatOverlay = false;
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
  }

  async logout(): Promise<void> {
    try {
      console.log('Iniciando logout...');

      // Chamar API de logout
      await this.apiService.logout().toPromise();

      console.log('Logout realizado com sucesso na API');

      // Limpar dados locais
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user_role');
      localStorage.removeItem('user_profile');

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
      this.showUserMenu = false;
      this.router.navigate(['/auth/login']);
    }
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

  toggleMenuDropdown(event: Event): void {
    event.stopPropagation();
    this.showMenuDropdown = !this.showMenuDropdown;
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

  private ensureAudio() {
    if (!this.audioCtx) {
      const AC: any = (window as any).AudioContext || (window as any).webkitAudioContext;
      if (AC) {
        try {
          this.audioCtx = new AC();
        } catch {}
      }
    }
  }

  private playSound(kind: 'notification' | 'message') {
    // Read user sound settings from saved settings
    const settings = (this.dataService as any).getSettings ? (this.dataService as any).getSettings() : null;
    const soundCfg = settings?.soundSettings || {};

    // Check enable flags
    if (kind === 'notification' && soundCfg.enableNotificationSound === false) return;
    if (kind === 'message' && soundCfg.enableMessageSound === false) return;

    const url = kind === 'notification' ? soundCfg.notificationSoundUrl : soundCfg.messageSoundUrl;

    if (url) {
      try {
        const audio = new Audio(url);
        audio.volume = typeof soundCfg.volume === 'number' ? Math.max(0, Math.min(1, soundCfg.volume)) : 0.8;
        audio.play().catch(() => {});
        return;
      } catch {}
    }

    // Fallback to generated beep if no custom sound set
    if (!this.audioCtx) return;
    const ctx = this.audioCtx as AudioContext;
    const now = ctx.currentTime;

    const makeBeep = (freq: number, start: number, dur: number, vol: number = 0.2) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(vol, start + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(gain).connect(ctx.destination);
      osc.start(start);
      osc.stop(start + dur);
    };

    if (kind === 'notification') {
      makeBeep(1000, now, 0.12);
    } else {
      makeBeep(700, now, 0.12);
      makeBeep(900, now + 0.22, 0.12);
    }
  }

  toggleTheme(event: Event): void {
    // Navegar para a página de Configurações focada em Tema/Cores
    event.stopPropagation();
    this.showUserMenu = false;
    this.showMenuDropdown = false;
    this.router.navigate(['/hairdressers/settings'], { queryParams: { view: 'theme' }});
  }
}

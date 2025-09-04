import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-client-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="client-settings">
      <div class="settings-header">
        <h1><i class="fas fa-cog"></i> Configurações</h1>
        <p>Personalize sua experiência no aplicativo</p>
      </div>

      <!-- Sistema de Abas -->
      <div class="settings-tabs">
        <button
          class="tab-button"
          [class.active]="activeTab === 'notifications'"
          (click)="setActiveTab('notifications')">
          <i class="fas fa-bell"></i>
          <span>Notificações</span>
        </button>

        <button
          class="tab-button"
          [class.active]="activeTab === 'sounds'"
          (click)="setActiveTab('sounds')">
          <i class="fas fa-volume-up"></i>
          <span>Sons</span>
        </button>

        <button
          class="tab-button"
          [class.active]="activeTab === 'appearance'"
          (click)="setActiveTab('appearance')">
          <i class="fas fa-palette"></i>
          <span>Aparência</span>
        </button>
      </div>

      <!-- Conteúdo das Abas -->
      <div class="tab-content">
        <!-- Aba de Notificações -->
        <div *ngIf="activeTab === 'notifications'" class="tab-pane">
          <div class="settings-section">
            <div class="section-header">
              <h2><i class="fas fa-bell"></i> Configurações de Notificações</h2>
              <p>Controle quando e como você recebe notificações</p>
            </div>

            <div class="settings-grid">
              <div class="setting-card">
                <div class="setting-icon">
                  <i class="fas fa-calendar-check"></i>
                </div>
                <div class="setting-content">
                  <h3>Lembretes de Agendamento</h3>
                  <p>Receba lembretes antes dos seus agendamentos</p>
                  <label class="toggle">
                    <input type="checkbox" [(ngModel)]="notificationSettings.appointmentReminders">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-card">
                <div class="setting-icon">
                  <i class="fas fa-clock"></i>
                </div>
                <div class="setting-content">
                  <h3>Confirmações de Horário</h3>
                  <p>Notificações quando seus horários são confirmados</p>
                  <label class="toggle">
                    <input type="checkbox" [(ngModel)]="notificationSettings.appointmentConfirmations">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-card">
                <div class="setting-icon">
                  <i class="fas fa-user-tie"></i>
                </div>
                <div class="setting-content">
                  <h3>Novos Cabeleireiros</h3>
                  <p>Quando novos cabeleireiros se juntam à plataforma</p>
                  <label class="toggle">
                    <input type="checkbox" [(ngModel)]="notificationSettings.newHairdressers">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-card">
                <div class="setting-icon">
                  <i class="fas fa-tags"></i>
                </div>
                <div class="setting-content">
                  <h3>Promoções e Ofertas</h3>
                  <p>Descontos especiais e ofertas exclusivas</p>
                  <label class="toggle">
                    <input type="checkbox" [(ngModel)]="notificationSettings.promotions">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-card">
                <div class="setting-icon">
                  <i class="fas fa-envelope"></i>
                </div>
                <div class="setting-content">
                  <h3>Novas Mensagens</h3>
                  <p>Notificações de mensagens dos cabeleireiros</p>
                  <label class="toggle">
                    <input type="checkbox" [(ngModel)]="notificationSettings.newMessages">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>

              <div class="setting-card">
                <div class="setting-icon">
                  <i class="fas fa-star"></i>
                </div>
                <div class="setting-content">
                  <h3>Avaliações Pendentes</h3>
                  <p>Lembretes para avaliar serviços realizados</p>
                  <label class="toggle">
                    <input type="checkbox" [(ngModel)]="notificationSettings.pendingReviews">
                    <span class="toggle-slider"></span>
                  </label>
                </div>
              </div>
            </div>

            <div class="timing-settings">
              <h3><i class="fas fa-clock"></i> Configurações de Tempo</h3>
              <div class="timing-grid">
                <div class="timing-item">
                  <label for="reminderTime">Antecedência dos lembretes</label>
                  <select id="reminderTime" [(ngModel)]="notificationSettings.reminderTime">
                    <option value="15">15 minutos antes</option>
                    <option value="30">30 minutos antes</option>
                    <option value="60">1 hora antes</option>
                    <option value="120">2 horas antes</option>
                    <option value="1440">1 dia antes</option>
                  </select>
                </div>

                <div class="timing-item">
                  <label for="quietHoursStart">Horário de silêncio - Início</label>
                  <input type="time" id="quietHoursStart" [(ngModel)]="notificationSettings.quietHoursStart">
                </div>

                <div class="timing-item">
                  <label for="quietHoursEnd">Horário de silêncio - Fim</label>
                  <input type="time" id="quietHoursEnd" [(ngModel)]="notificationSettings.quietHoursEnd">
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Aba de Sons -->
        <div *ngIf="activeTab === 'sounds'" class="tab-pane">
          <div class="settings-section">
            <div class="section-header">
              <h2><i class="fas fa-volume-up"></i> Configurações de Som</h2>
              <p>Personalize os sons das notificações</p>
            </div>

            <div class="sound-settings">
              <div class="master-volume">
                <h3>Volume Principal</h3>
                <div class="volume-control">
                  <i class="fas fa-volume-down"></i>
                  <input type="range" min="0" max="100" [(ngModel)]="soundSettings.masterVolume" class="volume-slider">
                  <i class="fas fa-volume-up"></i>
                  <span class="volume-value">{{ soundSettings.masterVolume }}%</span>
                </div>
              </div>

              <div class="sound-types">
                <div class="sound-card">
                  <div class="sound-icon">
                    <i class="fas fa-calendar-check"></i>
                  </div>
                  <div class="sound-content">
                    <h4>Som de Agendamento</h4>
                    <p>Notificações de agendamentos</p>
                    <div class="sound-controls">
                      <label class="toggle">
                        <input type="checkbox" [(ngModel)]="soundSettings.appointmentSoundEnabled">
                        <span class="toggle-slider"></span>
                      </label>
                      <button class="btn-play" (click)="playSound('appointment')" [disabled]="!soundSettings.appointmentSoundEnabled">
                        <i class="fas fa-play"></i>
                        Testar
                      </button>
                    </div>
                  </div>
                </div>

                <div class="sound-card">
                  <div class="sound-icon">
                    <i class="fas fa-envelope"></i>
                  </div>
                  <div class="sound-content">
                    <h4>Som de Mensagem</h4>
                    <p>Notificações de novas mensagens</p>
                    <div class="sound-controls">
                      <label class="toggle">
                        <input type="checkbox" [(ngModel)]="soundSettings.messageSoundEnabled">
                        <span class="toggle-slider"></span>
                      </label>
                      <button class="btn-play" (click)="playSound('message')" [disabled]="!soundSettings.messageSoundEnabled">
                        <i class="fas fa-play"></i>
                        Testar
                      </button>
                    </div>
                  </div>
                </div>

                <div class="sound-card">
                  <div class="sound-icon">
                    <i class="fas fa-bell"></i>
                  </div>
                  <div class="sound-content">
                    <h4>Som de Notificação Geral</h4>
                    <p>Outras notificações do sistema</p>
                    <div class="sound-controls">
                      <label class="toggle">
                        <input type="checkbox" [(ngModel)]="soundSettings.generalSoundEnabled">
                        <span class="toggle-slider"></span>
                      </label>
                      <button class="btn-play" (click)="playSound('general')" [disabled]="!soundSettings.generalSoundEnabled">
                        <i class="fas fa-play"></i>
                        Testar
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="sound-preferences">
                <h3>Preferências Adicionais</h3>
                <div class="preference-grid">
                  <div class="preference-item">
                    <label class="toggle">
                      <input type="checkbox" [(ngModel)]="soundSettings.vibrateEnabled">
                      <span class="toggle-slider"></span>
                    </label>
                    <div class="preference-content">
                      <h4>Vibração</h4>
                      <p>Vibrar o dispositivo nas notificações</p>
                    </div>
                  </div>

                  <div class="preference-item">
                    <label class="toggle">
                      <input type="checkbox" [(ngModel)]="soundSettings.respectQuietHours">
                      <span class="toggle-slider"></span>
                    </label>
                    <div class="preference-content">
                      <h4>Respeitar Horário de Silêncio</h4>
                      <p>Silenciar sons durante o horário configurado</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Aba de Aparência -->
        <div *ngIf="activeTab === 'appearance'" class="tab-pane">
          <div class="settings-section">
            <div class="section-header">
              <h2><i class="fas fa-palette"></i> Aparência</h2>
              <p>Personalize a aparência do aplicativo</p>
            </div>

            <div class="appearance-settings">
              <div class="theme-selector">
                <h3>Tema do Sistema</h3>
                <div class="theme-options">
                  <div class="theme-card" [class.selected]="appearanceSettings.theme === 'light'" (click)="appearanceSettings.theme = 'light'">
                    <div class="theme-preview light">
                      <div class="preview-header"></div>
                      <div class="preview-content"></div>
                    </div>
                    <h4>Tema Claro</h4>
                    <p>Cores claras e suaves</p>
                  </div>

                  <div class="theme-card" [class.selected]="appearanceSettings.theme === 'dark'" (click)="appearanceSettings.theme = 'dark'">
                    <div class="theme-preview dark">
                      <div class="preview-header"></div>
                      <div class="preview-content"></div>
                    </div>
                    <h4>Tema Escuro</h4>
                    <p>Cores escuras para menor fadiga visual</p>
                  </div>

                  <div class="theme-card" [class.selected]="appearanceSettings.theme === 'auto'" (click)="appearanceSettings.theme = 'auto'">
                    <div class="theme-preview auto">
                      <div class="preview-header light"></div>
                      <div class="preview-content dark"></div>
                    </div>
                    <h4>Automático</h4>
                    <p>Adapta ao horário do sistema</p>
                  </div>
                </div>
              </div>

              <div class="font-settings">
                <h3>Tamanho da Fonte</h3>
                <div class="font-size-selector">
                  <button class="font-btn" [class.active]="appearanceSettings.fontSize === 'small'" (click)="appearanceSettings.fontSize = 'small'">
                    A
                  </button>
                  <button class="font-btn" [class.active]="appearanceSettings.fontSize === 'medium'" (click)="appearanceSettings.fontSize = 'medium'">
                    A
                  </button>
                  <button class="font-btn" [class.active]="appearanceSettings.fontSize === 'large'" (click)="appearanceSettings.fontSize = 'large'">
                    A
                  </button>
                </div>
                <div class="font-preview">
                  <p [class]="'font-' + appearanceSettings.fontSize">Este é um exemplo do tamanho da fonte selecionada.</p>
                </div>
              </div>

              <div class="layout-settings">
                <h3>Layout</h3>
                <div class="layout-options">
                  <div class="layout-option">
                    <label class="toggle">
                      <input type="checkbox" [(ngModel)]="appearanceSettings.compactMode">
                      <span class="toggle-slider"></span>
                    </label>
                    <div class="option-content">
                      <h4>Modo Compacto</h4>
                      <p>Reduzir espaçamentos para mais conteúdo na tela</p>
                    </div>
                  </div>

                  <div class="layout-option">
                    <label class="toggle">
                      <input type="checkbox" [(ngModel)]="appearanceSettings.showAnimations">
                      <span class="toggle-slider"></span>
                    </label>
                    <div class="option-content">
                      <h4>Animações</h4>
                      <p>Ativar transições e animações na interface</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Botões de Ação -->
      <div class="settings-actions">
        <button class="btn-secondary" (click)="resetToDefaults()">
          <i class="fas fa-undo"></i>
          Restaurar Padrões
        </button>
        <button class="btn-primary" (click)="saveSettings()">
          <i class="fas fa-save"></i>
          Salvar Configurações
        </button>
      </div>
    </div>
  `,
  styleUrls: ['./settings.component.scss']
})
export class ClientSettingsComponent implements OnInit {
  activeTab: string = 'notifications';

  notificationSettings = {
    appointmentReminders: true,
    appointmentConfirmations: true,
    newHairdressers: false,
    promotions: true,
    newMessages: true,
    pendingReviews: true,
    reminderTime: '60',
    quietHoursStart: '22:00',
    quietHoursEnd: '08:00'
  };

  soundSettings = {
    masterVolume: 80,
    appointmentSoundEnabled: true,
    messageSoundEnabled: true,
    generalSoundEnabled: true,
    vibrateEnabled: true,
    respectQuietHours: true
  };

  appearanceSettings = {
    theme: 'light',
    fontSize: 'medium',
    compactMode: false,
    showAnimations: true
  };

  private audioCtx: any = null;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadSettings();
    this.ensureAudio();
  }

  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  saveSettings(): void {
    const settings = {
      notifications: this.notificationSettings,
      sounds: this.soundSettings,
      appearance: this.appearanceSettings
    };

    // Save to localStorage
    localStorage.setItem('clientSettings', JSON.stringify(settings));

    // Update DataService if needed
    // this.dataService.updateClientSettings(settings);

    alert('Configurações salvas com sucesso!');
  }

  resetToDefaults(): void {
    if (confirm('Tem certeza que deseja restaurar todas as configurações para os valores padrão?')) {
      this.notificationSettings = {
        appointmentReminders: true,
        appointmentConfirmations: true,
        newHairdressers: false,
        promotions: true,
        newMessages: true,
        pendingReviews: true,
        reminderTime: '60',
        quietHoursStart: '22:00',
        quietHoursEnd: '08:00'
      };

      this.soundSettings = {
        masterVolume: 80,
        appointmentSoundEnabled: true,
        messageSoundEnabled: true,
        generalSoundEnabled: true,
        vibrateEnabled: true,
        respectQuietHours: true
      };

      this.appearanceSettings = {
        theme: 'light',
        fontSize: 'medium',
        compactMode: false,
        showAnimations: true
      };

      this.saveSettings();
    }
  }

  loadSettings(): void {
    const savedSettings = localStorage.getItem('clientSettings');
    if (savedSettings) {
      try {
        const settings = JSON.parse(savedSettings);
        if (settings.notifications) {
          this.notificationSettings = { ...this.notificationSettings, ...settings.notifications };
        }
        if (settings.sounds) {
          this.soundSettings = { ...this.soundSettings, ...settings.sounds };
        }
        if (settings.appearance) {
          this.appearanceSettings = { ...this.appearanceSettings, ...settings.appearance };
        }
      } catch (e) {
        console.warn('Failed to load client settings', e);
      }
    }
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

  playSound(type: 'appointment' | 'message' | 'general'): void {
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

    const volume = this.soundSettings.masterVolume / 100;

    switch (type) {
      case 'appointment':
        if (this.soundSettings.appointmentSoundEnabled) {
          makeBeep(800, now, 0.15, volume);
          makeBeep(1000, now + 0.2, 0.15, volume);
        }
        break;
      case 'message':
        if (this.soundSettings.messageSoundEnabled) {
          makeBeep(600, now, 0.12, volume);
          makeBeep(800, now + 0.18, 0.12, volume);
        }
        break;
      case 'general':
        if (this.soundSettings.generalSoundEnabled) {
          makeBeep(700, now, 0.1, volume);
        }
        break;
    }
  }
}
import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-container">
      <div class="profile-header">
        <h1><i class="fas fa-user-circle"></i> Meu Perfil</h1>
        <p>Gerencie suas informações pessoais e preferências</p>
      </div>

      <!-- Profile Photo Section -->
      <section class="profile-section">
        <div class="section-header">
          <h2><i class="fas fa-camera"></i> Foto de Perfil</h2>
        </div>
        <div class="photo-section">
          <div class="current-photo">
            <img [src]="profileData.photoUrl || defaultPhotoUrl" [alt]="profileData.name" class="profile-photo">
            <div class="photo-overlay">
              <button class="btn-upload" (click)="triggerFileInput()">
                <i class="fas fa-camera"></i>
                Alterar Foto
              </button>
            </div>
          </div>
          <input type="file" #fileInput (change)="onFileSelected($event)" accept="image/*" style="display: none;">
          <div class="photo-info">
            <p><strong>Dicas para uma boa foto:</strong></p>
            <ul>
              <li>Use uma foto clara e bem iluminada</li>
              <li>Mostre seu rosto completo</li>
              <li>Formato quadrado recomendado</li>
              <li>Tamanho máximo: 5MB</li>
            </ul>
          </div>
        </div>
      </section>

      <!-- Personal Information -->
      <section class="profile-section">
        <div class="section-header">
          <h2><i class="fas fa-id-card"></i> Informações Pessoais</h2>
        </div>
        <form class="profile-form" (ngSubmit)="savePersonalInfo()">
          <div class="form-grid">
            <div class="form-group">
              <label for="name">Nome Completo *</label>
              <input type="text" id="name" [(ngModel)]="profileData.name" name="name" required>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input type="email" id="email" [(ngModel)]="profileData.email" name="email" required>
            </div>

            <div class="form-group">
              <label for="phone">Telefone</label>
              <input type="tel" id="phone" [(ngModel)]="profileData.phone" name="phone">
            </div>

            <div class="form-group">
              <label for="birthdate">Data de Nascimento</label>
              <input type="date" id="birthdate" [(ngModel)]="profileData.birthdate" name="birthdate">
            </div>

            <div class="form-group">
              <label for="gender">Gênero</label>
              <select id="gender" [(ngModel)]="profileData.gender" name="gender">
                <option value="">Selecione...</option>
                <option value="female">Feminino</option>
                <option value="male">Masculino</option>
                <option value="other">Outro</option>
                <option value="prefer-not-to-say">Prefiro não informar</option>
              </select>
            </div>

            <div class="form-group">
              <label for="address">Endereço</label>
              <input type="text" id="address" [(ngModel)]="profileData.address" name="address" placeholder="Rua, número, bairro">
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="!isPersonalInfoValid()">
              <i class="fas fa-save"></i>
              Salvar Informações
            </button>
          </div>
        </form>
      </section>

      <!-- Password Change -->
      <section class="profile-section">
        <div class="section-header">
          <h2><i class="fas fa-lock"></i> Alterar Palavra-passe</h2>
        </div>
        <form class="profile-form" (ngSubmit)="changePassword()">
          <div class="form-grid">
            <div class="form-group">
              <label for="currentPassword">Palavra-passe Atual *</label>
              <input type="password" id="currentPassword" [(ngModel)]="passwordData.current" name="currentPassword" required>
            </div>

            <div class="form-group">
              <label for="newPassword">Nova Palavra-passe *</label>
              <input type="password" id="newPassword" [(ngModel)]="passwordData.new" name="newPassword" required minlength="8">
              <small class="form-hint">Mínimo 8 caracteres</small>
            </div>

            <div class="form-group">
              <label for="confirmPassword">Confirmar Nova Palavra-passe *</label>
              <input type="password" id="confirmPassword" [(ngModel)]="passwordData.confirm" name="confirmPassword" required>
            </div>
          </div>

          <div class="password-strength" *ngIf="passwordData.new">
            <div class="strength-meter">
              <div class="strength-bar" [class]="getPasswordStrengthClass()"></div>
            </div>
            <span class="strength-text">{{ getPasswordStrengthText() }}</span>
          </div>

          <div class="form-actions">
            <button type="submit" class="btn-primary" [disabled]="!isPasswordValid()">
              <i class="fas fa-key"></i>
              Alterar Palavra-passe
            </button>
          </div>
        </form>
      </section>

      <!-- Preferences -->
      <section class="profile-section">
        <div class="section-header">
          <h2><i class="fas fa-sliders-h"></i> Preferências</h2>
        </div>
        <div class="preferences-grid">
          <div class="preference-card">
            <div class="preference-icon">
              <i class="fas fa-bell"></i>
            </div>
            <div class="preference-content">
              <h3>Notificações</h3>
              <p>Receber lembretes de agendamentos</p>
              <label class="toggle">
                <input type="checkbox" [(ngModel)]="preferences.notifications">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div class="preference-card">
            <div class="preference-icon">
              <i class="fas fa-envelope"></i>
            </div>
            <div class="preference-content">
              <h3>Emails Promocionais</h3>
              <p>Ofertas especiais e novidades</p>
              <label class="toggle">
                <input type="checkbox" [(ngModel)]="preferences.promotionalEmails">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div class="preference-card">
            <div class="preference-icon">
              <i class="fas fa-moon"></i>
            </div>
            <div class="preference-content">
              <h3>Tema Escuro</h3>
              <p>Interface com cores escuras</p>
              <label class="toggle">
                <input type="checkbox" [(ngModel)]="preferences.darkMode" (change)="toggleDarkMode()">
                <span class="toggle-slider"></span>
              </label>
            </div>
          </div>

          <div class="preference-card">
            <div class="preference-icon">
              <i class="fas fa-language"></i>
            </div>
            <div class="preference-content">
              <h3>Idioma</h3>
              <p>Idioma da aplicação</p>
              <select [(ngModel)]="preferences.language">
                <option value="pt">Português</option>
                <option value="en">English</option>
              </select>
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button class="btn-primary" (click)="savePreferences()">
            <i class="fas fa-save"></i>
            Salvar Preferências
          </button>
        </div>
      </section>

    </div>
  `,
  styleUrls: ['./profile.scss']
})
export class Profile implements OnInit {
  defaultPhotoUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop';

  profileData = {
    name: 'Cliente User',
    email: 'cliente@example.com',
    phone: '',
    birthdate: '',
    gender: '',
    address: '',
    photoUrl: ''
  };

  passwordData = {
    current: '',
    new: '',
    confirm: ''
  };

  preferences = {
    notifications: true,
    promotionalEmails: false,
    darkMode: false,
    language: 'pt'
  };

  recentActivities: any[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadProfileData();
    this.loadRecentActivities();
  }

  loadProfileData() {
    // Load from DataService
    const savedProfile = this.dataService.getClientProfile();
    if (savedProfile) {
      this.profileData = { ...this.profileData, ...savedProfile };
    }

    const savedPreferences = localStorage.getItem('clientPreferences');
    if (savedPreferences) {
      this.preferences = { ...this.preferences, ...JSON.parse(savedPreferences) };
    }
  }

  loadRecentActivities() {
    // Mock recent activities
    this.recentActivities = [
      {
        type: 'appointment',
        icon: 'fa-calendar-check',
        description: 'Agendamento confirmado com Maria Silva',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000) // 2 hours ago
      },
      {
        type: 'review',
        icon: 'fa-star',
        description: 'Avaliou o serviço de João Santos',
        timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day ago
      },
      {
        type: 'favorite',
        icon: 'fa-heart',
        description: 'Adicionou Ana Oliveira aos favoritos',
        timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000) // 3 days ago
      }
    ];
  }

  triggerFileInput() {
    const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
    fileInput?.click();
  }

  onFileSelected(event: any) {
    const file = event.target.files[0];
    if (file) {
      // Validate file size (5MB max)
      if (file.size > 5 * 1024 * 1024) {
        alert('Arquivo muito grande. Máximo 5MB.');
        return;
      }

      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Por favor, selecione uma imagem válida.');
        return;
      }

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => {
        this.profileData.photoUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      alert('Foto atualizada com sucesso!');
    }
  }

  savePersonalInfo() {
    if (this.isPersonalInfoValid()) {
      this.dataService.updateClientProfile(this.profileData);
      alert('Informações pessoais salvas com sucesso!');
    }
  }

  isPersonalInfoValid(): boolean {
    return !!(this.profileData.name && this.profileData.email);
  }

  changePassword() {
    if (this.isPasswordValid()) {
      // Here you would call your backend API
      alert('Palavra-passe alterada com sucesso!');
      this.passwordData = { current: '', new: '', confirm: '' };
    }
  }

  isPasswordValid(): boolean {
    return !!(this.passwordData.current &&
              this.passwordData.new &&
              this.passwordData.confirm &&
              this.passwordData.new === this.passwordData.confirm &&
              this.passwordData.new.length >= 8);
  }

  getPasswordStrengthClass(): string {
    const password = this.passwordData.new;
    if (!password) return '';

    let strength = 0;
    if (password.length >= 8) strength++;
    if (/[A-Z]/.test(password)) strength++;
    if (/[a-z]/.test(password)) strength++;
    if (/[0-9]/.test(password)) strength++;
    if (/[^A-Za-z0-9]/.test(password)) strength++;

    if (strength <= 2) return 'weak';
    if (strength <= 3) return 'medium';
    return 'strong';
  }

  getPasswordStrengthText(): string {
    const strengthClass = this.getPasswordStrengthClass();
    switch (strengthClass) {
      case 'weak': return 'Fraca';
      case 'medium': return 'Média';
      case 'strong': return 'Forte';
      default: return '';
    }
  }

  toggleDarkMode() {
    // Implement dark mode toggle
    document.body.classList.toggle('dark-theme', this.preferences.darkMode);
  }

  savePreferences() {
    try {
      localStorage.setItem('clientPreferences', JSON.stringify(this.preferences));
      alert('Preferências salvas com sucesso!');
    } catch (e) {
      console.warn('Failed to save preferences', e);
      alert('Erro ao salvar preferências. Tente novamente.');
    }
  }

  // Statistics methods
  getTotalAppointments(): number {
    try {
      const appointments = this.dataService.getAppointments() || [];
      return appointments.filter((a: any) => a.clientName === this.profileData.name).length;
    } catch {
      return 0;
    }
  }

  getAverageRating(): string {
    // Mock average rating
    return '4.8';
  }

  getFavoriteHairdressersCount(): number {
    try {
      const favorites = JSON.parse(localStorage.getItem('clientFavorites') || '[]');
      return favorites.length;
    } catch {
      return 0;
    }
  }

  getMemberSince(): string {
    // Mock member since date
    return 'Jan 2024';
  }
}

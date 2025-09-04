import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

interface BankAccount {
  id: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  isDefault: boolean;
}

@Component({
  selector: 'app-hairdressers-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="profile">
      <h2>Meu Perfil</h2>

      <!-- Profile Photo Section -->
      <section class="profile-section">
        <div class="section-header">
          <h2><i class="fas fa-camera"></i> Foto de Perfil</h2>
        </div>
        <div class="photo-section">
          <div class="current-photo">
            <img [src]="user.photoUrl || defaultPhotoUrl" [alt]="user.name" class="profile-photo">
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
              <input type="text" id="name" [(ngModel)]="user.name" name="name" required>
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input type="email" id="email" [(ngModel)]="user.email" name="email" required>
            </div>

            <div class="form-group">
              <label for="phone">Telefone</label>
              <input type="tel" id="phone" [(ngModel)]="user.phone" name="phone">
            </div>

            <div class="form-group">
              <label for="birthdate">Data de Nascimento</label>
              <input type="date" id="birthdate" [(ngModel)]="user.birthdate" name="birthdate">
            </div>

            <div class="form-group">
              <label for="gender">Gênero</label>
              <select id="gender" [(ngModel)]="user.gender" name="gender">
                <option value="">Selecione...</option>
                <option value="female">Feminino</option>
                <option value="male">Masculino</option>
                <option value="other">Outro</option>
                <option value="prefer-not-to-say">Prefiro não informar</option>
              </select>
            </div>

            <div class="form-group">
              <label for="address">Endereço</label>
              <input type="text" id="address" [(ngModel)]="user.address" name="address" placeholder="Rua, número, bairro">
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

      <!-- Configurações de Pagamento -->
      <fieldset class="payment-settings">
        <legend>
          <i class="fas fa-credit-card"></i>
          Configurações de Pagamento
        </legend>
        <p class="description">Configure como deseja receber pagamentos pelos seus serviços. O sistema de percentual antecipado ajuda a reduzir faltas de clientes.</p>

        <div class="payment-method-selector">
          <div class="method-card" [class.selected]="paymentMethod === 'free'" (click)="paymentMethod = 'free'">
            <div class="method-icon">
              <i class="fas fa-gift"></i>
            </div>
            <div class="method-content">
              <h4>Sem Pagamento Antecipado</h4>
              <p>Clientes pagam apenas após o serviço</p>
              <small class="method-note">Risco de faltas sem compromisso financeiro</small>
            </div>
            <div class="method-radio">
              <input type="radio" id="free" [(ngModel)]="paymentMethod" name="paymentMethod" value="free" />
              <label for="free"></label>
            </div>
          </div>

          <div class="method-card" [class.selected]="paymentMethod === 'percentage'" (click)="paymentMethod = 'percentage'">
            <div class="method-icon">
              <i class="fas fa-shield-alt"></i>
            </div>
            <div class="method-content">
              <h4>Pagamento Antecipado</h4>
              <p>Cliente paga percentual antes do serviço</p>
              <small class="method-note">Reduz faltas e garante compromisso</small>
            </div>
            <div class="method-radio">
              <input type="radio" id="percentage" [(ngModel)]="paymentMethod" name="paymentMethod" value="percentage" />
              <label for="percentage"></label>
            </div>
          </div>
        </div>

        <div *ngIf="paymentMethod === 'percentage'" class="percentage-config">
          <div class="config-header">
            <i class="fas fa-sliders-h"></i>
            <span>Configurar Percentual</span>
          </div>
          <div class="percentage-selector">
            <label for="paymentPercentage">Selecione o percentual a cobrar:</label>
            <div class="percentage-grid">
              <div
                *ngFor="let percent of [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80]"
                class="percentage-option"
                [class.selected]="paymentPercentage === percent.toString()"
                (click)="paymentPercentage = percent.toString()"
              >
                {{ percent }}%
              </div>
            </div>
            <div class="custom-percentage">
              <label for="customPercent">Ou digite um valor personalizado:</label>
              <input
                type="number"
                id="customPercent"
                [(ngModel)]="paymentPercentage"
                name="customPercent"
                min="1"
                max="100"
                placeholder="Ex: 25"
                class="custom-input"
              >
              <span class="percent-symbol">%</span>
            </div>
          </div>
        </div>

        <div class="payment-summary" *ngIf="paymentMethod === 'percentage'">
          <div class="summary-card">
            <i class="fas fa-shield-alt"></i>
            <div class="summary-content">
              <h5>Como Funciona o Sistema</h5>
              <p>Cliente paga <strong>{{ paymentPercentage }}%</strong> antecipadamente + <strong>{{ (100 - parseInt(paymentPercentage)).toString() }}%</strong> após o serviço</p>
              <small>Exemplo: Serviço de 200 CVE → Cliente paga {{ (200 * parseInt(paymentPercentage) / 100).toFixed(2) }} CVE antes + {{ (200 * (100 - parseInt(paymentPercentage)) / 100).toFixed(2) }} CVE depois</small>
              <div class="benefit-note">
                <i class="fas fa-check-circle"></i>
                <span>Reduz faltas de clientes em até 70%</span>
              </div>
            </div>
          </div>
        </div>

        <div class="action-buttons">
          <button type="button" class="btn-save" (click)="savePaymentSettings()">
            <i class="fas fa-save"></i>
            Salvar Configurações
          </button>
          <button type="button" class="btn-preview" (click)="previewPaymentSettings()">
            <i class="fas fa-eye"></i>
            Visualizar
          </button>
        </div>
      </fieldset>

      <!-- Contas Bancárias -->
      <fieldset *ngIf="paymentMethod === 'percentage'" class="bank-accounts">
        <legend>Contas Bancárias</legend>
        <p class="description">Adicione suas contas bancárias para receber pagamentos:</p>

        <div class="bank-accounts-list">
          <div *ngFor="let account of bankAccounts" class="bank-account-item">
            <div class="account-info">
              <strong>{{ account.bankName }}</strong> - Conta: {{ account.accountNumber }}
              <span *ngIf="account.isDefault" class="default-badge">Padrão</span>
            </div>
            <div class="account-actions">
              <button type="button" (click)="setAsDefault(account)" *ngIf="!account.isDefault">Definir como Padrão</button>
              <button type="button" (click)="removeAccount(account)" class="btn-danger">Remover</button>
            </div>
          </div>
        </div>

        <button type="button" (click)="showAddAccountForm = !showAddAccountForm" class="btn-secondary">
          {{ showAddAccountForm ? 'Cancelar' : 'Adicionar Conta Bancária' }}
        </button>

        <div *ngIf="showAddAccountForm" class="add-account-form">
          <h4>Adicionar Nova Conta</h4>
          <label for="bankName">Nome do Banco:</label>
          <input id="bankName" type="text" [(ngModel)]="newAccount.bankName" name="bankName" />

          <label for="accountNumber">Número da Conta:</label>
          <input id="accountNumber" type="text" [(ngModel)]="newAccount.accountNumber" name="accountNumber" />

          <label for="accountHolder">Titular da Conta:</label>
          <input id="accountHolder" type="text" [(ngModel)]="newAccount.accountHolder" name="accountHolder" />

          <div class="form-actions">
            <button type="button" (click)="addBankAccount()" class="btn-primary">Adicionar Conta</button>
            <button type="button" (click)="cancelAddAccount()" class="btn-secondary">Cancelar</button>
          </div>
        </div>
      </fieldset>

      <!-- Configurações de Status de Clientes -->
      <fieldset class="client-thresholds">
        <legend>Configurações de Status de Clientes</legend>
        <p class="description">Defina a partir de quantas marcações concluídas um cliente recebe determinado status:</p>

        <label for="superStarThreshold">Super Estrela (marcações concluídas):</label>
        <input id="superStarThreshold" type="number" min="1" [(ngModel)]="thresholds.superStarThreshold" name="superStarThreshold" />

        <label for="loyalClientThreshold">Cliente Fiel (marcações concluídas):</label>
        <input id="loyalClientThreshold" type="number" min="1" [(ngModel)]="thresholds.loyalClientThreshold" name="loyalClientThreshold" />

        <label for="appointmentsPerStar">Agendamentos concluídos por estrela:</label>
        <input id="appointmentsPerStar" type="number" min="1" [(ngModel)]="thresholds.appointmentsPerStar" name="appointmentsPerStar" />

        <label for="maxRatingStars">Número máximo de estrelas:</label>
        <input id="maxRatingStars" type="number" min="1" [(ngModel)]="thresholds.maxRatingStars" name="maxRatingStars" />

        <button type="button" (click)="saveThresholds()">Salvar Configurações</button>
      </fieldset>
    </section>
  `,
  styles: [`
    section.profile {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(37, 99, 235, 0.3);
      color: #1f2937;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }
    h2 {
      margin-bottom: 2rem;
      color: #1e40af;
      text-align: center;
      font-weight: 700;
      font-size: 2rem;
    }
    fieldset {
      border: none;
      border-radius: 12px;
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
      background: white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }
    legend {
      font-weight: 700;
      color: #2563eb;
      padding: 0 0.5rem;
      font-size: 1.25rem;
      margin-bottom: 1rem;
      border-bottom: 2px solid var(--primary-color, #2563eb);
      display: inline-block;
    }
    .description {
      color: #4b5563;
      font-size: 1rem;
      margin-bottom: 1.5rem;
      font-style: normal;
    }
    label {
      display: block;
      margin-top: 1rem;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #374151;
    }
    input, select {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }
    input:focus, select:focus {
      border-color: var(--primary-color, #2563eb);
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.2);
      background-color: white;
    }
    input[type="number"] {
      max-width: 150px;
    }
    button {
      margin-top: 1.5rem;
      background: var(--primary-color, #3b82f6);
      color: white;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 700;
      font-size: 1rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 12px rgb(59 130 246 / 0.3);
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }
    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgb(59 130 246 / 0.5);
      background: var(--primary-color, #2563eb);
    }
    .btn-secondary {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      font-weight: 600;
      padding: 0.75rem 1.5rem;
      border: 2px solid #d1d5db;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 1rem;
    }
    .btn-secondary:hover {
      background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
    }
    .payment-options {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .payment-option {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 1rem;
      color: #374151;
    }
    .percentage-settings {
      margin-bottom: 1rem;
    }
    .bank-accounts-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
      margin-bottom: 1rem;
    }
    .bank-account-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      background: #f9fafb;
      box-shadow: 0 2px 6px rgb(0 0 0 / 0.05);
    }
    .account-info {
      font-weight: 600;
      color: #1f2937;
    }
    .default-badge {
      background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
      color: #92400e;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 700;
      margin-left: 1rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }
    .account-actions button {
      background: none;
      border: none;
      color: var(--primary-color, #2563eb);
      font-weight: 700;
      cursor: pointer;
      padding: 0.25rem 0.5rem;
      border-radius: 8px;
      transition: background-color 0.3s ease;
      font-size: 0.9rem;
    }
    .account-actions button:hover {
      background-color: #e0e7ff;
    }
    .btn-danger {
      color: #ef4444;
    }
    .btn-danger:hover {
      background-color: #fee2e2;
    }
    .form-actions {
      display: flex;
      gap: 1rem;
      margin-top: 1rem;
    }
    /* Payment Settings Professional Styles */
    .payment-settings legend {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .payment-settings legend i {
      color: var(--primary-color, #2563eb);
      font-size: 1.25rem;
    }
    .payment-method-selector {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .method-card {
      display: flex;
      align-items: center;
      padding: 1.5rem;
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      background: white;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }
    .method-card:hover {
      border-color: var(--primary-color, #2563eb);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.15);
    }
    .method-card.selected {
      border-color: var(--primary-color, #2563eb);
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.2);
    }
    .method-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--primary-color, #3b82f6);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
      color: white;
      font-size: 1.5rem;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }
    .method-card.selected .method-icon {
      background: var(--primary-color, #1e40af);
    }
    .method-content h4 {
      margin: 0 0 0.5rem 0;
      color: #1f2937;
      font-size: 1.1rem;
      font-weight: 700;
    }
    .method-content p {
      margin: 0;
      color: #6b7280;
      font-size: 0.9rem;
    }
    .method-radio {
      margin-left: auto;
    }
    .method-radio input[type="radio"] {
      display: none;
    }
    .method-radio label {
      width: 24px;
      height: 24px;
      border: 2px solid #d1d5db;
      border-radius: 50%;
      display: block;
      cursor: pointer;
      position: relative;
      transition: all 0.3s ease;
    }
    .method-radio input[type="radio"]:checked + label {
      border-color: var(--primary-color, #2563eb);
      background: var(--primary-color, #2563eb);
    }
    .method-radio input[type="radio"]:checked + label::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      background: white;
      border-radius: 50%;
    }
    .percentage-config {
      background: linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%);
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 2rem;
      border: 1px solid #e2e8f0;
    }
    .config-header {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-bottom: 1.5rem;
      color: var(--primary-color, #2563eb);
      font-weight: 700;
      font-size: 1.1rem;
    }
    .config-header i {
      font-size: 1.1rem;
    }
    .percentage-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(80px, 1fr));
      gap: 0.75rem;
      margin-bottom: 1.5rem;
    }
    .percentage-option {
      padding: 0.75rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      background: white;
      text-align: center;
      cursor: pointer;
      transition: all 0.3s ease;
      font-weight: 600;
      color: #374151;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
    }
    .percentage-option:hover {
      border-color: var(--primary-color, #2563eb);
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.15);
    }
    .percentage-option.selected {
      border-color: var(--primary-color, #2563eb);
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      color: #1e40af;
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
    }
    .custom-percentage {
      position: relative;
      margin-top: 1rem;
    }
    .custom-input {
      padding-right: 3rem;
      font-weight: 600;
    }
    .percent-symbol {
      position: absolute;
      right: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #6b7280;
      font-weight: 700;
      font-size: 1.1rem;
    }
    .payment-summary {
      margin-bottom: 2rem;
    }
    .summary-card {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1.5rem;
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
      border: 1px solid #a7f3d0;
      border-radius: 12px;
      box-shadow: 0 4px 12px rgba(34, 197, 94, 0.1);
    }
    .summary-card i {
      color: #059669;
      font-size: 1.5rem;
    }
    .summary-content h5 {
      margin: 0 0 0.5rem 0;
      color: #065f46;
      font-size: 1rem;
      font-weight: 700;
    }
    .summary-content p {
      margin: 0 0 0.5rem 0;
      color: #047857;
      font-weight: 600;
    }
    .summary-content small {
      color: #065f46;
      opacity: 0.8;
    }
    .benefit-note {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      margin-top: 0.75rem;
      padding: 0.5rem 0.75rem;
      background: rgba(34, 197, 94, 0.1);
      border-radius: 8px;
      border-left: 3px solid #059669;
    }
    .benefit-note i {
      color: #059669;
      font-size: 0.9rem;
    }
    .benefit-note span {
      color: #065f46;
      font-size: 0.85rem;
      font-weight: 600;
    }
    .method-note {
      display: block;
      margin-top: 0.5rem;
      font-size: 0.8rem;
      font-weight: 500;
      color: #6b7280;
      font-style: italic;
    }
    .action-buttons {
      display: flex;
      gap: 1rem;
      justify-content: center;
      margin-top: 2rem;
    }
    .btn-save {
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.3);
    }
    .btn-save:hover {
      background: linear-gradient(135deg, #047857 0%, #065f46 100%);
      box-shadow: 0 8px 24px rgba(5, 150, 105, 0.5);
    }
    .btn-preview {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    }
    .btn-preview:hover {
      background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
      box-shadow: 0 8px 24px rgba(245, 158, 11, 0.5);
    }

    /* Personal info photo preview */
    .photo-section {
      margin-top: 1rem;
    }
    .photo-preview {
      margin-top: 0.5rem;
    }
    .photo-preview img {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      object-fit: cover;
      border: 2px solid #e5e7eb;
      box-shadow: 0 2px 6px rgba(0,0,0,0.06);
    }

    /* Profile Photo Section Styles */
    .profile-section {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
      border: 1px solid #e2e8f0;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    .section-header {
      margin-bottom: 1.5rem;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 1rem;
    }

    .section-header h2 {
      margin: 0;
      color: #1e40af;
      font-size: 1.5rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.75rem;
    }

    .section-header h2 i {
      color: #3b82f6;
      font-size: 1.25rem;
    }

    .photo-section {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 1.5rem;
    }

    .current-photo {
      position: relative;
      width: 150px;
      height: 150px;
      border-radius: 50%;
      overflow: hidden;
      border: 4px solid #e2e8f0;
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .profile-photo {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .photo-overlay {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(59, 130, 246, 0.8);
      display: flex;
      align-items: center;
      justify-content: center;
      opacity: 0;
      transition: opacity 0.3s ease;
      backdrop-filter: blur(2px);
    }

    .current-photo:hover .photo-overlay {
      opacity: 1;
    }

    .btn-upload {
      background: rgba(255, 255, 255, 0.95);
      color: #3b82f6;
      border: 2px solid rgba(255, 255, 255, 0.3);
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      backdrop-filter: blur(10px);
    }

    .btn-upload:hover {
      background: white;
      border-color: white;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.15);
    }

    .btn-upload i {
      font-size: 1rem;
    }

    .photo-info {
      text-align: center;
      max-width: 400px;
    }

    .photo-info p {
      margin: 0 0 1rem 0;
      font-weight: 700;
      color: #1e40af;
      font-size: 1rem;
    }

    .photo-info ul {
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .photo-info li {
      margin-bottom: 0.5rem;
      color: #6b7280;
      font-size: 0.9rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .photo-info li:before {
      content: '✓';
      color: #10b981;
      font-weight: bold;
    }

    /* Personal Information Form Styles */
    .profile-form {
      margin-top: 1.5rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-group label {
      font-weight: 600;
      color: #374151;
      font-size: 0.9rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .form-group input,
    .form-group select {
      padding: 0.875rem 1rem;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: #f9fafb;
      color: #1f2937;
    }

    .form-group input:focus,
    .form-group select:focus {
      border-color: #3b82f6;
      outline: none;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      background: white;
    }

    .form-group input::placeholder {
      color: #9ca3af;
    }

    .form-hint {
      display: block;
      margin-top: 0.25rem;
      font-size: 0.8rem;
      color: #6b7280;
      font-style: italic;
    }

    .form-actions {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding-top: 1.5rem;
      border-top: 2px solid #e2e8f0;
    }

    /* Password Strength Meter */
    .password-strength {
      margin-top: 1rem;
      padding: 1rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 12px;
      border: 1px solid #cbd5e1;
    }

    .strength-meter {
      width: 100%;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      margin-bottom: 0.5rem;
      overflow: hidden;
    }

    .strength-bar {
      height: 100%;
      border-radius: 4px;
      transition: all 0.3s ease;
      width: 100%;
    }

    .strength-bar.weak {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      width: 33%;
    }

    .strength-bar.medium {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      width: 66%;
    }

    .strength-bar.strong {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      width: 100%;
    }

    .strength-text {
      font-size: 0.9rem;
      font-weight: 600;
      color: #374151;
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      border: none;
      padding: 1rem 2rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      transition: all 0.3s ease;
      box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);
    }

    .btn-primary:hover {
      background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
    }

    .btn-primary:disabled {
      background: #9ca3af;
      cursor: not-allowed;
      transform: none;
      box-shadow: 0 2px 8px rgba(156, 163, 175, 0.3);
    }

    .btn-primary i {
      font-size: 1rem;
    }

    @media (max-width: 768px) {
      section.profile {
        padding: 1rem;
        max-width: 100%;
      }
      fieldset {
        padding: 1rem;
      }
      button {
        width: 100%;
        justify-content: center;
      }
      .form-actions {
        flex-direction: column;
      }
      .payment-method-selector {
        grid-template-columns: 1fr;
        gap: 1rem;
      }
      .percentage-grid {
        grid-template-columns: repeat(auto-fit, minmax(70px, 1fr));
        gap: 0.5rem;
      }
      .action-buttons {
        flex-direction: column;
      }
      .method-card {
        padding: 1rem;
      }
      .method-icon {
        width: 50px;
        height: 50px;
        font-size: 1.25rem;
      }

      .profile-section {
        padding: 1.5rem;
      }

      .form-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .current-photo {
        width: 120px;
        height: 120px;
      }

      .photo-info {
        text-align: left;
      }
    }
  `]
})
export class HairdressersProfileComponent implements OnInit {
  defaultPhotoUrl = 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop';

  user = {
    name: 'Edson Moreno',
    email: 'edson@example.com',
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

  thresholds = {
    superStarThreshold: 10,
    loyalClientThreshold: 5,
    appointmentsPerStar: 3,
    maxRatingStars: 5
  };

  // Payment settings
  paymentMethod: string = 'free';
  paymentPercentage: string = '20';

  // Bank accounts
  bankAccounts: BankAccount[] = [];
  showAddAccountForm: boolean = false;
  newAccount: BankAccount = {
    id: '',
    bankName: '',
    accountNumber: '',
    accountHolder: '',
    isDefault: false
  };

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadProfileData();

    // Carregar os limiares atuais do data service
    this.thresholds = this.dataService.getClientThresholds();

    // Load payment settings and bank accounts
    this.loadPaymentSettings();
    this.loadBankAccounts();
  }

  loadProfileData() {
    // Load from DataService
    const savedProfile = this.dataService.getUserProfile();
    if (savedProfile) {
      this.user = { ...this.user, ...savedProfile };
    }
  }

  savePersonalInfo() {
    if (this.isPersonalInfoValid()) {
      this.dataService.updateUserProfile(this.user);
      alert('Informações pessoais salvas com sucesso!');
    }
  }

  savePaymentSettings() {
    this.dataService.updatePaymentSettings({
      method: this.paymentMethod,
      percentage: this.paymentPercentage
    });
    alert('Configurações de pagamento salvas com sucesso!');
  }

  saveThresholds() {
    this.dataService.updateClientThresholds(this.thresholds);
    alert('Configurações de status de clientes salvas com sucesso!');
  }

  loadPaymentSettings() {
    const settings = this.dataService.getPaymentSettings();
    if (settings) {
      this.paymentMethod = settings.method;
      this.paymentPercentage = settings.percentage;
    }
  }

  loadBankAccounts() {
    this.bankAccounts = this.dataService.getBankAccounts();
  }

  addBankAccount() {
    if (this.newAccount.bankName && this.newAccount.accountNumber && this.newAccount.accountHolder) {
      const account: BankAccount = {
        ...this.newAccount,
        id: Date.now().toString(),
        isDefault: this.bankAccounts.length === 0 // First account is default
      };

      this.bankAccounts.push(account);
      this.dataService.saveBankAccount(account);

      // Reset form
      this.newAccount = {
        id: '',
        bankName: '',
        accountNumber: '',
        accountHolder: '',
        isDefault: false
      };

      this.showAddAccountForm = false;
      alert('Conta bancária adicionada com sucesso!');
    } else {
      alert('Por favor, preencha todos os campos.');
    }
  }

  cancelAddAccount() {
    this.newAccount = {
      id: '',
      bankName: '',
      accountNumber: '',
      accountHolder: '',
      isDefault: false
    };
    this.showAddAccountForm = false;
  }

  setAsDefault(account: BankAccount) {
    // Remove default from all accounts
    this.bankAccounts.forEach(acc => acc.isDefault = false);
    // Set this account as default
    account.isDefault = true;
    this.dataService.updateBankAccounts(this.bankAccounts);
    alert('Conta definida como padrão com sucesso!');
  }

  removeAccount(account: BankAccount) {
    if (confirm('Tem certeza que deseja remover esta conta bancária?')) {
      this.bankAccounts = this.bankAccounts.filter(acc => acc.id !== account.id);

      // If removed account was default, set first remaining account as default
      if (account.isDefault && this.bankAccounts.length > 0) {
        this.bankAccounts[0].isDefault = true;
      }

      this.dataService.updateBankAccounts(this.bankAccounts);
      alert('Conta bancária removida com sucesso!');
    }
  }

  parseInt(value: string): number {
    return Number.parseInt(value, 10);
  }

  previewPaymentSettings() {
    alert(`Configuração atual: Método = ${this.paymentMethod}, Percentual = ${this.paymentPercentage}%`);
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
        this.user.photoUrl = e.target?.result as string;
      };
      reader.readAsDataURL(file);

      alert('Foto atualizada com sucesso!');
    }
  }

  onPhotoSelected(event: any) {
    const file: File = event.target.files && event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      this.user.photoUrl = reader.result as string;
    };
    reader.readAsDataURL(file);
  }

  isPersonalInfoValid(): boolean {
    return !!(this.user.name && this.user.email);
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
}

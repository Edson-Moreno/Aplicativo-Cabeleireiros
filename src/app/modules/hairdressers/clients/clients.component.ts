ofimport { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';

interface Client {
  id: number;
  name: string;
  email: string;
  phone: string;
  avatar?: string;
  status: 'active' | 'inactive';
  totalAppointments: number;
  completedAppointments: number;
  cancelledAppointments: number;
  noShowAppointments: number;
  totalSpent: number;
  lastVisit: Date;
  favoriteService: string;
  rating: number;
  loyaltyPoints: number;
  isSuperStar: boolean;
  joinDate: Date;
  preferredServices: string[];
  notes: string;
}

@Component({
  selector: 'app-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="clients-container">
      <!-- Header -->
      <div class="clients-header">
        <div class="header-content">
          <h1><i class="fas fa-users"></i> Meus Clientes</h1>
          <p>Gerencie seus clientes e veja insights valiosos</p>
        </div>
        <div class="header-actions">
          <button class="btn-primary" (click)="openAddClientModal()">
            <i class="fas fa-plus"></i>
            Novo Cliente
          </button>
        </div>
      </div>

      <!-- Statistics Cards -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-user-check"></i>
          </div>
          <div class="stat-content">
            <h3>{{ activeClientsCount }}</h3>
            <p>Clientes Ativos</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-star"></i>
          </div>
          <div class="stat-content">
            <h3>{{ superStarsCount }}</h3>
            <p>Super Stars</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-calendar-alt"></i>
          </div>
          <div class="stat-content">
            <h3>{{ totalAppointments }}</h3>
            <p>Agendamentos Totais</p>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <i class="fas fa-dollar-sign"></i>
          </div>
          <div class="stat-content">
            <h3>CVE {{ totalRevenue | number:'1.0-0' }}</h3>
            <p>Receita Total</p>
          </div>
        </div>
      </div>

      <!-- Filters and Search -->
      <div class="filters-section">
        <div class="search-container">
          <input
            type="text"
            placeholder="Buscar cliente por nome, email ou telefone..."
            [(ngModel)]="searchTerm"
            (input)="filterClients()"
            class="search-input"
          >
          <i class="fas fa-search search-icon"></i>
        </div>

        <div class="filter-buttons">
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'all'"
            (click)="setFilter('all')"
          >
            Todos ({{ clients.length }})
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'active'"
            (click)="setFilter('active')"
          >
            Ativos ({{ activeClientsCount }})
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'inactive'"
            (click)="setFilter('inactive')"
          >
            Inativos ({{ inactiveClientsCount }})
          </button>
          <button
            class="filter-btn"
            [class.active]="activeFilter === 'superstar'"
            (click)="setFilter('superstar')"
          >
            Super Stars ({{ superStarsCount }})
          </button>
        </div>
      </div>

      <!-- Clients Grid -->
      <div class="clients-grid">
        <div
          *ngFor="let client of filteredClients"
          class="client-card"
          [class.superstar]="client.isSuperStar"
        >
          <div class="client-header">
            <div class="client-avatar">
              <span *ngIf="!client.avatar">{{ getInitials(client.name) }}</span>
              <img *ngIf="client.avatar" [src]="client.avatar" [alt]="client.name">
              <div class="status-indicator" [class.active]="client.status === 'active'"></div>
            </div>
            <div class="client-info">
              <h3>{{ client.name }}</h3>
              <p class="client-email">{{ client.email }}</p>
              <p class="client-phone">{{ client.phone }}</p>
            </div>
            <div class="client-actions">
              <button class="action-btn" title="Ver detalhes" (click)="viewClientDetails(client)">
                <i class="fas fa-eye"></i>
              </button>
              <button class="action-btn" title="Editar" (click)="editClient(client)">
                <i class="fas fa-edit"></i>
              </button>

            </div>
          </div>

          <div class="client-stats">
            <div class="stat-item">
              <span class="stat-label">Agendamentos</span>
              <span class="stat-value">{{ client.totalAppointments }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Total Gasto</span>
              <span class="stat-value">CVE {{ client.totalSpent | number:'1.0-0' }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Última Visita</span>
              <span class="stat-value">{{ client.lastVisit | date:'dd/MM/yyyy' }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">Pontos Fidelidade</span>
              <span class="stat-value">{{ client.loyaltyPoints }}</span>
            </div>
          </div>

          <div class="client-preferences">
            <div class="preference-item">
              <i class="fas fa-heart"></i>
              <span>{{ client.favoriteService }}</span>
            </div>
            <div class="rating">
              <ng-container *ngFor="let star of starArray; let i = index">
                <i class="fas fa-star"
                   [class.filled]="i + 1 <= client.rating"
                   [class.half]="i + 1 > client.rating && i + 0.5 <= client.rating"
                   [class.empty]="i + 0.5 > client.rating"></i>
              </ng-container>
              <span class="rating-text">{{ client.rating | number:'1.1-1' }}/{{ maxRatingStars }}</span>
            </div>
          </div>

          <div class="client-badges" *ngIf="client.isSuperStar">
            <span class="badge superstar">
              <i class="fas fa-crown"></i>
              Super Star
            </span>
          </div>
        </div>
      </div>

      <!-- Empty State -->
      <div *ngIf="filteredClients.length === 0" class="empty-state">
        <div class="empty-icon">
          <i class="fas fa-users"></i>
        </div>
        <h3>Nenhum cliente encontrado</h3>
        <p>Não foram encontrados clientes com os critérios de busca.</p>
        <button class="btn-primary" (click)="clearFilters()">
          <i class="fas fa-times"></i>
          Limpar Filtros
        </button>
      </div>
    </div>

    <!-- Client Details Modal -->
    <div *ngIf="selectedClient" class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Detalhes do Cliente</h2>
          <button class="close-btn" (click)="closeModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <div class="client-detail-header">
            <div class="client-avatar-large">
              <span *ngIf="!selectedClient.avatar">{{ getInitials(selectedClient.name) }}</span>
              <img *ngIf="selectedClient.avatar" [src]="selectedClient.avatar" [alt]="selectedClient.name">
            </div>
            <div class="client-detail-info">
              <h3>{{ selectedClient.name }}</h3>
              <p>{{ selectedClient.email }}</p>
              <p>{{ selectedClient.phone }}</p>
              <div class="client-status" [class.active]="selectedClient.status === 'active'">
                {{ selectedClient.status === 'active' ? 'Ativo' : 'Inativo' }}
              </div>
            </div>
          </div>

          <div class="client-detail-stats">
          <div class="detail-stat">
            <h4>Agendamentos Totais</h4>
            <p>{{ selectedClient.totalAppointments }}</p>
          </div>
          <div class="detail-stat">
            <h4>Agendamentos Concluídos</h4>
            <p>{{ selectedClient.completedAppointments }}</p>
          </div>
          <div class="detail-stat">
            <h4>Agendamentos Não Comparecidos</h4>
            <p>{{ selectedClient.noShowAppointments }}</p>
          </div>
          <div class="detail-stat">
            <h4>Total Gasto</h4>
            <p>CVE {{ selectedClient.totalSpent | number:'1.0-0' }}</p>
          </div>
          <div class="detail-stat">
            <h4>Última Visita</h4>
            <p>{{ selectedClient.lastVisit | date:'dd/MM/yyyy' }}</p>
          </div>
          <div class="detail-stat">
            <h4>Pontos Fidelidade</h4>
            <p>{{ selectedClient.loyaltyPoints }}</p>
          </div>
          </div>

          <div class="client-preferences-detail">
            <h4>Preferências</h4>
            <div class="preferences-grid">
              <div class="preference-detail">
                <label>Serviço Favorito:</label>
                <span>{{ selectedClient.favoriteService }}</span>
              </div>
              <div class="preference-detail">
                <label>Avaliação:</label>
                <div class="rating-display">
                  <ng-container *ngFor="let star of starArray; let i = index">
                    <i class="fas fa-star"
                       [class.filled]="i + 1 <= selectedClient.rating"
                       [class.half]="i + 1 > selectedClient.rating && i + 0.5 <= selectedClient.rating"
                       [class.empty]="i + 0.5 > selectedClient.rating"></i>
                  </ng-container>
                  <span>{{ selectedClient.rating }}/5</span>
                </div>
              </div>
            </div>
          </div>

          <div class="client-services">
            <h4>Serviços Preferidos</h4>
            <div class="services-tags">
              <span class="service-tag" *ngFor="let service of selectedClient.preferredServices">
                {{ service }}
              </span>
            </div>
          </div>

          <div class="client-notes" *ngIf="selectedClient.notes">
            <h4>Observações</h4>
            <p>{{ selectedClient.notes }}</p>
          </div>
        </div>

        <div class="modal-footer">
          <button class="btn-secondary" (click)="editClient(selectedClient)">
            <i class="fas fa-edit"></i>
            Editar
          </button>

        </div>
      </div>
    </div>

    <!-- Add Client Modal -->
    <div *ngIf="showAddClientModal" class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Adicionar Novo Cliente</h2>
          <button class="close-btn" (click)="closeModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <form class="client-form">
            <div class="form-group">
              <label for="name">Nome *</label>
              <input
                type="text"
                id="name"
                [(ngModel)]="newClient.name"
                name="name"
                placeholder="Digite o nome completo"
                class="form-input"
                required
              >
            </div>

            <div class="form-group">
              <label for="email">Email *</label>
              <input
                type="email"
                id="email"
                [(ngModel)]="newClient.email"
                name="email"
                placeholder="cliente@email.com"
                class="form-input"
                required
              >
            </div>

            <div class="form-group">
              <label for="phone">Telefone *</label>
              <input
                type="tel"
                id="phone"
                [(ngModel)]="newClient.phone"
                name="phone"
                placeholder="(11) 99999-9999"
                class="form-input"
                required
              >
            </div>

            <div class="form-group">
              <label for="favoriteService">Serviço Favorito</label>
              <select
                id="favoriteService"
                [(ngModel)]="newClient.favoriteService"
                name="favoriteService"
                class="form-input"
              >
                <option value="">Selecione um serviço</option>
                <option *ngFor="let hairstyle of hairstyles" [value]="hairstyle.name">{{ hairstyle.name }}</option>
              </select>
            </div>

            <div class="form-group">
              <label for="rating">Avaliação</label>
              <select
                id="rating"
                [(ngModel)]="newClient.rating"
                name="rating"
                class="form-input"
              >
                <option [value]="5">5 estrelas</option>
                <option [value]="4">4 estrelas</option>
                <option [value]="3">3 estrelas</option>
                <option [value]="2">2 estrelas</option>
                <option [value]="1">1 estrela</option>
              </select>
            </div>

            <div class="form-group">
              <label for="preferredServices">Serviços Preferidos</label>
              <div class="checkbox-group">
                <label class="checkbox-label" *ngFor="let hairstyle of hairstyles">
                  <input
                    type="checkbox"
                    [value]="hairstyle.name"
                    (change)="togglePreferredService(hairstyle.name)"
                    [checked]="newClient.preferredServices?.includes(hairstyle.name)"
                  >
                  {{ hairstyle.name }}
                </label>
              </div>
            </div>

            <div class="form-group">
              <label for="notes">Observações</label>
              <textarea
                id="notes"
                [(ngModel)]="newClient.notes"
                name="notes"
                placeholder="Observações sobre o cliente"
                class="form-textarea"
                rows="4"
              ></textarea>
            </div>
          </form>

          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeModal()">
              <i class="fas fa-times"></i>
              Cancelar
            </button>
            <button class="btn-primary" (click)="saveNewClient()">
              <i class="fas fa-save"></i>
              Salvar Cliente
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit Client Modal -->
    <div *ngIf="showEditClientModal" class="modal-overlay" (click)="closeModal()">
      <div class="modal-content" (click)="$event.stopPropagation()">
        <div class="modal-header">
          <h2>Editar Cliente</h2>
          <button class="close-btn" (click)="closeModal()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="modal-body">
          <form class="client-form">
            <div class="form-group">
              <label for="edit-name">Nome *</label>
              <input
                type="text"
                id="edit-name"
                [(ngModel)]="newClient.name"
                name="editName"
                placeholder="Digite o nome completo"
                class="form-input"
                required
              >
            </div>

            <div class="form-group">
              <label for="edit-email">Email *</label>
              <input
                type="email"
                id="edit-email"
                [(ngModel)]="newClient.email"
                name="editEmail"
                placeholder="cliente@email.com"
                class="form-input"
                required
              >
            </div>

            <div class="form-group">
              <label for="edit-phone">Telefone *</label>
              <input
                type="tel"
                id="edit-phone"
                [(ngModel)]="newClient.phone"
                name="editPhone"
                placeholder="(11) 99999-9999"
                class="form-input"
                required
              >
            </div>

            <div class="form-group">
              <label for="edit-notes">Observações</label>
              <textarea
                id="edit-notes"
                [(ngModel)]="newClient.notes"
                name="editNotes"
                placeholder="Observações sobre o cliente"
                class="form-textarea"
                rows="4"
              ></textarea>
            </div>
          </form>

          <div class="modal-footer">
            <button class="btn-secondary" (click)="closeModal()">
              <i class="fas fa-times"></i>
              Cancelar
            </button>
            <button class="btn-primary" (click)="saveEditedClient()">
              <i class="fas fa-save"></i>
              Salvar Alterações
            </button>
          </div>
        </div>
      </div>
    </div>


  `,
  styles: [`
    .clients-container {
      padding: 2rem;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      color: #1f2937;
      min-height: 100vh;
      overflow: auto;
    }

    .clients-header {
      background: var(--primary-color, #2563eb);
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 10px 30px rgba(37, 99, 235, 0.3);
      color: white;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .clients-header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      margin: 0 0 0.5rem 0;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .clients-header p {
      font-size: 1.1rem;
      opacity: 0.9;
      margin: 0;
      font-weight: 400;
    }

    .header-actions {
      display: flex;
      gap: 1rem;
    }

    .btn-primary {
      background: var(--primary-color, #3b82f6);
      color: white;
      font-weight: 600;
      padding: 0.875rem 1.5rem;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 4px 12px rgb(59 130 246 / 0.3);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgb(59 130 246 / 0.4);
    }

    .btn-secondary {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      font-weight: 600;
      padding: 0.875rem 1.5rem;
      border: 2px solid #d1d5db;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-secondary:hover {
      background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .stat-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .stat-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
    }

    .stat-icon {
      font-size: 2rem;
      color: var(--primary-color, #2563eb);
      background: var(--info-bg, #dbeafe);
      padding: 1rem;
      border-radius: 12px;
    }

    .stat-content h3 {
      font-size: 2rem;
      font-weight: 700;
      color: var(--header-text-color, #1e40af);
      margin: 0;
    }

    .stat-content p {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 0.25rem 0 0 0;
    }

    .filters-section {
      background-color: white;
      border-radius: 16px;
      padding: 1.5rem;
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.05);
      margin-bottom: 2rem;
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .search-container {
      position: relative;
      max-width: 400px;
    }

    .search-input {
      width: 100%;
      padding: 0.875rem 1rem 0.875rem 3rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }

    .search-input:focus {
      border-color: var(--primary-color, #2563eb);
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.1);
      background-color: white;
    }

    .search-icon {
      position: absolute;
      left: 1rem;
      top: 50%;
      transform: translateY(-50%);
      color: #6b7280;
      font-size: 1rem;
    }

    .filter-buttons {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .filter-btn {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      font-weight: 600;
      padding: 0.5rem 1rem;
      border: 2px solid #d1d5db;
      border-radius: 20px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.9rem;
    }

    .filter-btn:hover,
    .filter-btn.active {
      background: var(--primary-color, #2563eb);
      color: white;
      border-color: var(--primary-color, #2563eb);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgb(37 99 235 / 0.3);
    }

    .clients-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .client-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
      position: relative;
      overflow: hidden;
    }

    .client-card::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 4px;
      background: var(--primary-color, #2563eb);
    }

    .client-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
    }

    .client-card.superstar {
      border-color: #f59e0b;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.1);
    }

    .client-card.superstar::before {
      background: linear-gradient(90deg, #f59e0b 0%, #d97706 100%);
    }

    .client-header {
      display: flex;
      align-items: center;
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .client-avatar {
      position: relative;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: var(--primary-color, #2563eb);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 1.5rem;
      font-weight: 700;
      overflow: hidden;
    }

    .client-avatar img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .status-indicator {
      position: absolute;
      bottom: 0;
      right: 0;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      border: 2px solid white;
      background-color: var(--danger-color, #ef4444);
    }

    .status-indicator.active {
      background-color: var(--success-color, #10b981);
    }

    .client-info h3 {
      font-size: 1.2rem;
      font-weight: 700;
      color: var(--header-text-color, #1e40af);
      margin: 0 0 0.25rem 0;
    }

    .client-email,
    .client-phone {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 0.125rem 0;
    }

    .client-actions {
      margin-left: auto;
      display: flex;
      gap: 0.5rem;
    }

    .action-btn {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      border: none;
      border-radius: 8px;
      padding: 0.5rem;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 0.9rem;
    }

    .action-btn:hover {
      background: var(--primary-color, #2563eb);
      color: white;
      transform: translateY(-2px);
    }

    .client-stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
      margin-bottom: 1rem;
    }

    .stat-item {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .stat-label {
      font-size: 0.8rem;
      color: #9ca3af;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stat-value {
      font-size: 0.9rem;
      color: #374151;
      font-weight: 600;
    }

    .client-preferences {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .preference-item {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #6b7280;
    }

    .preference-item i {
      color: #ef4444;
    }

    .rating {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .rating i {
      color: #d1d5db;
      font-size: 0.9rem;
      position: relative;
      display: inline-block;
      width: 0.9rem;
    }

    .rating i.filled {
      color: #f59e0b;
    }

    .rating i.half {
      background: linear-gradient(90deg, #f59e0b 50%, #d1d5db 50%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      text-fill-color: transparent;
      color: #f59e0b; /* fallback */
    }

    .rating i.empty {
      color: #d1d5db;
    }

    .rating-text {
      font-size: 0.8rem;
      color: #6b7280;
      font-weight: 600;
    }

    .client-badges {
      display: flex;
      gap: 0.5rem;
    }

    .badge {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      color: #92400e;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      display: flex;
      align-items: center;
      gap: 0.25rem;
    }

    .badge.superstar {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      color: #92400e;
    }

    .badge i {
      font-size: 0.8rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      background-color: white;
      border-radius: 16px;
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.05);
    }

    .empty-icon {
      font-size: 4rem;
      color: #d1d5db;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      font-size: 1.5rem;
      color: #374151;
      margin-bottom: 0.5rem;
    }

    .empty-state p {
      color: #6b7280;
      margin-bottom: 2rem;
    }

    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0, 0, 0, 0.5);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
    }

    .modal-content {
      background-color: white;
      border-radius: 16px;
      width: 90%;
      max-width: 600px;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgb(0 0 0 / 0.15);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem 2rem;
      border-bottom: 1px solid #e5e7eb;
    }

    .modal-header h2 {
      margin: 0;
      font-size: 1.5rem;
      color: var(--header-text-color, #1e40af);
    }

    .close-btn {
      background: none;
      border: none;
      font-size: 1.5rem;
      cursor: pointer;
      color: #6b7280;
      transition: color 0.3s ease;
    }

    .close-btn:hover {
      color: #374151;
    }

    .modal-body {
      padding: 2rem;
    }

    .client-detail-header {
      display: flex;
      align-items: center;
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .client-avatar-large {
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: var(--primary-color, #2563eb);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      font-weight: 700;
      overflow: hidden;
    }

    .client-avatar-large img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .client-detail-info h3 {
      font-size: 1.5rem;
      color: var(--header-text-color, #1e40af);
      margin: 0 0 0.5rem 0;
    }

    .client-detail-info p {
      color: #6b7280;
      margin: 0.25rem 0;
    }

    .client-status {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      background-color: var(--danger-color, #ef4444);
      color: white;
      margin-top: 0.5rem;
    }

    .client-status.active {
      background-color: var(--success-color, #10b981);
    }

    .client-detail-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .detail-stat {
      text-align: center;
      padding: 1rem;
      background-color: #f8fafc;
      border-radius: 12px;
      border: 1px solid #e5e7eb;
    }

    .detail-stat h4 {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 0 0 0.5rem 0;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .detail-stat p {
      font-size: 1.2rem;
      color: var(--header-text-color, #1e40af);
      margin: 0;
      font-weight: 700;
    }

    .client-preferences-detail,
    .client-services,
    .client-notes {
      margin-bottom: 2rem;
    }

    .client-preferences-detail h4,
    .client-services h4,
    .client-notes h4 {
      font-size: 1.1rem;
      color: var(--header-text-color, #1e40af);
      margin: 0 0 1rem 0;
      font-weight: 600;
    }

    .preferences-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }

    .preference-detail {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .preference-detail label {
      font-size: 0.9rem;
      color: #6b7280;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .rating-display {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .rating-display i {
      color: #d1d5db;
      font-size: 1rem;
    }

    .rating-display i.filled {
      color: #f59e0b;
    }

    .services-tags {
      display: flex;
      flex-wrap: wrap;
      gap: 0.5rem;
    }

    .service-tag {
      background: var(--info-bg, #dbeafe);
      color: var(--header-text-color, #1e40af);
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-size: 0.9rem;
      font-weight: 600;
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding: 1.5rem 2rem;
      border-top: 1px solid #e5e7eb;
    }

    .form-group {
      margin-bottom: 1.5rem;
    }

    .form-group label {
      display: block;
      font-size: 0.9rem;
      color: #374151;
      font-weight: 600;
      margin-bottom: 0.5rem;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .form-input {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }

    .form-input:focus {
      border-color: var(--primary-color, #2563eb);
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.1);
      background-color: white;
    }

    .form-textarea {
      width: 100%;
      padding: 0.875rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
      resize: vertical;
      min-height: 100px;
    }

    .form-textarea:focus {
      border-color: var(--primary-color, #2563eb);
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.1);
      background-color: white;
    }

    .checkbox-group {
      display: flex;
      flex-wrap: wrap;
      gap: 1rem;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      font-size: 0.9rem;
      color: #374151;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 8px;
      transition: background-color 0.3s ease;
    }

    .checkbox-label:hover {
      background-color: #f3f4f6;
    }

    .checkbox-label input[type="checkbox"] {
      width: 16px;
      height: 16px;
      accent-color: var(--primary-color, #2563eb);
    }



    @media (max-width: 768px) {
      .clients-container {
        padding: 1rem;
        gap: 1.5rem;
      }

      .clients-header {
        padding: 1.5rem;
        flex-direction: column;
        gap: 1rem;
        text-align: center;
      }

      .clients-header h1 {
        font-size: 2rem;
      }

      .stats-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .filters-section {
        padding: 1rem;
      }

      .filter-buttons {
        justify-content: center;
      }

      .clients-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .client-header {
        flex-direction: column;
        text-align: center;
        gap: 0.75rem;
      }

      .client-actions {
        margin-left: 0;
        justify-content: center;
      }

      .client-stats {
        grid-template-columns: 1fr;
        gap: 0.5rem;
      }

      .client-preferences {
        flex-direction: column;
        gap: 0.5rem;
        align-items: center;
      }

      .modal-content {
        width: 95%;
        margin: 1rem;
      }

      .modal-body {
        padding: 1.5rem;
      }

      .client-detail-header {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
      }

      .client-detail-stats {
        grid-template-columns: 1fr;
      }

      .preferences-grid {
        grid-template-columns: 1fr;
      }

      .modal-footer {
        flex-direction: column;
        gap: 0.5rem;
      }

      .modal-footer button {
        width: 100%;
        justify-content: center;
      }

      .checkbox-group {
        flex-direction: column;
        gap: 0.75rem;
      }

      .appointment-client-info {
        flex-direction: column;
        text-align: center;
        gap: 1rem;
      }
    }
  `]
})
export class ClientsComponent implements OnInit {
  clients: Client[] = [];
  filteredClients: Client[] = [];
  selectedClient: Client | null = null;
  searchTerm: string = '';
  activeFilter: string = 'all';
  hairstyles: any[] = [];
  maxRatingStars: number = 5;
  private currentThresholds: any = null;

  // Modal states
  showAddClientModal: boolean = false;
  showEditClientModal: boolean = false;

  // Form data
  newClient: Partial<Client> = {};
  editingClient: Client | null = null;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.loadHairstyles();
    this.updateClientStatuses();
    this.subscribeToAppointments();
  }

  updateClientStatuses(): void {
    this.dataService.clientThresholds$.subscribe(thresholds => {
      this.currentThresholds = thresholds;
      this.applyThresholdsToClients();
    });
  }

  loadHairstyles() {
    this.dataService.hairstyles$.subscribe(hairstyles => {
      this.hairstyles = hairstyles;
    });
  }

  loadClients() {
    // This method is now deprecated since clients data will be derived from appointments
  }

  subscribeToAppointments(): void {
    this.dataService.appointments$.subscribe(appointments => {
      // Derive clients from appointments
      const clientMap = new Map<string, Client>();

      appointments.forEach(appointment => {
        const clientKey = `${appointment.clientName}-${appointment.clientEmail}`;
        if (!clientMap.has(clientKey)) {
          clientMap.set(clientKey, {
            id: clientMap.size + 1,
            name: appointment.clientName,
            email: appointment.clientEmail,
            phone: appointment.clientPhone,
            status: 'active',
            totalAppointments: 0,
            completedAppointments: 0,
            cancelledAppointments: 0,
            noShowAppointments: 0,
            totalSpent: 0,
            lastVisit: new Date('2024-09-03'),
            favoriteService: '',
            rating: 5,
            loyaltyPoints: 0,
            isSuperStar: false,
            joinDate: new Date('2024-09-03'),
            preferredServices: [],
            notes: ''
          });
        }

        const client = clientMap.get(clientKey)!;
        client.totalAppointments++;
        if (appointment.status === 'completed') {
          client.completedAppointments++;
          client.totalSpent += appointment.price;
        } else if (appointment.status === 'cancelled') {
          client.cancelledAppointments++;
        } else if (appointment.status === 'no-show') {
          client.noShowAppointments++;
        }

        if (new Date(appointment.date) > client.lastVisit) {
          client.lastVisit = new Date(appointment.date);
        }

        if (appointment.service && !client.preferredServices.includes(appointment.service)) {
          client.preferredServices.push(appointment.service);
        }

        client.loyaltyPoints = client.completedAppointments * 10;
      });

      this.clients = Array.from(clientMap.values());
      this.applyThresholdsToClients();
    });
  }

  // Getters for statistics
  get activeClientsCount(): number {
    return this.clients.filter(client => client.status === 'active').length;
  }

  get inactiveClientsCount(): number {
    return this.clients.filter(client => client.status === 'inactive').length;
  }

  get superStarsCount(): number {
    return this.clients.filter(client => client.isSuperStar).length;
  }

  get totalAppointments(): number {
    return this.clients.reduce((total, client) => total + client.totalAppointments, 0);
  }

  get totalRevenue(): number {
    return this.clients.reduce((total, client) => total + client.totalSpent, 0);
  }

  get starArray(): any[] {
    return Array.from({ length: this.maxRatingStars });
  }

  private applyThresholdsToClients(): void {
    const thresholds = this.currentThresholds || this.dataService.getClientThresholds();
    this.maxRatingStars = thresholds?.maxRatingStars || 5;
    const perStar = Math.max(1, thresholds?.appointmentsPerStar || 1);

    this.clients.forEach(client => {
      // Atualizar status de Super Estrela
      client.isSuperStar = client.completedAppointments >= (thresholds?.superStarThreshold || 10);

      // Calcular rating decimal com meia estrela
      const completed = client.completedAppointments || 0;
      const fullStars = Math.floor(completed / perStar);
      const nextThreshold = (fullStars + 1) * perStar;
      const progress = completed - fullStars * perStar;
      let rating = fullStars;

      if (fullStars < this.maxRatingStars) {
        const half = perStar / 2;
        if (progress >= perStar) {
          rating = fullStars + 1;
        } else if (progress >= half) {
          rating = fullStars + 0.5;
        }
      }

      client.rating = Math.min(this.maxRatingStars, Math.max(0, rating));
    });

    this.filteredClients = [...this.clients];
  }

  // Methods
  openAddClientModal(): void {
    this.showAddClientModal = true;
    this.newClient = {
      name: '',
      email: '',
      phone: '',
      status: 'active',
      totalAppointments: 0,
      totalSpent: 0,
      lastVisit: new Date('2024-09-03'),
      favoriteService: '',
      rating: 5,
      loyaltyPoints: 0,
      isSuperStar: false,
      joinDate: new Date('2024-09-03'),
      preferredServices: [],
      notes: ''
    };
  }

  filterClients(): void {
    let filtered = [...this.clients];

    // Filter by search term
    if (this.searchTerm.trim()) {
      const term = this.searchTerm.toLowerCase();
      filtered = filtered.filter(client =>
        client.name.toLowerCase().includes(term) ||
        client.email.toLowerCase().includes(term) ||
        client.phone.includes(term)
      );
    }

    // Filter by status
    if (this.activeFilter !== 'all') {
      if (this.activeFilter === 'superstar') {
        filtered = filtered.filter(client => client.isSuperStar);
      } else {
        filtered = filtered.filter(client => client.status === this.activeFilter);
      }
    }

    this.filteredClients = filtered;
  }

  setFilter(filter: string): void {
    this.activeFilter = filter;
    this.filterClients();
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  viewClientDetails(client: Client): void {
    this.selectedClient = client;
  }

  editClient(client: Client): void {
    this.editingClient = client;
    this.newClient = {
      name: client.name,
      email: client.email,
      phone: client.phone,
      status: client.status,
      favoriteService: client.favoriteService,
      rating: client.rating,
      preferredServices: [...client.preferredServices],
      notes: client.notes
    };
    this.showEditClientModal = true;
  }



  clearFilters(): void {
    this.searchTerm = '';
    this.activeFilter = 'all';
    this.filterClients();
  }

  closeModal(): void {
    this.selectedClient = null;
    this.showAddClientModal = false;
    this.showEditClientModal = false;
    this.newClient = {};
    this.editingClient = null;
  }

  saveNewClient(): void {
    if (this.newClient.name && this.newClient.email && this.newClient.phone) {
      const client: Client = {
        id: this.clients.length + 1,
        name: this.newClient.name,
        email: this.newClient.email,
        phone: this.newClient.phone,
        status: this.newClient.status || 'active',
        totalAppointments: 0,
        completedAppointments: 0,
        cancelledAppointments: 0,
        noShowAppointments: 0,
        totalSpent: 0,
        lastVisit: new Date('2024-09-03'),
        favoriteService: this.newClient.favoriteService || '',
        rating: this.newClient.rating || 5,
        loyaltyPoints: 0,
        isSuperStar: false,
        joinDate: new Date('2024-09-03'),
        preferredServices: this.newClient.preferredServices || [],
        notes: this.newClient.notes || ''
      };
      this.clients.push(client);
      this.filteredClients = [...this.clients];
      this.showAddClientModal = false;
      this.newClient = {};
    }
  }

  saveEditedClient(): void {
    if (this.editingClient && this.newClient.name && this.newClient.email && this.newClient.phone) {
      this.editingClient.name = this.newClient.name;
      this.editingClient.email = this.newClient.email;
      this.editingClient.phone = this.newClient.phone;
      this.editingClient.status = this.newClient.status || 'active';
      this.editingClient.favoriteService = this.newClient.favoriteService || '';
      this.editingClient.rating = this.newClient.rating || 5;
      this.editingClient.preferredServices = this.newClient.preferredServices || [];
      this.editingClient.notes = this.newClient.notes || '';
      this.showEditClientModal = false;
      this.editingClient = null;
      this.newClient = {};
    }
  }



  togglePreferredService(service: string): void {
    if (!this.newClient.preferredServices) {
      this.newClient.preferredServices = [];
    }

    const index = this.newClient.preferredServices.indexOf(service);
    if (index > -1) {
      this.newClient.preferredServices.splice(index, 1);
    } else {
      this.newClient.preferredServices.push(service);
    }
  }
}

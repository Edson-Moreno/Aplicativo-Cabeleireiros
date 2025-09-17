import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import { ActivatedRoute } from '@angular/router';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-hairdressers-appointments',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <section class="appointments">
      <!-- Success Message -->
      <div *ngIf="showSuccessMessage" class="success-message">
        <i class="fas fa-check-circle"></i>
        <span>{{ successMessage }}</span>
        <button (click)="showSuccessMessage=false" class="close-btn">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <h2>Centro de Agendamentos Profissional</h2>

      <!-- Header com Data e Hora -->
      <fieldset class="date-time-header">
        <legend>
          <i class="fas fa-calendar-alt"></i>
          Informações do Dia
        </legend>
        <div class="date-time-content">
          <div class="date-info">
            <i class="fas fa-calendar-day"></i>
            <span>{{ getCurrentDate() }}</span>
          </div>
          <div class="time-info">
            <i class="fas fa-clock"></i>
            <span>{{ getCurrentTime() }}</span>
          </div>
        </div>
      </fieldset>

      <!-- KPIs Rápidos -->
      <fieldset class="kpi-section">
        <legend>
          <i class="fas fa-chart-line"></i>
          Métricas Rápidas
        </legend>
        <p class="description">Acompanhe o desempenho dos seus agendamentos hoje.</p>

        <div class="kpi-grid">
          <div class="kpi-card primary">
            <div class="kpi-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getTotalAppointments() }}</h3>
              <p>Total de Agendamentos</p>
              <span class="kpi-trend">Hoje</span>
            </div>
          </div>

          <div class="kpi-card success">
            <div class="kpi-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getCompletedToday() }}</h3>
              <p>Concluídos Hoje</p>
              <span class="kpi-trend">Completados</span>
            </div>
          </div>

          <div class="kpi-card warning">
            <div class="kpi-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getPendingAppointments() }}</h3>
              <p>Agendamentos Pendentes</p>
              <span class="kpi-trend">Aguardando</span>
            </div>
          </div>

          <div class="kpi-card revenue">
            <div class="kpi-icon">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="kpi-content">
              <h3>CVE {{ getTodayRevenue() }}</h3>
              <p>Receita Estimada Hoje</p>
              <span class="kpi-trend">Projetado</span>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Filtros Avançados -->
      <fieldset class="filters-section">
        <legend>
          <i class="fas fa-filter"></i>
          Filtros Avançados
        </legend>
        <p class="description">Filtre seus agendamentos por diferentes critérios para uma gestão mais eficiente.</p>

        <div class="filters-grid">
          <div class="filter-group">
            <label>Status:</label>
            <select [(ngModel)]="statusFilter" (change)="filterAppointments()" class="filter-select">
              <option value="all">Todos os Status</option>
              <option value="pending">Pendentes</option>
              <option value="confirmed">Confirmados</option>
              <option value="completed">Concluídos</option>
              <option value="cancelled">Cancelados</option>
              <option value="no-show">Cliente não apareceu</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Período:</label>
            <select [(ngModel)]="dateFilter" (change)="onDateFilterChange()" class="filter-select">
              <option value="all">Todas as datas</option>
              <option value="today">Hoje</option>
              <option value="tomorrow">Amanhã</option>
              <option value="week">Próxima semana</option>
              <option value="month">Este mês</option>
              <option value="custom">Data específica</option>
            </select>
          </div>

          <div class="filter-group" *ngIf="dateFilter === 'custom'">
            <label>Data específica:</label>
            <input type="date" [(ngModel)]="customDate" (change)="filterAppointments()" class="filter-input">
          </div>

          <div class="filter-group">
            <label>Serviço:</label>
            <select [(ngModel)]="serviceFilter" (change)="filterAppointments()" class="filter-select">
              <option value="all">Todos os serviços</option>
              <option *ngFor="let hairstyle of getAvailableServices()" [value]="hairstyle.name">
                {{ hairstyle.name }}
              </option>
            </select>
          </div>
        </div>
      </fieldset>

      <!-- Sistema de Controle de Agendamentos por Status -->
      <fieldset class="appointments-section">
        <legend>
          <i class="fas fa-list"></i>
          Centro de Controle de Agendamentos
        </legend>
        <p class="description">Organize e gerencie todos os seus agendamentos por status para um controle mais eficiente.</p>

        <!-- Sistema de Abas por Status -->
        <div class="status-tabs">
          <button
            class="tab-button"
            [class.active]="activeTab === 'all'"
            (click)="setActiveTab('all')">
            <i class="fas fa-calendar-alt"></i>
            <span>Todos</span>
            <span class="tab-count">{{ getTotalAppointmentsFiltered() }}</span>
          </button>

          <button
            class="tab-button pending"
            [class.active]="activeTab === 'pending'"
            (click)="setActiveTab('pending')">
            <i class="fas fa-clock"></i>
            <span>Pendentes</span>
            <span class="tab-count">{{ getFilteredCount('pending') }}</span>
          </button>

          <button
            class="tab-button confirmed"
            [class.active]="activeTab === 'confirmed'"
            (click)="setActiveTab('confirmed')">
            <i class="fas fa-check-circle"></i>
            <span>Confirmados</span>
            <span class="tab-count">{{ getFilteredCount('confirmed') }}</span>
          </button>

          <button
            class="tab-button completed"
            [class.active]="activeTab === 'completed'"
            (click)="setActiveTab('completed')">
            <i class="fas fa-check-double"></i>
            <span>Concluídos</span>
            <span class="tab-count">{{ getFilteredCount('completed') }}</span>
          </button>

          <button
            class="tab-button cancelled"
            [class.active]="activeTab === 'cancelled'"
            (click)="setActiveTab('cancelled')">
            <i class="fas fa-times-circle"></i>
            <span>Cancelados</span>
            <span class="tab-count">{{ getFilteredCount('cancelled') }}</span>
          </button>

          <button
            class="tab-button no-show"
            [class.active]="activeTab === 'no-show'"
            (click)="setActiveTab('no-show')">
            <i class="fas fa-user-times"></i>
            <span>Não Apareceram</span>
            <span class="tab-count">{{ getFilteredCount('no-show') }}</span>
          </button>
        </div>

        <!-- Header da Seção Ativa -->
        <div class="section-header">
          <div class="section-info">
            <h3 class="section-title">
              <i class="fas" [class]="getTabIcon(activeTab)"></i>
              {{ getTabTitle(activeTab) }}
            </h3>
            <p class="section-description">{{ getTabDescription(activeTab) }}</p>
          </div>
          <div class="header-actions">
            <button class="btn-secondary debug-btn" (click)="debugAppointmentData()" title="Debug - Verificar sincronização de dados">
              <i class="fas fa-bug"></i>
              Debug
            </button>
            <button class="btn-secondary api-btn" (click)="forceApiReload()" title="Forçar recarregamento da API">
              <i class="fas fa-sync-alt"></i>
              API Reload
            </button>
            <button class="btn-secondary clear-btn" (click)="clearSavedData()" title="Limpar dados salvos e voltar aos originais">
              <i class="fas fa-trash-alt"></i>
              Limpar Dados
            </button>
            <button class="btn-primary" (click)="createNewAppointment()">
              <i class="fas fa-plus"></i>
              Novo Agendamento
            </button>
          </div>
        </div>

        <!-- Lista de Agendamentos por Status -->
        <div class="appointments-container">
          <!-- Estado Vazio -->
          <div *ngIf="getFilteredAppointmentsByStatus().length === 0" class="empty-state">
            <div class="empty-state-content">
              <i class="fas" [class]="getTabIcon(activeTab)"></i>
              <h4>{{ getEmptyStateTitle(activeTab) }}</h4>
              <p>{{ getEmptyStateMessage(activeTab) }}</p>
              <button class="btn-primary" (click)="createNewAppointment()">
                <i class="fas fa-plus"></i>
                Criar Primeiro Agendamento
              </button>
            </div>
          </div>

          <!-- Grid de Agendamentos -->
          <div *ngIf="getFilteredAppointmentsByStatus().length > 0" class="appointments-grid">
            <div *ngFor="let appointment of getFilteredAppointmentsByStatus(); let i = index"
                 class="appointment-card"
                 [class]="appointment.status"
                 [class.highlight]="isHighlighted(appointment)"
                 [attr.data-client]="appointment.clientName"
                 [attr.data-date]="appointment.date"
                 [attr.data-time]="appointment.time">
              <div class="appointment-header">
                <div class="client-info">
                  <h4>{{ appointment.clientName }}</h4>
                  <span class="appointment-date">{{ formatDate(appointment.date) }}</span>
                </div>
                <div class="status-badge" [class]="appointment.status">
                  <i class="fas" [class]="getStatusIcon(appointment.status)"></i>
                  {{ getStatusText(appointment.status) }}
                </div>
              </div>

              <div class="appointment-content">
                <div class="service-info">
                  <div class="service-name">
                    <i class="fas fa-cut"></i>
                    {{ appointment.service }}
                  </div>
                  <div class="service-time">
                    <i class="fas fa-clock"></i>
                    {{ appointment.time }} - {{ getEndTime(appointment) }}
                    <span class="duration">({{ getServiceDuration(appointment) }}min)</span>
                  </div>
                </div>

                <div class="appointment-details">
                  <div class="detail-item" *ngIf="appointment.price">
                    <i class="fas fa-dollar-sign"></i>
                    <span>CVE {{ appointment.price }}</span>
                  </div>
                  <div class="detail-item">
                    <i class="fas fa-phone"></i>
                    <span>{{ getClientPhone(appointment) || 'Telefone não informado' }}</span>
                  </div>
                </div>
              </div>

              <div class="appointment-actions">
                <button *ngIf="appointment.status === 'pending'"
                       (click)="updateStatusFromItem(appointment, 'confirmed')"
                       class="btn-action btn-confirm"
                       title="Confirmar agendamento">
                  <i class="fas fa-check"></i>
                  Confirmar
                </button>

                <button *ngIf="appointment.status === 'confirmed'"
                       (click)="updateStatusFromItem(appointment, 'completed')"
                       class="btn-action btn-complete"
                       title="Marcar como concluído">
                  <i class="fas fa-check-double"></i>
                  Concluir
                </button>

                <button *ngIf="appointment.status === 'confirmed'"
                       (click)="updateStatusFromItem(appointment, 'no-show')"
                       class="btn-action btn-no-show"
                       title="Cliente não apareceu">
                  <i class="fas fa-user-times"></i>
                  Não Apareceu
                </button>

                <button *ngIf="canCancel(appointment)"
                       (click)="updateStatusFromItem(appointment, 'cancelled')"
                       class="btn-action btn-cancel"
                       title="Cancelar agendamento">
                  <i class="fas fa-times"></i>
                  Cancelar
                </button>

                <button (click)="editAppointmentFromItem(appointment)"
                       class="btn-action btn-edit"
                       title="Editar agendamento">
                  <i class="fas fa-edit"></i>
                  Editar
                </button>

                <button (click)="deleteAppointmentFromItem(appointment)"
                        class="btn-action btn-delete"
                        title="Excluir agendamento">
                  <i class="fas fa-trash"></i>
                  Excluir
                </button>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Modal de Edição/Criação -->
      <div *ngIf="showModal" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas" [class]="isEditing ? 'fa-edit' : 'fa-plus'"></i>
              {{ isEditing ? 'Editar Agendamento' : 'Novo Agendamento' }}
            </h3>
            <button type="button" (click)="closeModal()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form (ngSubmit)="saveAppointment()" #appointmentForm="ngForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="clientName">Nome do Cliente:</label>
                <input type="text" id="clientName" name="clientName" [(ngModel)]="appointmentFormData.clientName" required>
              </div>

              <div class="form-group">
                <label for="clientPhone">Telefone do Cliente:</label>
                <input type="tel" id="clientPhone" name="clientPhone" [(ngModel)]="appointmentFormData.clientPhone" placeholder="(XXX) XXX-XXXX">
              </div>

              <div class="form-group">
                <label for="service">Serviço:</label>
                <select id="service" name="service" [(ngModel)]="appointmentFormData.service" required>
                  <option value="">Selecione um serviço</option>
                  <option *ngFor="let hairstyle of getAvailableServices()" [value]="hairstyle.name">
                    {{ hairstyle.name }} - CVE {{ hairstyle.price }}
                  </option>
                </select>
              </div>

              <div class="form-group">
                <label for="date">Data:</label>
                <input type="date" id="date" name="date" [(ngModel)]="appointmentFormData.date" required [min]="getMinDate()">
              </div>

              <div class="form-group">
                <label for="time">Hora:</label>
                <input type="time" id="time" name="time" [(ngModel)]="appointmentFormData.time" required>
              </div>

              <div class="form-group">
                <label for="price">Preço (CVE):</label>
                <input type="number" id="price" name="price" [(ngModel)]="appointmentFormData.price" min="0" step="0.01">
              </div>
            </div>

            <div class="form-group" *ngIf="isEditing">
              <label for="status">Status:</label>
              <select id="status" name="status" [(ngModel)]="appointmentFormData.status">
                <option value="pending">Pendente</option>
                <option value="confirmed">Confirmado</option>
                <option value="completed">Concluído</option>
                <option value="cancelled">Cancelado</option>
                <option value="no-show">Cliente não apareceu</option>
              </select>
            </div>

            <div class="form-group">
              <label for="notes">Observações:</label>
              <textarea id="notes" name="notes" [(ngModel)]="appointmentFormData.notes" rows="3" placeholder="Observações adicionais..."></textarea>
            </div>

            <div class="modal-actions">
              <button type="submit" [disabled]="!appointmentForm.valid" class="btn-primary">
                <i class="fas fa-save"></i>
                {{ isEditing ? 'Salvar Alterações' : 'Criar Agendamento' }}
              </button>
              <button type="button" (click)="closeModal()" class="btn-secondary">
                <i class="fas fa-times"></i>
                Cancelar
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .appointments {
      padding: 2rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      min-height: 100vh;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .appointments h2 {
      text-align: center;
      font-size: 2.5rem;
      font-weight: 700;
      color: #1e40af;
      margin-bottom: 2rem;
      text-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    /* Fieldsets */
    fieldset {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      padding: 2rem;
      margin-bottom: 2rem;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    fieldset:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    legend {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      padding: 0.75rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      font-size: 1.1rem;
      border: none;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    legend i {
      font-size: 1.2rem;
    }

    .description {
      color: #6b7280;
      font-size: 0.95rem;
      margin-bottom: 1.5rem;
      font-style: italic;
    }

    /* Date Time Header */
    .date-time-header {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      border-color: #3b82f6;
    }

    .date-time-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }

    .date-info, .time-info {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 12px;
      border: 1px solid #e5e7eb;
      color: #1e40af;
      font-weight: 600;
      font-size: 1.1rem;
    }

    .date-info i, .time-info i {
      color: #3b82f6;
      font-size: 1.5rem;
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      padding: 0.5rem;
      border-radius: 8px;
    }

    /* KPI Section */
    .kpi-section {
      border-color: #10b981;
    }

    .kpi-section legend {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-top: 1rem;
    }

    .kpi-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.5rem;
      text-align: center;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .kpi-card.primary {
      border-color: #3b82f6;
    }

    .kpi-card.primary:hover {
      border-color: #1d4ed8;
    }

    .kpi-card.success {
      border-color: #10b981;
    }

    .kpi-card.success:hover {
      border-color: #059669;
    }

    .kpi-card.warning {
      border-color: #f59e0b;
    }

    .kpi-card.warning:hover {
      border-color: #d97706;
    }

    .kpi-card.revenue {
      border-color: #8b5cf6;
    }

    .kpi-card.revenue:hover {
      border-color: #7c3aed;
    }

    .kpi-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      font-size: 1.5rem;
    }

    .kpi-card.primary .kpi-icon {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      color: #3b82f6;
    }

    .kpi-card.success .kpi-icon {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      color: #10b981;
    }

    .kpi-card.warning .kpi-icon {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      color: #f59e0b;
    }

    .kpi-card.revenue .kpi-icon {
      background: linear-gradient(135deg, #e9d5ff 0%, #d8b4fe 100%);
      color: #8b5cf6;
    }

    .kpi-content h3 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 0.5rem 0;
      color: #1e40af;
    }

    .kpi-content p {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 0 0 0.5rem 0;
      font-weight: 600;
    }

    .kpi-trend {
      font-size: 0.8rem;
      color: #9ca3af;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    /* Filters Section */
    .filters-section {
      border-color: #f59e0b;
    }

    .filters-section legend {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
    }

    .filter-group label {
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .filter-group label::before {
      content: '';
      width: 4px;
      height: 16px;
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      border-radius: 2px;
    }

    .filter-select, .filter-input {
      padding: 0.875rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: white;
    }

    .filter-select:focus, .filter-input:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    /* Appointments Section */
    .appointments-section {
      border-color: #8b5cf6;
    }

    .appointments-section legend {
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .header-actions {
      display: flex;
      gap: 0.75rem;
      align-items: center;
    }

    .debug-btn {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%) !important;
      color: white !important;
      border: none !important;
      padding: 0.5rem 0.75rem !important;
      border-radius: 8px !important;
      font-size: 0.8rem !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      transition: all 0.3s ease !important;
      display: flex !important;
      align-items: center !important;
      gap: 0.25rem !important;
    }

    .debug-btn:hover {
      transform: translateY(-1px) !important;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3) !important;
    }

    .api-btn {
      background: linear-gradient(135deg, #06b6d4 0%, #0891b2 100%) !important;
      color: white !important;
      border: none !important;
      padding: 0.5rem 0.75rem !important;
      border-radius: 8px !important;
      font-size: 0.8rem !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      transition: all 0.3s ease !important;
      display: flex !important;
      align-items: center !important;
      gap: 0.25rem !important;
    }

    .api-btn:hover {
      transform: translateY(-1px) !important;
      box-shadow: 0 4px 12px rgba(6, 182, 212, 0.3) !important;
    }

    .clear-btn {
      background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%) !important;
      color: white !important;
      border: none !important;
      padding: 0.5rem 0.75rem !important;
      border-radius: 8px !important;
      font-size: 0.8rem !important;
      font-weight: 600 !important;
      cursor: pointer !important;
      transition: all 0.3s ease !important;
      display: flex !important;
      align-items: center !important;
      gap: 0.25rem !important;
    }

    .clear-btn:hover {
      transform: translateY(-1px) !important;
      box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3) !important;
    }

    .results-count {
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      color: #1e40af;
      padding: 0.5rem 1rem;
      border-radius: 20px;
      font-weight: 600;
      font-size: 0.9rem;
    }

    .empty-state {
      text-align: center;
      padding: 3rem 2rem;
    }

    .empty-state-content i {
      font-size: 4rem;
      color: #d1d5db;
      margin-bottom: 1rem;
      display: block;
    }

    .empty-state-content h4 {
      color: #6b7280;
      margin-bottom: 0.5rem;
      font-size: 1.25rem;
    }

    .empty-state-content p {
      color: #9ca3af;
      font-size: 0.95rem;
    }

    .appointments-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
      gap: 1.5rem;
    }

    .appointment-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.5rem;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      position: relative;
      overflow: hidden;
    }

    .appointment-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      border-color: #3b82f6;
    }

    .appointment-card.highlight {
      border-color: var(--primary-color, #3b82f6);
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.25), 0 12px 30px rgba(0,0,0,0.12);
      transform: translateY(-2px);
      position: relative;
    }

    .appointment-card.pending {
      border-left: 4px solid #f59e0b;
    }

    .appointment-card.confirmed {
      border-left: 4px solid #3b82f6;
    }

    .appointment-card.completed {
      border-left: 4px solid #10b981;
    }

    .appointment-card.cancelled {
      border-left: 4px solid #ef4444;
    }

    /* Modal Styles */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.5);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }

    .modal {
      background: white;
      border-radius: 16px;
      padding: 2rem;
      max-width: 600px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .modal-header h3 {
      margin: 0;
      color: #1e40af;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 1.5rem;
      color: #6b7280;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.3s ease;
    }

    .btn-close:hover {
      background: #f3f4f6;
      color: #ef4444;
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
    }

    .form-group input,
    .form-group select,
    .form-group textarea {
      padding: 0.875rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: white;
    }

    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 2px solid #e5e7eb;
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      border: none;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.3);
    }

    .btn-primary:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .btn-secondary {
      background: white;
      color: #6b7280;
      border: 2px solid #e5e7eb;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-secondary:hover {
      background: #f9fafb;
      border-color: #d1d5db;
    }

    .btn-action {
      background: none;
      border: 2px solid transparent;
      padding: 0.5rem 1rem;
      border-radius: 8px;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.25rem;
      margin: 0.25rem;
    }

    .btn-confirm {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
    }

    .btn-confirm:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }

    .btn-complete {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
    }

    .btn-complete:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .btn-no-show {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
    }

    .btn-no-show:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    }

    .btn-cancel {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }

    .btn-cancel:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }

    .btn-edit {
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
      color: white;
    }

    .btn-edit:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .btn-delete {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
    }

    .btn-delete:hover {
      transform: translateY(-1px);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }


    /* Status Tabs */
    .status-tabs {
      display: flex;
      gap: 0.5rem;
      margin-bottom: 2rem;
      flex-wrap: wrap;
      border-bottom: 2px solid #e5e7eb;
      padding-bottom: 1rem;
    }

    .tab-button {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.875rem 1.25rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      background: white;
      color: #6b7280;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      min-width: 140px;
      justify-content: center;
    }

    .tab-button:hover {
      background: #f9fafb;
      border-color: #d1d5db;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
    }

    .tab-button.active {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .tab-button.pending {
      border-color: #f59e0b;
    }

    .tab-button.pending.active {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      border-color: #f59e0b;
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    }

    .tab-button.confirmed {
      border-color: #3b82f6;
    }

    .tab-button.confirmed.active {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      border-color: #3b82f6;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .tab-button.completed {
      border-color: #10b981;
    }

    .tab-button.completed.active {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      border-color: #10b981;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }

    .tab-button.cancelled {
      border-color: #ef4444;
    }

    .tab-button.cancelled.active {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      border-color: #ef4444;
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
    }

    .tab-button.no-show {
      border-color: #8b5cf6;
    }

    .tab-button.no-show.active {
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
      border-color: #8b5cf6;
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .tab-button i {
      font-size: 1.1rem;
    }

    .tab-button span {
      font-size: 0.9rem;
    }

    .tab-count {
      background: rgba(255, 255, 255, 0.2);
      color: inherit;
      border-radius: 999px;
      padding: 0.25rem 0.5rem;
      font-size: 0.75rem;
      font-weight: 700;
      min-width: 20px;
      text-align: center;
    }

    .tab-button.active .tab-count {
      background: rgba(255, 255, 255, 0.3);
    }

    /* Appointments Container */
    .appointments-container {
      min-height: 400px;
    }

    /* Section Info */
    .section-info {
      margin-bottom: 1.5rem;
    }

    .section-title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #1e40af;
      margin: 0 0 0.5rem 0;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .section-description {
      color: #6b7280;
      font-size: 0.95rem;
      margin: 0;
      font-style: italic;
    }

    /* Success Message */
    .success-message {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 1rem 1.5rem;
      border-radius: 12px;
      margin-bottom: 2rem;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
      animation: slideIn 0.3s ease-out;
    }

    .success-message i {
      font-size: 1.25rem;
    }

    .success-message .close-btn {
      background: none;
      border: none;
      color: white;
      font-size: 1rem;
      cursor: pointer;
      padding: 0.25rem;
      border-radius: 4px;
      margin-left: auto;
      transition: background 0.3s ease;
    }

    .success-message .close-btn:hover {
      background: rgba(255, 255, 255, 0.2);
    }

    @keyframes slideIn {
      from {
        transform: translateY(-20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .appointments {
        padding: 1rem;
      }

      .appointments h2 {
        font-size: 2rem;
      }

      fieldset {
        padding: 1.5rem;
      }

      .kpi-grid,
      .filters-grid,
      .form-grid {
        grid-template-columns: 1fr;
      }

      .section-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }

      .header-actions {
        width: 100%;
        justify-content: space-between;
      }

      .debug-btn {
        font-size: 0.75rem !important;
        padding: 0.4rem 0.6rem !important;
      }

      .api-btn {
        font-size: 0.75rem !important;
        padding: 0.4rem 0.6rem !important;
      }

      .modal {
        width: 95%;
        padding: 1.5rem;
      }

      .modal-actions {
        flex-direction: column;
      }

      .btn-primary,
      .btn-secondary {
        width: 100%;
        justify-content: center;
      }

      .status-tabs {
        gap: 0.25rem;
      }

      .tab-button {
        padding: 0.75rem 1rem;
        min-width: 120px;
        font-size: 0.85rem;
      }

      .tab-button span {
        font-size: 0.8rem;
      }

      .success-message {
        padding: 0.875rem 1.25rem;
        font-size: 0.9rem;
      }
    }
  `]
})
export class HairdressersAppointmentsComponent implements OnInit {
  appointments: any[] = [];
  filteredAppointments: any[] = [];
  statusFilter = 'all';
  dateFilter = 'all';
  customDate = '';
  serviceFilter = 'all';
  hairstylesMap: Map<string, any> = new Map();

  // Modal properties
  showModal = false;
  isEditing = false;
  editingIndex: number | null = null;

  // Tab system properties
  activeTab: string = 'all';

  // Calendar view properties
  currentCalendarDate = new Date();
  selectedDate: string | null = null;
  calendarDays: any[] = [];

  // Form data for modal
  appointmentFormData = {
    clientName: '',
    clientPhone: '',
    service: '',
    date: '',
    time: '',
    price: 0,
    status: 'pending',
    notes: ''
  };

  constructor(
    private dataService: DataService,
    private route: ActivatedRoute,
    private apiService: ApiService
  ) {}

  ngOnInit() {
    // Load hairstyles for service mapping
    const hairstyles = this.dataService.getHairstyles();
    hairstyles.forEach(h => this.hairstylesMap.set(h.name, h));

    // Load appointments from API (one-time load)
    this.loadAppointments();

    // Start real-time refresh for hairdresser appointments
    this.startRealTimeRefresh();

    // Deep-link: abrir a página diretamente numa marcação específica (cliente/data/hora)
    // Suporta também:
    //  - details=1  -> apenas desloca e destaca o cartão
    //  - edit=1     -> abre o modal já em modo de edição da marcação
    this.route.queryParams.subscribe(params => {
      const client = (params['client'] || '').toString();
      const date = (params['date'] || '').toString();
      const time = (params['time'] || '').toString();
      const openEdit = (params['edit'] || '').toString() === '1';
      // const openDetails = (params['details'] || '').toString() === '1'; // detalhes já visíveis no cartão

      if (client || date || time) {
        if (date) {
          this.dateFilter = 'custom';
          this.customDate = date;
        }
        // Aplicar filtros para garantir que a marcação esteja listada
        this.filterAppointments();

        // Deslocar/realçar e, se solicitado, abrir a edição
        setTimeout(() => {
          this.scrollToAppointment(client, date, time);
          if (openEdit) {
            const idx = this.findAppointmentIndex(client, date, time);
            if (idx !== -1) {
              this.editAppointment(idx);
            }
          }
        }, 0);
      }
    });
  }

  // Highlight key for the referenced appointment
  highlightedRefKey: string | null = null;

  private scrollToAppointment(client: string, date: string, time: string) {
    // Build selector based on available params
    let selector = '.appointment-card';
    if (client) selector += `[data-client="${client}"]`;
    if (date) selector += `[data-date="${date}"]`;
    if (time) selector += `[data-time="${time}"]`;

    const el = document.querySelector(selector) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      // Determine key to highlight
      const key = `${el.getAttribute('data-client') || ''}__${el.getAttribute('data-date') || ''}__${el.getAttribute('data-time') || ''}`;
      this.highlightedRefKey = key;
      // Remove highlight after a few seconds
      setTimeout(() => { this.highlightedRefKey = null; }, 6000);
    }
  }

 // Localizar índice da marcação pelo trio (cliente/data/hora)
 private findAppointmentIndex(client: string, date: string, time: string): number {
   return this.appointments.findIndex(a =>
     (!client || a.clientName === client) &&
     (!date || a.date === date) &&
     (!time || a.time === time)
   );
 }
  // Contagens baseadas no conjunto filtrado (respeita filtros ativos)
  getTotalAppointmentsFiltered(): number {
    return this.filteredAppointments.length;
  }

  getFilteredCount(status: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'): number {
    return this.filteredAppointments.filter(a => a.status === status).length;
  }

  // CORREÇÃO: Busca APENAS no array LOCAL (dados da API)
  private findIndexOfAppointmentItem(a: any): number {
    console.log('🔍 Procurando agendamento APENAS no array LOCAL:', a);
    console.log('📊 Array local tem:', this.appointments.length, 'itens');

    // Busca por ID no array local
    if (a.id) {
      const localIndex = this.appointments.findIndex(app => app.id === a.id);
      console.log('🔎 Busca por ID no array local:', a.id, 'Resultado:', localIndex);

      if (localIndex !== -1) {
        console.log('✅ Encontrado por ID no array local no índice:', localIndex);
        return localIndex;
      }
    }

    // Busca por múltiplos critérios no array local
    const localIndex = this.appointments.findIndex(app =>
      app.clientName === a.clientName &&
      app.date === a.date &&
      app.time === a.time &&
      app.service === a.service
    );

    console.log('🌍 Busca por múltiplos critérios no array local:', localIndex);

    if (localIndex !== -1) {
      console.log('✅ Encontrado por múltiplos critérios no array local no índice:', localIndex);
      return localIndex;
    }

    // Último fallback: busca por nome e data apenas
    const fallbackIndex = this.appointments.findIndex(app =>
      app.clientName === a.clientName &&
      app.date === a.date &&
      app.service === a.service
    );

    console.log('🔄 Último fallback (sem horário):', fallbackIndex);

    if (fallbackIndex !== -1) {
      console.log('✅ Encontrado por nome/data/serviço no array local no índice:', fallbackIndex);
      return fallbackIndex;
    }

    console.log('❌ Agendamento não encontrado no array local');
    return -1;
  }

  // Ações acionadas pela UI (usando o item atual da lista filtrada)
  updateStatusFromItem(a: any, newStatus: 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'no-show'): void {
    console.log('🎯 Botão clicado:', newStatus, 'para agendamento:', a);
    console.log('📊 Array de agendamentos atual:', this.appointments.length, 'itens');
    console.log('🔍 Procurando índice do agendamento...');

    const idx = this.findIndexOfAppointmentItem(a);
    console.log('📍 Índice encontrado:', idx);

    if (idx !== -1) {
      console.log('✅ Chamando updateStatus com índice:', idx);
      this.updateStatus(idx, newStatus);
      console.log(`✅ Status do agendamento atualizado para: ${newStatus}`);
    } else {
      console.error('❌ Agendamento não encontrado para updateStatusFromItem', a);
      console.log('🔍 Verificando se agendamento existe no array local...');
      const existsInLocal = this.appointments.some(app => app.id === a.id);
      console.log('📍 Existe no array local:', existsInLocal);

      console.log('🔍 Verificando dataService...');
      const allAppointments = this.dataService.getAppointments();
      console.log('📊 Total no dataService:', allAppointments.length);
      const existsInDataService = allAppointments.some(app => app.id === a.id);
      console.log('📍 Existe no dataService:', existsInDataService);
    }
  }

  editAppointmentFromItem(a: any): void {
    const idx = this.findIndexOfAppointmentItem(a);
    if (idx !== -1) {
      this.editAppointment(idx);
    } else {
      console.warn('Agendamento não encontrado para editAppointmentFromItem', a);
    }
  }

  deleteAppointmentFromItem(a: any): void {
    const idx = this.findIndexOfAppointmentItem(a);
    if (idx !== -1) {
      this.deleteAppointment(idx);
    } else {
      console.warn('Agendamento não encontrado para deleteAppointmentFromItem', a);
    }
  }

  isHighlighted(appointment: any): boolean {
    return this.highlightedRefKey !== null && this.highlightedRefKey === this.getAppointmentKey(appointment);
  }

  private getAppointmentKey(appointment: any): string {
    return `${appointment.clientName || ''}__${appointment.date || ''}__${appointment.time || ''}`;
  }

  onDateFilterChange() {
    if (this.dateFilter === 'custom') {
      this.filteredAppointments = [];
    } else {
      this.filterAppointments();
    }
  }

  filterAppointments() {
    let filteredByDate = [...this.appointments];

    if (this.dateFilter !== 'all') {
      const baseDate = new Date();
      const todayString = this.localISO(baseDate);

      switch (this.dateFilter) {
        case 'today':
          filteredByDate = filteredByDate.filter(app => app.date === todayString);
          break;
        case 'tomorrow': {
          const tomorrow = new Date(baseDate);
          tomorrow.setDate(baseDate.getDate() + 1);
          const tomorrowString = this.localISO(tomorrow);
          filteredByDate = filteredByDate.filter(app => app.date === tomorrowString);
          break;
        }
        case 'week': {
          const start = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate()); // local midnight
          const end = new Date(start);
          end.setDate(start.getDate() + 7);
          filteredByDate = filteredByDate.filter(app => {
            const ad = this.parseLocalDate(app.date);
            return ad >= start && ad <= end;
          });
          break;
        }
        case 'custom':
          if (this.customDate) {
            filteredByDate = filteredByDate.filter(app => app.date === this.customDate);
          }
          break;
      }
    }

    if (this.statusFilter === 'all' && this.serviceFilter === 'all') {
      this.filteredAppointments = filteredByDate;
    } else {
      this.filteredAppointments = filteredByDate.filter(app => {
        const statusMatch = this.statusFilter === 'all' || app.status === this.statusFilter;
        const serviceMatch = this.serviceFilter === 'all' || app.service === this.serviceFilter;
        return statusMatch && serviceMatch;
      });
    }
  }

  updateStatus(index: number, newStatus: string) {
    console.log('🎯 updateStatus chamado com índice:', index, 'novo status:', newStatus);
    console.log('📊 Array local tem:', this.appointments.length, 'itens');

    // CORREÇÃO: Atualizar DIRETAMENTE no array LOCAL (dados da API)
    if (index >= 0 && index < this.appointments.length) {
      const originalAppointment = this.appointments[index];
      console.log('👤 Agendamento encontrado no índice', index, ':', originalAppointment);

      if (originalAppointment) {
        console.log('✅ Atualizando agendamento no array LOCAL...');

        // Update the appointment directly in the local array
        const updatedAppointment = {
          ...originalAppointment,
          status: newStatus
        };

        this.appointments[index] = updatedAppointment;
        console.log('✅ Agendamento atualizado no array local');

        // 💾 SALVAR NO LOCALSTORAGE para persistir após refresh
        this.saveAppointmentsToLocalStorage();

        // Reaplicar filtros para refletir as mudanças
        this.filterAppointments();
        console.log('🎯 Filtros reaplicados após atualização');

        // Show success message
        const statusText = this.getStatusText(newStatus);
        this.showSuccess(`Agendamento de ${originalAppointment.clientName} atualizado para: ${statusText}`);
        console.log(`✅ Status do agendamento atualizado para: ${newStatus}`);
      }
    } else {
      console.error('❌ Índice inválido para atualização:', index);
      console.log('📊 Array local tem', this.appointments.length, 'itens');
      console.log('🔢 Índice solicitado:', index);
    }
  }

  editAppointment(index: number) {
    console.log('✏️ editAppointment chamado com índice:', index);
    console.log('📊 Array local tem:', this.appointments.length, 'itens');

    if (index >= 0 && index < this.appointments.length) {
      const appointmentToEdit = this.appointments[index];
      console.log('👤 Agendamento para editar:', appointmentToEdit);

      this.editingIndex = index;
      this.isEditing = true;
      this.appointmentFormData = { ...appointmentToEdit };
      this.showModal = true;
      console.log('✅ Modal de edição aberto');
    } else {
      console.error('❌ Índice inválido para edição:', index);
    }
  }

  createNewAppointment() {
    this.isEditing = false;
    this.appointmentFormData = {
      clientName: '',
      clientPhone: '',
      service: '',
      date: '',
      time: '',
      price: 0,
      status: 'pending',
      notes: ''
    };
    this.showModal = true;
  }

  saveAppointment() {
    console.log('💾 saveAppointment chamado - Editando:', this.isEditing, 'Índice:', this.editingIndex);

    if (this.isEditing && this.editingIndex !== null) {
      console.log('✏️ Editando agendamento existente no índice:', this.editingIndex);

      if (this.editingIndex >= 0 && this.editingIndex < this.appointments.length) {
        // CORREÇÃO: Atualizar DIRETAMENTE no array LOCAL
        const originalAppointment = this.appointments[this.editingIndex];
        console.log('👤 Agendamento original:', originalAppointment);

        const updatedAppointment = {
          ...originalAppointment,
          ...this.appointmentFormData
        };

        this.appointments[this.editingIndex] = updatedAppointment;
        console.log('✅ Agendamento atualizado no array local');
      } else {
        console.error('❌ Índice inválido para edição:', this.editingIndex);
      }
    } else {
      console.log('➕ Criando novo agendamento');

      // CORREÇÃO: Adicionar DIRETAMENTE no array LOCAL
      const newAppointment = {
        ...this.appointmentFormData,
        id: Math.max(0, ...this.appointments.map(a => a.id || 0)) + 1,
        hairdresserId: 'hd-1',
        hairdresserName: 'Carlos Barber',
        status: this.appointmentFormData.status || 'pending'
      };

      this.appointments.unshift(newAppointment); // Adicionar no início
      console.log('✅ Novo agendamento adicionado ao array local');
    }

    // 💾 SALVAR NO LOCALSTORAGE após qualquer mudança
    this.saveAppointmentsToLocalStorage();

    // Reaplicar filtros
    this.filterAppointments();
    console.log('🎯 Filtros reaplicados após salvar');

    this.showSuccess(this.isEditing ? 'Agendamento editado com sucesso!' : 'Novo agendamento criado com sucesso!');
    this.closeModal();
  }

  closeModal() {
    this.showModal = false;
    this.isEditing = false;
    this.editingIndex = null;
  }

  deleteAppointment(index: number) {
    console.log('🗑️ deleteAppointment chamado com índice:', index);

    if (confirm('Tem certeza que deseja excluir este agendamento?')) {
      console.log('📊 Array local tem:', this.appointments.length, 'itens');

      if (index >= 0 && index < this.appointments.length) {
        const appointmentToDelete = this.appointments[index];
        console.log('👤 Agendamento a ser excluído:', appointmentToDelete);

        // CORREÇÃO: Remover DIRETAMENTE do array LOCAL
        this.appointments.splice(index, 1);
        console.log('✅ Agendamento removido do array local');

        // 💾 SALVAR NO LOCALSTORAGE após exclusão
        this.saveAppointmentsToLocalStorage();

        // Reaplicar filtros
        this.filterAppointments();
        console.log('🎯 Filtros reaplicados após exclusão');

        this.showSuccess(`Agendamento de ${appointmentToDelete.clientName} excluído com sucesso`);
        console.log('Agendamento excluído com sucesso');
      } else {
        console.error('❌ Índice inválido para exclusão:', index);
        console.log('📊 Array local tem', this.appointments.length, 'itens');
        console.log('🔢 Índice solicitado:', index);
      }
    } else {
      console.log('❌ Exclusão cancelada pelo usuário');
    }
  }

  getEndTime(appointment: any): string {
    const start = appointment.time;
    if (!start) return '';

    let duration = 0;
    const serviceName = appointment.service.toLowerCase();

    for (const [hairstyleName, hairstyleData] of this.hairstylesMap.entries()) {
      if (serviceName.includes(hairstyleName.toLowerCase()) ||
          hairstyleName.toLowerCase().includes(serviceName)) {
        duration = hairstyleData.duration;
        break;
      }
    }

    if (duration === 0) {
      if (serviceName.includes('corte') && serviceName.includes('escova')) {
        duration = 90;
      } else if (serviceName.includes('barba')) {
        duration = 30;
      } else if (serviceName.includes('trança')) {
        duration = 120;
      } else if (serviceName.includes('corte')) {
        duration = 45;
      } else if (serviceName.includes('escova')) {
        duration = 60;
      } else if (serviceName.includes('coloração')) {
        duration = 90;
      } else {
        duration = 60;
      }
    }

    const [hours, minutes] = start.split(':').map(Number);
    const startDate = new Date(0,0,0,hours,minutes);
    const endDate = new Date(startDate.getTime() + duration * 60000);
    const endHours = endDate.getHours().toString().padStart(2, '0');
    const endMinutes = endDate.getMinutes().toString().padStart(2, '0');
    return endHours + ':' + endMinutes;
  }

  getStatusText(status: string): string {
    const statusMap: {[key: string]: string} = {
      'pending': 'Pendente',
      'confirmed': 'Confirmado',
      'completed': 'Concluído',
      'cancelled': 'Cancelado',
      'no-show': 'Cliente não apareceu'
    };
    return statusMap[status] || status;
  }

  // New methods to support the template

  getCurrentDate(): string {
    // Usar data atual para mostrar a data correta
    return new Date().toLocaleDateString('pt-PT', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  }

  getCurrentTime(): string {
    // Usar horário atual para mostrar o horário correto
    return new Date().toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' });
  }

  getTotalAppointments(): number {
    return this.appointments.length;
  }

  getCompletedToday(): number {
    const todayString = this.localISO(new Date());
    return this.appointments.filter(app => app.status === 'completed' && app.date === todayString).length;
  }

  getPendingAppointments(): number {
    return this.appointments.filter(app => app.status === 'pending').length;
  }

  getTodayRevenue(): number {
    const todayString = this.localISO(new Date());
    return this.appointments
      .filter(app => app.date === todayString && (app.status === 'completed' || app.status === 'confirmed'))
      .reduce((sum, app) => sum + (app.price || 0), 0);
  }

  getAvailableServices(): any[] {
    return Array.from(this.hairstylesMap.values());
  }

  exportAppointments() {
    // Placeholder for export functionality
    alert('Funcionalidade de exportação ainda não implementada.');
  }

  showCalendarView() {
    // Placeholder for calendar view functionality
    alert('Funcionalidade de vista calendário ainda não implementada.');
  }


  formatDate(dateStr: string): string {
    // Evitar problemas de fuso ao interpretar 'YYYY-MM-DD' como UTC:
    // converter manualmente para Date local (ano, mês-1, dia)
    const d = this.parseLocalDate(dateStr);
    return d.toLocaleDateString('pt-PT');
  }

  getStatusIcon(status: string): string {
    const icons: {[key: string]: string} = {
      'pending': 'fa-hourglass-start',
      'confirmed': 'fa-check-circle',
      'completed': 'fa-check-double',
      'cancelled': 'fa-times-circle',
      'no-show': 'fa-user-times'
    };
    return icons[status] || 'fa-question-circle';
  }

  getServiceDuration(appointment: any): number {
    const serviceName = appointment.service.toLowerCase();
    for (const [hairstyleName, hairstyleData] of this.hairstylesMap.entries()) {
      if (serviceName.includes(hairstyleName.toLowerCase()) ||
          hairstyleName.toLowerCase().includes(serviceName)) {
        return hairstyleData.duration;
      }
    }
    return 60; // default duration
  }

  getClientPhone(appointment: any): string | null {
    return appointment.clientPhone || null;
  }

  canCancel(appointment: any): boolean {
    return appointment.status !== 'cancelled' && appointment.status !== 'completed' && appointment.status !== 'no-show';
  }

  getMinDate(): string {
    // Usar data atual como data mínima para agendamentos
    return new Date().toISOString().split('T')[0];
  }

  // Tab system methods
  setActiveTab(tab: string): void {
    this.activeTab = tab;
  }

  getFilteredAppointmentsByStatus(): any[] {
    if (this.activeTab === 'all') {
      return this.filteredAppointments;
    }
    return this.filteredAppointments.filter(app => app.status === this.activeTab);
  }

  getTabIcon(tab: string): string {
    const icons: {[key: string]: string} = {
      'all': 'fa-calendar-alt',
      'pending': 'fa-clock',
      'confirmed': 'fa-check-circle',
      'completed': 'fa-check-double',
      'cancelled': 'fa-times-circle',
      'no-show': 'fa-user-times'
    };
    return icons[tab] || 'fa-calendar-alt';
  }

  getTabTitle(tab: string): string {
    const titles: {[key: string]: string} = {
      'all': 'Todos os Agendamentos',
      'pending': 'Agendamentos Pendentes',
      'confirmed': 'Agendamentos Confirmados',
      'completed': 'Agendamentos Concluídos',
      'cancelled': 'Agendamentos Cancelados',
      'no-show': 'Clientes que Não Apareceram'
    };
    return titles[tab] || 'Agendamentos';
  }

  getTabDescription(tab: string): string {
    const descriptions: {[key: string]: string} = {
      'all': 'Visualize todos os seus agendamentos em um só lugar',
      'pending': 'Agendamentos aguardando confirmação do cliente',
      'confirmed': 'Agendamentos confirmados e prontos para execução',
      'completed': 'Agendamentos finalizados com sucesso',
      'cancelled': 'Agendamentos que foram cancelados',
      'no-show': 'Clientes que não compareceram aos agendamentos'
    };
    return descriptions[tab] || 'Gerencie seus agendamentos';
  }

  getEmptyStateTitle(tab: string): string {
    const titles: {[key: string]: string} = {
      'all': 'Nenhum agendamento encontrado',
      'pending': 'Nenhum agendamento pendente',
      'confirmed': 'Nenhum agendamento confirmado',
      'completed': 'Nenhum agendamento concluído',
      'cancelled': 'Nenhum agendamento cancelado',
      'no-show': 'Nenhum cliente faltou'
    };
    return titles[tab] || 'Nenhum agendamento encontrado';
  }

  getEmptyStateMessage(tab: string): string {
    const messages: {[key: string]: string} = {
      'all': 'Você ainda não possui agendamentos cadastrados.',
      'pending': 'Não há agendamentos aguardando confirmação.',
      'confirmed': 'Não há agendamentos confirmados no momento.',
      'completed': 'Nenhum agendamento foi concluído ainda.',
      'cancelled': 'Nenhum agendamento foi cancelado.',
      'no-show': 'Todos os clientes compareceram aos seus agendamentos.'
    };
    return messages[tab] || 'Nenhum agendamento encontrado para este status.';
  }

  // Count methods for tabs
  getConfirmedAppointments(): number {
    return this.appointments.filter(app => app.status === 'confirmed').length;
  }

  getCompletedAppointments(): number {
    return this.appointments.filter(app => app.status === 'completed').length;
  }

  getCancelledAppointments(): number {
    return this.appointments.filter(app => app.status === 'cancelled').length;
  }

  getNoShowAppointments(): number {
    return this.appointments.filter(app => app.status === 'no-show').length;
  }

  // Helpers de data locais (evitam shift de UTC)
  private localISO(d: Date): string {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  private parseLocalDate(dateStr: string): Date {
    try {
      const [y, m, d] = (dateStr || '').split('-').map((n: any) => parseInt(n, 10) || 0);
      return new Date(y, (m || 1) - 1, d || 1);
    } catch {
      return new Date();
    }
  }


  loadAppointments() {
    console.log('🔄 Iniciando carregamento de agendamentos...');

    // 📂 PRIMEIRO: Tentar carregar dados salvos no localStorage
    const savedAppointments = this.loadAppointmentsFromLocalStorage();
    if (savedAppointments && savedAppointments.length > 0) {
      console.log('✅ Usando dados salvos no localStorage');
      this.appointments = savedAppointments;
      this.filteredAppointments = [...this.appointments];
      this.filterAppointments();
      return; // Não fazer chamada da API se temos dados salvos
    }

    // 🔄 SEGUNDO: Se não há dados salvos, fazer chamada da API
    console.log('🔄 Nenhum dado salvo encontrado, carregando da API...');

    this.apiService.getAppointments({ hairdresserId: 1 }).subscribe({
      next: (response) => {
        console.log('📡 Resposta da API recebida:', response);

        if (response.success && response.data) {
          console.log('✅ Dados válidos da API, processando...');
          this.appointments = response.data.map((app: any) => ({
            id: app.id,
            clientName: app.client_name || 'Cliente',
            service: app.service_type,
            date: new Date(app.scheduled_at).toISOString().split('T')[0],
            time: new Date(app.scheduled_at).toTimeString().slice(0, 5),
            price: app.price,
            status: app.status === 'scheduled' ? 'pending' : app.status,
            hairdresserId: app.hairdresser_id,
            hairdresserName: 'Maria Cabeleireira',
            notes: app.notes,
            duration: app.duration_minutes,
            clientPhone: app.client_phone || ''
          }));

          console.log('📊 Agendamentos processados da API:', this.appointments.length, 'itens');
          console.log('👤 Primeiro agendamento da API:', this.appointments[0]);

          // 💾 Salvar os dados da API no localStorage para futuras sessões
          this.saveAppointmentsToLocalStorage();

          this.filteredAppointments = [...this.appointments];
          this.filterAppointments();
        } else {
          console.log('⚠️ Resposta da API sem dados válidos, usando dados mock...');
          // Fallback to mock data
          this.loadMockAppointments();
        }
      },
      error: (error) => {
        console.error('❌ Erro ao carregar agendamentos da API:', error);
        console.log('🔄 Usando dados mock como fallback...');
        // Fallback to mock data
        this.loadMockAppointments();
      }
    });
  }

  private loadMockAppointments() {
    // Filter appointments for current hairdresser
    // Use more flexible filtering to handle different hairdresserId formats
    this.appointments = this.dataService.getAppointments()
      .filter((app: any) => {
        // Handle different hairdresserId formats (1, '1', 'hd-1', etc.)
        const appHairdresserId = app.hairdresserId?.toString() || '';
        return appHairdresserId === '1' || appHairdresserId === 'hd-1' || appHairdresserId === '';
      })
      .sort((a: any, b: any) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB.getTime() - dateA.getTime(); // Most recent first
      });
    this.filteredAppointments = [...this.appointments];
  }

  private startRealTimeRefresh() {
    // Import AutoRefreshService if not already imported
    import('../../../shared/auto-refresh.service').then(({ AutoRefreshService }) => {
      const autoRefreshService = new AutoRefreshService(this.apiService, this.dataService);

      // Start real-time refresh for hairdresser appointments
      autoRefreshService.startRealTimeAppointmentRefresh(
        'hairdresser-appointments',
        'hairdresser',
        1, // hairdresser ID
        (newAppointments: any[]) => {
          // Update appointments when data changes
          // Use more flexible filtering to handle different hairdresserId formats
          this.appointments = newAppointments.filter((app: any) => {
            // Handle different hairdresserId formats (1, '1', 'hd-1', etc.)
            const appHairdresserId = app.hairdresserId?.toString() || '';
            return appHairdresserId === '1' || appHairdresserId === 'hd-1' || appHairdresserId === '';
          });
          this.filterAppointments();
        }
      );

      // Store reference for cleanup
      (this as any).autoRefreshService = autoRefreshService;
    });
  }

  ngOnDestroy() {
    // Stop real-time refresh when component is destroyed
    if ((this as any).autoRefreshService) {
      (this as any).autoRefreshService.stopRealTimeAppointmentRefresh('hairdresser-appointments');
    }
  }

  // Force refresh method for manual updates
  private forceRefreshAppointments() {
    // Use more flexible filtering to handle different hairdresserId formats
    this.appointments = this.dataService.getAppointments()
      .filter((app: any) => {
        // Handle different hairdresserId formats (1, '1', 'hd-1', etc.)
        const appHairdresserId = app.hairdresserId?.toString() || '';
        return appHairdresserId === '1' || appHairdresserId === 'hd-1' || appHairdresserId === '';
      })
      .sort((a: any, b: any) => {
        const dateA = new Date(`${a.date}T${a.time}`);
        const dateB = new Date(`${b.date}T${b.time}`);
        return dateB.getTime() - dateA.getTime(); // Most recent first
      });

    this.filterAppointments();
  }

  // Success message properties
  successMessage: string = '';
  showSuccessMessage: boolean = false;

  // Method to show success messages
  private showSuccess(message: string) {
    this.successMessage = message;
    this.showSuccessMessage = true;
    setTimeout(() => {
      this.showSuccessMessage = false;
      this.successMessage = '';
    }, 3000); // Hide after 3 seconds
  }

  // Debug method to check data synchronization
  debugAppointmentData() {
    console.log('🔧 DEBUG - Verificação de sincronização de dados');
    console.log('📊 Array local (this.appointments):', this.appointments.length, 'itens');
    console.log('📋 DataService (getAppointments()):', this.dataService.getAppointments().length, 'itens');

    if (this.appointments.length > 0) {
      console.log('👤 Primeiro agendamento local:', this.appointments[0]);
    }

    const allAppointments = this.dataService.getAppointments();
    if (allAppointments.length > 0) {
      console.log('👤 Primeiro agendamento no dataService:', allAppointments[0]);
    }

    // Verificar se IDs existem
    const localIds = this.appointments.map(a => a.id).filter(id => id != null);
    const dataServiceIds = allAppointments.map(a => a.id).filter(id => id != null);

    console.log('🆔 IDs no array local:', localIds);
    console.log('🆔 IDs no dataService:', dataServiceIds);

    // Verificar diferenças
    const missingInDataService = localIds.filter(id => !dataServiceIds.includes(id));
    const missingInLocal = dataServiceIds.filter(id => !localIds.includes(id));

    console.log('❌ IDs presentes no local mas ausentes no dataService:', missingInDataService);
    console.log('❌ IDs presentes no dataService mas ausentes no local:', missingInLocal);
  }

  // 💾 Método para salvar agendamentos no localStorage
  private saveAppointmentsToLocalStorage() {
    try {
      localStorage.setItem('hairdresser-appointments', JSON.stringify(this.appointments));
      console.log('💾 Agendamentos salvos no localStorage');
    } catch (error) {
      console.error('❌ Erro ao salvar no localStorage:', error);
    }
  }

  // 📂 Método para carregar agendamentos do localStorage
  private loadAppointmentsFromLocalStorage() {
    try {
      const saved = localStorage.getItem('hairdresser-appointments');
      if (saved) {
        const parsedAppointments = JSON.parse(saved);
        console.log('📂 Agendamentos carregados do localStorage:', parsedAppointments.length, 'itens');
        return parsedAppointments;
      }
    } catch (error) {
      console.error('❌ Erro ao carregar do localStorage:', error);
    }
    return null;
  }

  // 🗑️ Método para limpar dados salvos
  clearSavedData() {
    console.log('🗑️ Limpando dados salvos do localStorage...');

    if (confirm('ATENÇÃO: Isso vai remover todas as mudanças salvas e voltar aos dados originais da API. Continuar?')) {
      try {
        localStorage.removeItem('hairdresser-appointments');
        console.log('✅ Dados salvos removidos do localStorage');

        // Recarregar dados da API
        this.loadAppointments();
        this.showSuccess('Dados salvos limpos! Voltando aos dados originais.');
      } catch (error) {
        console.error('❌ Erro ao limpar dados:', error);
      }
    }
  }

  // Force API reload method
  forceApiReload() {
    console.log('🔄 Forçando recarregamento da API...');

    // ⚠️ AVISO: Isso vai sobrescrever as mudanças locais!
    if (confirm('ATENÇÃO: Recarregar a API vai sobrescrever todas as mudanças locais não salvas. Continuar?')) {
      this.loadAppointments();
    }
  }

}

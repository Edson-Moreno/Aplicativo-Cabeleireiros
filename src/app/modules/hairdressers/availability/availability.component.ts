import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-availability',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <section class="availability">
      <h2>Centro de Disponibilidade Profissional</h2>

      <!-- Header com Informações -->
      <fieldset class="info-header">
        <legend>
          <i class="fas fa-calendar-alt"></i>
          Informações Gerais
        </legend>
        <div class="info-content">
          <div class="info-item">
            <i class="fas fa-clock"></i>
            <span>Gerencie seus horários de trabalho</span>
          </div>
          <div class="info-item">
            <i class="fas fa-calendar-check"></i>
            <span>Defina sua disponibilidade semanal</span>
          </div>
        </div>
      </fieldset>

      <!-- Formulário de Adição -->
      <fieldset class="form-section">
        <legend>
          <i class="fas fa-plus-circle"></i>
          Adicionar Horário de Trabalho
        </legend>
        <p class="description">Configure os dias e horários em que você estará disponível para atendimentos.</p>

        <form (ngSubmit)="addWorkingDay()" #availabilityForm="ngForm">
          <div class="form-grid">
            <div class="form-group">
              <label for="day">Dia da Semana:</label>
              <select id="day" name="day" [(ngModel)]="newDay.day" required class="form-select">
                <option value="">Selecione o dia</option>
                <option value="Segunda-feira">Segunda-feira</option>
                <option value="Terça-feira">Terça-feira</option>
                <option value="Quarta-feira">Quarta-feira</option>
                <option value="Quinta-feira">Quinta-feira</option>
                <option value="Sexta-feira">Sexta-feira</option>
                <option value="Sábado">Sábado</option>
                <option value="Domingo">Domingo</option>
              </select>
            </div>

            <div class="form-group">
              <label for="startTime">Hora de Início:</label>
              <input type="time" id="startTime" name="startTime" [(ngModel)]="newDay.startTime" required class="form-input">
            </div>

            <div class="form-group">
              <label for="endTime">Hora de Fim:</label>
              <input type="time" id="endTime" name="endTime" [(ngModel)]="newDay.endTime" required class="form-input">
            </div>
          </div>

          <div class="form-actions">
            <button type="submit" [disabled]="!availabilityForm.valid" class="btn-primary">
              <i class="fas fa-plus"></i>
              Adicionar Horário
            </button>
          </div>
        </form>
      </fieldset>

      <!-- Lista de Horários -->
      <fieldset class="schedule-section">
        <legend>
          <i class="fas fa-list"></i>
          Horários Configurados
        </legend>
        <p class="description">Visualize e gerencie todos os seus horários de trabalho definidos.</p>

        <div class="section-header">
          <span class="results-count">{{ workingDays.length }} horário(s) configurado(s)</span>
        </div>

        <div *ngIf="workingDays.length === 0" class="empty-state">
          <div class="empty-state-content">
            <i class="fas fa-calendar-times"></i>
            <h4>Nenhum horário definido</h4>
            <p>Adicione seus primeiros horários de trabalho usando o formulário acima.</p>
          </div>
        </div>

        <div *ngIf="workingDays.length > 0" class="schedule-grid">
          <div *ngFor="let day of workingDays; let i = index" class="schedule-card">
            <div class="schedule-header">
              <div class="day-info">
                <h4>{{ day.day }}</h4>
                <span class="day-badge">Trabalho</span>
              </div>
            </div>

            <div class="schedule-content">
              <div class="time-info">
                <div class="time-item">
                  <i class="fas fa-sun"></i>
                  <span>Início: {{ day.startTime }}</span>
                </div>
                <div class="time-item">
                  <i class="fas fa-moon"></i>
                  <span>Fim: {{ day.endTime }}</span>
                </div>
                <div class="time-item duration">
                  <i class="fas fa-clock"></i>
                  <span>Duração: {{ calculateDayHours(day) }}h</span>
                </div>
              </div>
            </div>

            <div class="schedule-actions">
              <button (click)="editDay(i)" class="btn-action btn-edit" title="Editar horário">
                <i class="fas fa-edit"></i>
                Editar
              </button>
              <button (click)="removeDay(i)" class="btn-action btn-delete" title="Remover horário">
                <i class="fas fa-trash"></i>
                Remover
              </button>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Resumo da Disponibilidade -->
      <fieldset class="summary-section">
        <legend>
          <i class="fas fa-chart-line"></i>
          Resumo da Disponibilidade
        </legend>
        <p class="description">Estatísticas gerais sobre sua disponibilidade semanal.</p>

        <div class="summary-grid">
          <div class="summary-card primary">
            <div class="summary-icon">
              <i class="fas fa-calendar-week"></i>
            </div>
            <div class="summary-content">
              <h3>{{ workingDays.length }}</h3>
              <p>Dias de Trabalho</p>
              <span class="summary-trend">Semanal</span>
            </div>
          </div>

          <div class="summary-card success">
            <div class="summary-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="summary-content">
              <h3>{{ calculateAverageHours() }}</h3>
              <p>Horário Médio</p>
              <span class="summary-trend">Por dia</span>
            </div>
          </div>

          <div class="summary-card info">
            <div class="summary-icon">
              <i class="fas fa-hourglass-half"></i>
            </div>
            <div class="summary-content">
              <h3>{{ calculateTotalHours() }}</h3>
              <p>Horas Totais</p>
              <span class="summary-trend">Semanal</span>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Modal de Edição -->
      <div *ngIf="editingIndex !== null" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-edit"></i>
              Editar Horário de Trabalho
            </h3>
            <button type="button" (click)="cancelEdit()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <form (ngSubmit)="saveEdit()" #editForm="ngForm">
            <div class="form-grid">
              <div class="form-group">
                <label for="editDay">Dia da Semana:</label>
                <select id="editDay" name="editDay" [(ngModel)]="editDayData.day" required class="form-select">
                  <option value="Segunda-feira">Segunda-feira</option>
                  <option value="Terça-feira">Terça-feira</option>
                  <option value="Quarta-feira">Quarta-feira</option>
                  <option value="Quinta-feira">Quinta-feira</option>
                  <option value="Sexta-feira">Sexta-feira</option>
                  <option value="Sábado">Sábado</option>
                  <option value="Domingo">Domingo</option>
                </select>
              </div>

              <div class="form-group">
                <label for="editStartTime">Hora de Início:</label>
                <input type="time" id="editStartTime" name="editStartTime" [(ngModel)]="editDayData.startTime" required class="form-input">
              </div>

              <div class="form-group">
                <label for="editEndTime">Hora de Fim:</label>
                <input type="time" id="editEndTime" name="editEndTime" [(ngModel)]="editDayData.endTime" required class="form-input">
              </div>
            </div>

            <div class="modal-actions">
              <button type="submit" [disabled]="!editForm.valid" class="btn-primary">
                <i class="fas fa-save"></i>
                Salvar Alterações
              </button>
              <button type="button" (click)="cancelEdit()" class="btn-secondary">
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
    .availability {
      padding: 2rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      min-height: 100vh;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .availability h2 {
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

    /* Info Header */
    .info-header {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      border-color: #3b82f6;
    }

    .info-content {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-top: 1rem;
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 1rem;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 12px;
      border: 1px solid #e5e7eb;
    }

    .info-item i {
      color: #3b82f6;
      font-size: 1.5rem;
      background: linear-gradient(135deg, #e0e7ff 0%, #c7d2fe 100%);
      padding: 0.5rem;
      border-radius: 8px;
    }

    .info-item span {
      font-weight: 600;
      color: #1e40af;
    }

    /* Form Section */
    .form-section {
      border-color: #10b981;
    }

    .form-section legend {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      box-shadow: 0 4px 12px rgba(16, 185, 129, 0.3);
    }

    .form-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
    }

    .form-group label {
      font-weight: 600;
      color: #374151;
      margin-bottom: 0.5rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .form-group label::before {
      content: '';
      width: 4px;
      height: 16px;
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      border-radius: 2px;
    }

    .form-input, .form-select {
      padding: 0.875rem 1rem;
      border: 2px solid #e5e7eb;
      border-radius: 12px;
      font-size: 1rem;
      transition: all 0.3s ease;
      background: white;
    }

    .form-input:focus, .form-select:focus {
      outline: none;
      border-color: #3b82f6;
      box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
    }

    .form-actions {
      display: flex;
      justify-content: center;
      margin-top: 1.5rem;
    }

    /* Schedule Section */
    .schedule-section {
      border-color: #f59e0b;
    }

    .schedule-section legend {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
    }

    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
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

    .schedule-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .schedule-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.5rem;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .schedule-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
      border-color: #3b82f6;
    }

    .schedule-header {
      margin-bottom: 1rem;
    }

    .day-info {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .day-info h4 {
      margin: 0;
      color: #1e40af;
      font-size: 1.25rem;
      font-weight: 700;
    }

    .day-badge {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.8rem;
      font-weight: 600;
    }

    .time-info {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .time-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      padding: 0.5rem;
      background: rgba(255, 255, 255, 0.8);
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .time-item i {
      color: #6b7280;
      font-size: 1rem;
    }

    .time-item span {
      font-weight: 600;
      color: #374151;
    }

    .time-item.duration {
      background: linear-gradient(135deg, #fef3c7 0%, #fde68a 100%);
      border-color: #f59e0b;
    }

    .time-item.duration i {
      color: #f59e0b;
    }

    .schedule-actions {
      display: flex;
      gap: 0.75rem;
      margin-top: 1.5rem;
      justify-content: flex-end;
    }

    .btn-action {
      padding: 0.5rem 1rem;
      border: none;
      border-radius: 8px;
      cursor: pointer;
      font-size: 0.9rem;
      font-weight: 600;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      min-width: 80px;
      justify-content: center;
    }

    .btn-edit {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      color: white;
      box-shadow: 0 2px 8px rgba(245, 158, 11, 0.3);
    }

    .btn-edit:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(245, 158, 11, 0.4);
    }

    .btn-delete {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }

    .btn-delete:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 16px rgba(239, 68, 68, 0.4);
    }

    /* Summary Section */
    .summary-section {
      border-color: #8b5cf6;
    }

    .summary-section legend {
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
      box-shadow: 0 4px 12px rgba(139, 92, 246, 0.3);
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-top: 1rem;
    }

    .summary-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      padding: 1.5rem;
      text-align: center;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .summary-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .summary-card.primary {
      border-color: #3b82f6;
    }

    .summary-card.primary:hover {
      border-color: #1d4ed8;
    }

    .summary-card.success {
      border-color: #10b981;
    }

    .summary-card.success:hover {
      border-color: #059669;
    }

    .summary-card.info {
      border-color: #8b5cf6;
    }

    .summary-card.info:hover {
      border-color: #7c3aed;
    }

    .summary-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      margin: 0 auto 1rem;
      font-size: 1.5rem;
    }

    .summary-card.primary .summary-icon {
      background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
      color: #3b82f6;
    }

    .summary-card.success .summary-icon {
      background: linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%);
      color: #10b981;
    }

    .summary-card.info .summary-icon {
      background: linear-gradient(135deg, #e9d5ff 0%, #d8b4fe 100%);
      color: #8b5cf6;
    }

    .summary-content h3 {
      font-size: 2rem;
      font-weight: 700;
      margin: 0 0 0.5rem 0;
      color: #1e40af;
    }

    .summary-content p {
      font-size: 0.9rem;
      color: #6b7280;
      margin: 0 0 0.5rem 0;
      font-weight: 600;
    }

    .summary-trend {
      font-size: 0.8rem;
      color: #9ca3af;
      font-weight: 500;
    }

    /* Buttons */
    .btn-primary {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      padding: 0.875rem 2rem;
      border: none;
      border-radius: 12px;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .btn-primary:hover:not(:disabled) {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
    }

    .btn-primary:disabled {
      background: #d1d5db;
      cursor: not-allowed;
      transform: none;
      box-shadow: none;
    }

    .btn-secondary {
      background: linear-gradient(135deg, #6b7280 0%, #4b5563 100%);
      color: white;
      padding: 0.875rem 2rem;
      border: none;
      border-radius: 12px;
      font-weight: 600;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 4px 12px rgba(107, 114, 128, 0.3);
    }

    .btn-secondary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(107, 114, 128, 0.4);
    }

    /* Modal */
    .modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      justify-content: center;
      align-items: center;
      z-index: 1000;
      backdrop-filter: blur(4px);
    }

    .modal {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 20px;
      padding: 2rem;
      width: 90%;
      max-width: 500px;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.2);
      border: 2px solid #e5e7eb;
      animation: modalSlideIn 0.3s ease-out;
    }

    @keyframes modalSlideIn {
      from {
        opacity: 0;
        transform: translateY(-20px) scale(0.95);
      }
      to {
        opacity: 1;
        transform: translateY(0) scale(1);
      }
    }

    .modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1.5rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .modal-header h3 {
      margin: 0;
      color: #1e40af;
      font-size: 1.25rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-close {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      color: white;
      border: none;
      border-radius: 50%;
      width: 40px;
      height: 40px;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.3s ease;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }

    .btn-close:hover {
      transform: scale(1.1);
      box-shadow: 0 4px 16px rgba(239, 68, 68, 0.4);
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      margin-top: 2rem;
      padding-top: 1rem;
      border-top: 2px solid #e5e7eb;
    }

    /* Responsividade */
    @media (max-width: 768px) {
      .availability {
        padding: 1rem;
      }

      .availability h2 {
        font-size: 2rem;
      }

      fieldset {
        padding: 1.5rem;
        margin-bottom: 1.5rem;
      }

      .form-grid {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .schedule-grid {
        grid-template-columns: 1fr;
      }

      .summary-grid {
        grid-template-columns: 1fr;
      }

      .info-content {
        grid-template-columns: 1fr;
      }

      .modal {
        width: 95%;
        padding: 1.5rem;
      }
    }

    @media (max-width: 480px) {
      .availability h2 {
        font-size: 1.5rem;
      }

      fieldset {
        padding: 1rem;
      }

      .schedule-card {
        padding: 1rem;
      }

      .summary-card {
        padding: 1rem;
      }

      .btn-primary, .btn-secondary {
        padding: 0.75rem 1.5rem;
        font-size: 0.9rem;
      }
    }
  `]
})
export class AvailabilityComponent implements OnInit {
  workingDays: any[] = [];

  newDay = {
    day: '',
    startTime: '09:00',
    endTime: '18:00'
  };

  editingIndex: number | null = null;
  editDayData = {
    day: '',
    startTime: '',
    endTime: ''
  };

  constructor(private apiService: ApiService) {}

  ngOnInit() {
    this.loadAvailability();
  }

  loadAvailability() {
    this.apiService.getAvailability().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.workingDays = response.data.map((item: any) => ({
            id: item.id,
            day: this.mapDayOfWeekToPortuguese(item.day_of_week),
            startTime: item.start_time,
            endTime: item.end_time
          }));
        }
      },
      error: (error) => {
        console.error('Error loading availability:', error);
        // Keep empty array if error
      }
    });
  }

  private mapDayOfWeekToPortuguese(day: string): string {
    const mapping: {[key: string]: string} = {
      'monday': 'Segunda-feira',
      'tuesday': 'Terça-feira',
      'wednesday': 'Quarta-feira',
      'thursday': 'Quinta-feira',
      'friday': 'Sexta-feira',
      'saturday': 'Sábado',
      'sunday': 'Domingo'
    };
    return mapping[day] || day;
  }

  private mapPortugueseToDayOfWeek(day: string): string {
    const mapping: {[key: string]: string} = {
      'Segunda-feira': 'monday',
      'Terça-feira': 'tuesday',
      'Quarta-feira': 'wednesday',
      'Quinta-feira': 'thursday',
      'Sexta-feira': 'friday',
      'Sábado': 'saturday',
      'Domingo': 'sunday'
    };
    return mapping[day] || day;
  }

  addWorkingDay() {
    if (this.newDay.day && this.newDay.startTime && this.newDay.endTime) {
      const dayOfWeek = this.mapPortugueseToDayOfWeek(this.newDay.day);

      this.apiService.createAvailability({
        dayOfWeek,
        startTime: this.newDay.startTime,
        endTime: this.newDay.endTime
      }).subscribe({
        next: (response) => {
          if (response.success) {
            alert('Horário adicionado com sucesso!');
            this.newDay.day = '';
            this.loadAvailability(); // Reload the list
          } else {
            alert('Erro ao adicionar horário: ' + (response.message || 'Erro desconhecido'));
          }
        },
        error: (error) => {
          console.error('Error adding availability:', error);
          alert('Erro ao adicionar horário. Tente novamente.');
        }
      });
    }
  }

  editDay(index: number) {
    this.editingIndex = index;
    this.editDayData = { ...this.workingDays[index] };
  }

  saveEdit() {
    if (this.editingIndex !== null) {
      const day = this.workingDays[this.editingIndex];
      if (day.id) {
        const dayOfWeek = this.mapPortugueseToDayOfWeek(this.editDayData.day);

        this.apiService.updateAvailability(day.id, {
          startTime: this.editDayData.startTime,
          endTime: this.editDayData.endTime
        }).subscribe({
          next: (response) => {
            if (response.success) {
              alert('Horário atualizado com sucesso!');
              this.cancelEdit();
              this.loadAvailability(); // Reload the list
            } else {
              alert('Erro ao atualizar horário: ' + (response.message || 'Erro desconhecido'));
            }
          },
          error: (error) => {
            console.error('Error updating availability:', error);
            alert('Erro ao atualizar horário. Tente novamente.');
          }
        });
      }
    }
  }

  cancelEdit() {
    this.editingIndex = null;
    this.editDayData = { day: '', startTime: '', endTime: '' };
  }

  removeDay(index: number) {
    if (confirm('Tem certeza que deseja remover este dia?')) {
      const day = this.workingDays[index];
      if (day.id) {
        this.apiService.deleteAvailability(day.id).subscribe({
          next: (response) => {
            if (response.success) {
              alert('Horário removido com sucesso!');
              this.loadAvailability(); // Reload the list
            } else {
              alert('Erro ao remover horário: ' + (response.message || 'Erro desconhecido'));
            }
          },
          error: (error) => {
            console.error('Error removing availability:', error);
            alert('Erro ao remover horário. Tente novamente.');
          }
        });
      }
    }
  }

  calculateDayHours(day: any): number {
    const start = this.parseTime(day.startTime);
    const end = this.parseTime(day.endTime);
    return +(end - start).toFixed(1);
  }

  calculateAverageHours(): string {
    if (this.workingDays.length === 0) return 'N/A';

    let totalHours = 0;
    this.workingDays.forEach(day => {
      totalHours += this.calculateDayHours(day);
    });

    const averageHours = totalHours / this.workingDays.length;
    return `${averageHours.toFixed(1)} horas/dia`;
  }

  calculateTotalHours(): string {
    if (this.workingDays.length === 0) return 'N/A';

    let totalHours = 0;
    this.workingDays.forEach(day => {
      totalHours += this.calculateDayHours(day);
    });

    return `${totalHours.toFixed(1)} horas/semana`;
  }

  private parseTime(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours + minutes / 60;
  }
}

import { Component, OnInit, AfterViewInit, OnDestroy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { Chart, registerables } from 'chart.js';
Chart.register(...registerables);

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule],
  template: `
    <section class="reports">
      <h2>Centro de Relatórios Profissional</h2>

      <!-- Filtros e Controles Avançados -->
      <fieldset class="filters-section">
        <legend>
          <i class="fas fa-filter"></i>
          Filtros Avançados
        </legend>
        <p class="description">Configure os parâmetros para gerar relatórios personalizados e insights estratégicos.</p>

        <div class="filters-grid">
          <div class="filter-group">
            <label>Período:</label>
            <select [(ngModel)]="reportType" (change)="loadReport()" class="filter-select">
              <option value="daily">Diário</option>
              <option value="weekly">Semanal</option>
              <option value="monthly">Mensal</option>
              <option value="quarterly">Trimestral</option>
              <option value="yearly">Anual</option>
              <option value="custom">Personalizado</option>
            </select>
          </div>

          <div class="filter-group" *ngIf="reportType === 'custom'">
            <label>Data Inicial:</label>
            <input type="date" [(ngModel)]="customStartDate" (change)="loadReport()" class="filter-input">
          </div>

          <div class="filter-group" *ngIf="reportType === 'custom'">
            <label>Data Final:</label>
            <input type="date" [(ngModel)]="customEndDate" (change)="loadReport()" class="filter-input">
          </div>

          <div class="filter-group">
            <label>Status:</label>
            <select [(ngModel)]="statusFilter" (change)="loadReport()" class="filter-select">
              <option value="all">Todos</option>
              <option value="completed">Concluídos</option>
              <option value="pending">Pendentes</option>
              <option value="confirmed">Confirmados</option>
              <option value="cancelled">Cancelados</option>
            </select>
          </div>

          <div class="filter-group">
            <label>Comparar com:</label>
            <select [(ngModel)]="comparisonPeriod" (change)="loadComparison()" class="filter-select">
              <option value="none">Nenhum</option>
              <option value="previous">Período Anterior</option>
              <option value="same-last-year">Mesmo Período Ano Anterior</option>
            </select>
          </div>
        </div>

        <div class="action-buttons">
          <button class="btn-primary" (click)="generateReport()">
            <i class="fas fa-sync-alt"></i>
            Gerar Relatório
          </button>
          <button class="btn-secondary" (click)="downloadPDF()">
            <i class="fas fa-file-pdf"></i>
            Exportar PDF
          </button>
          <button class="btn-secondary" (click)="exportExcel()">
            <i class="fas fa-file-excel"></i>
            Exportar Excel
          </button>
          <button class="btn-secondary" (click)="exportCSV()">
            <i class="fas fa-file-csv"></i>
            Exportar CSV
          </button>
          <button class="btn-outline" (click)="scheduleReport()">
            <i class="fas fa-clock"></i>
            Agendar Relatório
          </button>
        </div>
      </fieldset>

      <!-- KPIs Principais -->
      <fieldset class="kpi-section">
        <legend>
          <i class="fas fa-chart-line"></i>
          Indicadores de Performance
        </legend>
        <p class="description">Métricas essenciais para acompanhar o desempenho do seu negócio.</p>

        <div class="kpi-grid">
          <div class="kpi-card primary">
            <div class="kpi-icon">
              <i class="fas fa-calendar-check"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ appointmentStats.total }}</h3>
              <p>Total de Agendamentos</p>
              <span class="kpi-change" [class.positive]="comparisonData?.appointments > 0" [class.negative]="comparisonData?.appointments < 0">
                <i class="fas" [class.fa-arrow-up]="comparisonData?.appointments > 0" [class.fa-arrow-down]="comparisonData?.appointments < 0"></i>
                {{ comparisonData?.appointments || 0 }}%
              </span>
            </div>
          </div>

          <div class="kpi-card success">
            <div class="kpi-icon">
              <i class="fas fa-check-circle"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ completionRate }}%</h3>
              <p>Taxa de Conclusão</p>
              <span class="kpi-change" [class.positive]="comparisonData?.completion > 0" [class.negative]="comparisonData?.completion < 0">
                <i class="fas" [class.fa-arrow-up]="comparisonData?.completion > 0" [class.fa-arrow-down]="comparisonData?.completion < 0"></i>
                {{ comparisonData?.completion || 0 }}%
              </span>
            </div>
          </div>

          <div class="kpi-card revenue">
            <div class="kpi-icon">
              <i class="fas fa-dollar-sign"></i>
            </div>
            <div class="kpi-content">
              <h3>CVE {{ revenueStats.totalRevenue | number:'1.0-0' }}</h3>
              <p>Receita Total</p>
              <span class="kpi-change" [class.positive]="comparisonData?.revenue > 0" [class.negative]="comparisonData?.revenue < 0">
                <i class="fas" [class.fa-arrow-up]="comparisonData?.revenue > 0" [class.fa-arrow-down]="comparisonData?.revenue < 0"></i>
                {{ comparisonData?.revenue || 0 }}%
              </span>
            </div>
          </div>

          <div class="kpi-card info">
            <div class="kpi-icon">
              <i class="fas fa-clock"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ workHoursStats.totalWeeklyHours }}h</h3>
              <p>Horas Trabalhadas</p>
              <span class="kpi-trend">Semanal</span>
            </div>
          </div>

          <div class="kpi-card warning">
            <div class="kpi-icon">
              <i class="fas fa-users"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getWaitingQueueCount() }}</h3>
              <p>Fila de Espera</p>
              <span class="kpi-trend">Clientes</span>
            </div>
          </div>

          <div class="kpi-card danger">
            <div class="kpi-icon">
              <i class="fas fa-bell"></i>
            </div>
            <div class="kpi-content">
              <h3>{{ getUnreadNotifications() }}</h3>
              <p>Notificações</p>
              <span class="kpi-trend">Não lidas</span>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Gráficos Interativos -->
      <fieldset class="charts-section">
        <legend>
          <i class="fas fa-chart-bar"></i>
          Análise Visual
        </legend>
        <p class="description">Visualizações interativas para melhor compreensão dos dados.</p>

        <div class="charts-grid">
          <!-- Gráfico de Status de Agendamentos -->
          <div class="chart-card">
            <div class="chart-header">
              <h3><i class="fas fa-chart-pie"></i> Status dos Agendamentos</h3>
              <div class="chart-controls">
                <button class="chart-btn" (click)="openAppointmentsModal()">
                  <i class="fas fa-expand"></i>
                </button>
              </div>
            </div>
            <div class="chart-container">
              <div class="chart-placeholder">
                <canvas id="appointmentsChart" width="400" height="200"></canvas>
              </div>
            </div>
          </div>

          <!-- Gráfico de Receita por Serviço -->
          <div class="chart-card">
            <div class="chart-header">
              <h3><i class="fas fa-chart-line"></i> Receita por Serviço</h3>
              <div class="chart-controls">
                <button class="chart-btn" (click)="toggleChartType('revenue')">
                  <i class="fas fa-chart-area"></i>
                </button>
              </div>
            </div>
            <div class="chart-container">
              <div class="chart-placeholder">
                <canvas id="revenueChart" width="400" height="200"></canvas>
              </div>
            </div>
          </div>

          <!-- Gráfico de Tendências -->
          <div class="chart-card">
            <div class="chart-header">
              <h3><i class="fas fa-trending-up"></i> Tendências de Receita</h3>
              <div class="chart-controls">
                <select [(ngModel)]="trendPeriod" (change)="updateTrendChart()" class="chart-select">
                  <option value="7">7 dias</option>
                  <option value="30">30 dias</option>
                  <option value="90">90 dias</option>
                </select>
              </div>
            </div>
            <div class="chart-container">
              <div class="chart-placeholder">
                <canvas id="trendChart" width="400" height="200"></canvas>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Análise Detalhada -->
      <fieldset class="analysis-section">
        <legend>
          <i class="fas fa-analytics"></i>
          Análise Detalhada
        </legend>
        <p class="description">Insights estratégicos e recomendações baseadas nos dados.</p>

        <div class="analysis-grid">
          <!-- Top Serviços -->
          <div class="analysis-card">
            <h3><i class="fas fa-star"></i> Serviços Mais Populares</h3>
            <div class="services-list">
              <div *ngFor="let service of popularHairstyles; let i = index" class="service-rank">
                <div class="rank-number">{{ i + 1 }}</div>
                <div class="service-details">
                  <h4>{{ service.name }}</h4>
                  <div class="service-metrics">
                    <span class="metric">{{ service.count }} agendamentos</span>
                    <span class="price">CVE {{ service.price }}</span>
                  </div>
                </div>
                <div class="service-bar">
                  <div class="bar-fill" [style.width.%]="(service.count / popularHairstyles[0]?.count) * 100"></div>
                </div>
              </div>
            </div>
          </div>

          <!-- Performance por Dia da Semana -->
          <div class="analysis-card">
            <h3><i class="fas fa-calendar-week"></i> Performance por Dia</h3>
            <div class="weekly-performance">
              <div *ngFor="let day of weeklyData" class="day-performance">
                <div class="day-name">{{ day.name }}</div>
                <div class="day-bar">
                  <div class="bar-fill" [style.width.%]="day.percentage"></div>
                </div>
                <div class="day-value">{{ day.value }}</div>
              </div>
            </div>
          </div>

          <!-- Insights e Recomendações -->
          <div class="analysis-card">
            <h3><i class="fas fa-lightbulb"></i> Insights & Recomendações</h3>
            <div class="insights-list">
              <div *ngFor="let insight of insights" class="insight-item" [class]="insight.type">
                <div class="insight-icon">
                  <i class="fas" [class]="insight.icon"></i>
                </div>
                <div class="insight-content">
                  <h4>{{ insight.title }}</h4>
                  <p>{{ insight.description }}</p>
                  <span class="insight-impact">{{ insight.impact }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Relatório Detalhado -->
      <fieldset class="detailed-report-section" *ngIf="currentReport">
        <legend>
          <i class="fas fa-file-alt"></i>
          Relatório Detalhado
        </legend>
        <p class="description">Relatório completo com métricas detalhadas e análise de performance.</p>

        <div class="report-card">
          <div class="report-header">
            <div class="report-title">
              <h3>{{ getReportTitle() }}</h3>
              <span class="report-period">{{ getReportDateRange() }}</span>
            </div>
            <div class="report-actions">
              <button class="btn-sm" (click)="printReport()">
                <i class="fas fa-print"></i>
              </button>
              <button class="btn-sm" (click)="shareReport()">
                <i class="fas fa-share"></i>
              </button>
            </div>
          </div>

          <div class="report-content">
            <!-- Métricas Detalhadas -->
            <div class="detailed-metrics">
              <div class="metric-group">
                <h4>Agendamentos</h4>
                <div class="metric-grid">
                  <div class="metric-item">
                    <span class="metric-label">Total</span>
                    <span class="metric-value">{{ currentReport.total }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">Concluídos</span>
                    <span class="metric-value">{{ currentReport.completed }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">Pendentes</span>
                    <span class="metric-value">{{ currentReport.pending }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">Cancelados</span>
                    <span class="metric-value">{{ currentReport.cancelled }}</span>
                  </div>
                </div>
              </div>

              <div class="metric-group">
                <h4>Financeiro</h4>
                <div class="metric-grid">
                  <div class="metric-item">
                    <span class="metric-label">Receita Total</span>
                    <span class="metric-value">CVE {{ currentReport.revenue | number:'1.0-0' }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">Receita Média</span>
                    <span class="metric-value">CVE {{ currentReport.averageRevenue | number:'1.0-0' }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">Lucro Estimado</span>
                    <span class="metric-value">CVE {{ currentReport.profit | number:'1.0-0' }}</span>
                  </div>
                  <div class="metric-item">
                    <span class="metric-label">Margem</span>
                    <span class="metric-value">{{ currentReport.margin }}%</span>
                  </div>
                </div>
              </div>
            </div>

            <!-- Tabela de Serviços Detalhada -->
            <div class="services-table" *ngIf="currentReport?.services?.length > 0">
              <h4><i class="fas fa-list"></i> Detalhamento por Serviço</h4>
              <div class="table-responsive">
                <table class="data-table">
                  <thead>
                    <tr>
                      <th>Serviço</th>
                      <th>Quantidade</th>
                      <th>Receita</th>
                      <th>Receita Média</th>
                      <th>Participação</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let service of currentReport.services">
                      <td>{{ service.service }}</td>
                      <td>{{ service.count }}</td>
                      <td>CVE {{ service.revenue | number:'1.0-0' }}</td>
                      <td>CVE {{ service.averageRevenue | number:'1.0-0' }}</td>
                      <td>{{ service.percentage }}%</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            <!-- Lista de Agendamentos -->
            <div class="appointments-list" *ngIf="currentReport?.appointments?.length > 0">
              <h4><i class="fas fa-calendar"></i> Agendamentos do Período</h4>
              <div class="appointments-grid">
                <div *ngFor="let appointment of currentReport.appointments" class="appointment-item" [class]="appointment.status">
                  <div class="appointment-header">
                    <h5>{{ appointment.clientName }}</h5>
                    <span class="appointment-status">{{ appointment.status }}</span>
                  </div>
                  <div class="appointment-details">
                    <span class="service">{{ appointment.service }}</span>
                    <span class="date">{{ formatDate(appointment.date) }} às {{ appointment.time }}</span>
                    <span class="price">CVE {{ appointment.price }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </fieldset>



      <!-- Modal de Agendamento de Relatório -->
      <div *ngIf="showScheduleModal" class="modal-overlay">
        <div class="modal">
          <div class="modal-header">
            <h3>
              <i class="fas fa-clock"></i>
              Agendar Relatório Automático
            </h3>
            <button type="button" (click)="closeScheduleModal()" class="btn-close" title="Fechar">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-content">
            <form class="schedule-form">
              <div class="form-group">
                <label>Frequência:</label>
                <select [(ngModel)]="scheduleFrequency" name="frequency" class="form-control">
                  <option value="daily">Diário</option>
                  <option value="weekly">Semanal</option>
                  <option value="monthly">Mensal</option>
                </select>
              </div>
              <div class="form-group">
                <label>Email para envio:</label>
                <input type="email" [(ngModel)]="scheduleEmail" name="email" class="form-control" placeholder="seu@email.com">
              </div>
              <div class="form-group">
                <label>Formato:</label>
                <select [(ngModel)]="scheduleFormat" name="format" class="form-control">
                  <option value="pdf">PDF</option>
                  <option value="excel">Excel</option>
                  <option value="both">Ambos</option>
                </select>
              </div>
            </form>
          </div>

          <div class="modal-actions">
            <button type="button" (click)="closeScheduleModal()" class="btn-secondary">
              <i class="fas fa-times"></i>
              Cancelar
            </button>
            <button type="button" (click)="confirmSchedule()" class="btn-primary">
              <i class="fas fa-check"></i>
              Agendar
            </button>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .reports {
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
      border-bottom: 2px solid #2563eb;
      display: inline-block;
    }

    legend i {
      color: #2563eb;
      font-size: 1.25rem;
      margin-right: 0.5rem;
    }

    .description {
      color: #4b5563;
      font-size: 1rem;
      margin-bottom: 1.5rem;
      font-style: normal;
    }

    .filters-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .filter-group {
      margin-bottom: 1rem;
    }

    label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #374151;
    }

    .filter-select, .filter-input {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }

    .filter-select:focus, .filter-input:focus {
      border-color: #2563eb;
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.2);
      background-color: white;
    }

    .action-buttons {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
      justify-content: center;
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
      box-shadow: 0 4px 12px rgb(59 130 246 / 0.3);
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgb(59 130 246 / 0.5);
    }

    .btn-secondary {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      border: 2px solid #d1d5db;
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
      background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
    }

    .btn-outline {
      background: white;
      color: #6b7280;
      border: 2px solid #d1d5db;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s ease;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-outline:hover {
      border-color: #2563eb;
      color: #2563eb;
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(37, 99, 235, 0.2);
    }

    .kpi-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
    }

    .kpi-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      text-align: center;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
      border: 2px solid transparent;
    }

    .kpi-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .kpi-card.primary {
      border-color: var(--primary-color, #3b82f6);
    }

    .kpi-card.success {
      border-color: var(--success-color, #10b981);
    }

    .kpi-card.revenue {
      border-color: var(--revenue-color, #8b5cf6);
    }

    .kpi-card.info {
      border-color: var(--info-color, #06b6d4);
    }

    .kpi-card.warning {
      border-color: var(--warning-color, #f59e0b);
    }

    .kpi-card.danger {
      border-color: var(--danger-color, #ef4444);
    }

    .kpi-icon {
      font-size: 2rem;
      color: var(--primary-color, #2563eb);
      margin-bottom: 1rem;
    }

    .kpi-card.primary .kpi-icon {
      color: var(--primary-color, #3b82f6);
    }

    .kpi-card.success .kpi-icon {
      color: var(--success-color, #10b981);
    }

    .kpi-card.revenue .kpi-icon {
      color: var(--revenue-color, #8b5cf6);
    }

    .kpi-card.info .kpi-icon {
      color: var(--info-color, #06b6d4);
    }

    .kpi-card.warning .kpi-icon {
      color: var(--warning-color, #f59e0b);
    }

    .kpi-card.danger .kpi-icon {
      color: var(--danger-color, #ef4444);
    }

    .kpi-content h3 {
      margin: 0;
      font-size: 2rem;
      font-weight: 700;
      color: var(--header-text-color, #1e40af);
    }

    .kpi-content p {
      margin: 0.25rem 0 0.5rem 0;
      font-weight: 600;
      color: var(--text-color, #374151);
    }

    .kpi-change, .kpi-trend {
      font-size: 0.8rem;
      font-weight: 500;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .kpi-change.positive {
      color: var(--success-color, #10b981);
    }

    .kpi-change.negative {
      color: var(--danger-color, #ef4444);
    }

    .charts-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .chart-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .chart-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .chart-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .chart-header h3 {
      margin: 0;
      color: var(--header-text-color, #1e40af);
      font-size: 1.1rem;
      font-weight: 700;
    }

    .chart-controls {
      display: flex;
      gap: 0.5rem;
    }

    .chart-btn, .chart-select {
      background: none;
      border: 1px solid #d1d5db;
      padding: 0.5rem;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      color: #6b7280;
    }

    .chart-btn:hover, .chart-select:hover {
      border-color: var(--primary-color, #2563eb);
      color: var(--primary-color, #2563eb);
    }

    .chart-placeholder {
      background: #f9fafb;
      border-radius: 8px;
      padding: 2rem;
      text-align: center;
      color: #6b7280;
      border: 2px dashed #e5e7eb;
    }

    .analysis-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .analysis-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
      transition: all 0.3s ease;
    }

    .analysis-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);
    }

    .analysis-card h3 {
      margin: 0 0 1rem 0;
      color: #1e40af;
      font-size: 1.1rem;
      font-weight: 700;
    }

    .services-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .service-rank {
      display: flex;
      align-items: center;
      gap: 1rem;
      padding: 1rem;
      background: #f9fafb;
      border-radius: 12px;
      border: 1px solid #e5e7eb;
    }

    .rank-number {
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: var(--primary-color, #3b82f6);
      color: white;
      display: flex;
      align-items: center;
      justify-content: center;
      font-weight: 700;
      font-size: 0.9rem;
    }

    .service-details {
      flex: 1;
    }

    .service-details h4 {
      margin: 0 0 0.5rem 0;
      color: var(--header-text-color, #1e40af);
      font-size: 1rem;
      font-weight: 600;
    }

    .service-metrics {
      display: flex;
      gap: 1rem;
      font-size: 0.85rem;
      color: var(--text-color, #6b7280);
    }

    .service-bar {
      width: 100px;
      height: 8px;
      background: #e5e7eb;
      border-radius: 4px;
      overflow: hidden;
    }

    .bar-fill {
      height: 100%;
      background: var(--success-color, #10b981);
      border-radius: 4px;
      transition: width 0.3s ease;
    }

    .weekly-performance {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .day-performance {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .day-name {
      width: 60px;
      font-weight: 600;
      color: var(--text-color, #374151);
      font-size: 0.9rem;
    }

    .day-bar {
      flex: 1;
      height: 12px;
      background: #e5e7eb;
      border-radius: 6px;
      overflow: hidden;
    }

    .day-value {
      width: 40px;
      text-align: right;
      font-weight: 600;
      color: var(--header-text-color, #1e40af);
      font-size: 0.9rem;
    }

    .insights-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .insight-item {
      display: flex;
      align-items: flex-start;
      gap: 1rem;
      padding: 1rem;
      border-radius: 12px;
      border-left: 4px solid #e5e7eb;
    }

    .insight-item.positive {
      background: var(--success-bg, #ecfdf5);
      border-left-color: var(--success-color, #10b981);
    }

    .insight-item.warning {
      background: var(--warning-bg, #fffbeb);
      border-left-color: var(--warning-color, #f59e0b);
    }

    .insight-item.danger {
      background: var(--danger-bg, #fef2f2);
      border-left-color: var(--danger-color, #ef4444);
    }

    .insight-item.info {
      background: var(--info-bg, #eff6ff);
      border-left-color: var(--info-color, #3b82f6);
    }

    .insight-icon {
      font-size: 1.25rem;
      color: var(--primary-color, #2563eb);
      margin-top: 0.25rem;
    }

    .insight-item.positive .insight-icon {
      color: var(--success-color, #10b981);
    }

    .insight-item.warning .insight-icon {
      color: var(--warning-color, #f59e0b);
    }

    .insight-item.danger .insight-icon {
      color: var(--danger-color, #ef4444);
    }

    .insight-item.info .insight-icon {
      color: var(--info-color, #3b82f6);
    }

    .insight-content h4 {
      margin: 0 0 0.5rem 0;
      color: #1e40af;
      font-size: 1rem;
      font-weight: 600;
    }

    .insight-content p {
      margin: 0 0 0.5rem 0;
      color: #4b5563;
      font-size: 0.9rem;
    }

    .insight-impact {
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.05em;
      color: #6b7280;
    }

    .report-card {
      background: linear-gradient(135deg, #ffffff 0%, #f8fafc 100%);
      border-radius: 16px;
      padding: 1.5rem;
      border: 1px solid #e5e7eb;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e5e7eb;
    }

    .report-title h3 {
      margin: 0;
      color: var(--header-text-color, #1e40af);
      font-size: 1.25rem;
      font-weight: 700;
    }

    .report-period {
      color: #6b7280;
      font-size: 0.9rem;
      font-weight: 500;
    }

    .report-actions {
      display: flex;
      gap: 0.5rem;
    }

    .btn-sm {
      background: none;
      border: 1px solid #d1d5db;
      padding: 0.5rem;
      border-radius: 8px;
      cursor: pointer;
      color: #6b7280;
      transition: all 0.3s ease;
    }

    .btn-sm:hover {
      border-color: #2563eb;
      color: #2563eb;
    }

    .detailed-metrics {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .metric-group h4 {
      margin: 0 0 1rem 0;
      color: #1e40af;
      font-size: 1.1rem;
      font-weight: 700;
    }

    .metric-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 1rem;
    }

    .metric-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 0.75rem;
      background: #f9fafb;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .metric-label {
      font-weight: 600;
      color: var(--text-color, #374151);
    }

    .metric-value {
      font-weight: 700;
      color: var(--header-text-color, #1e40af);
    }

    .services-table h4, .appointments-list h4 {
      margin: 0 0 1rem 0;
      color: #1e40af;
      font-size: 1.1rem;
      font-weight: 700;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .table-responsive {
      overflow-x: auto;
      background: white;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }

    .data-table {
      width: 100%;
      border-collapse: collapse;
    }

    .data-table th {
      background: #f9fafb;
      padding: 1rem;
      text-align: left;
      font-weight: 700;
      color: #374151;
      border-bottom: 2px solid #e5e7eb;
    }

    .data-table td {
      padding: 1rem;
      border-bottom: 1px solid #e5e7eb;
      color: #4b5563;
    }

    .data-table tr:hover {
      background: #f9fafb;
    }

    .appointments-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1rem;
    }

    .appointment-item {
      background: #f9fafb;
      border-radius: 12px;
      padding: 1rem;
      border: 1px solid #e5e7eb;
      border-left: 4px solid #e5e7eb;
    }

    .appointment-item.completed {
      border-left-color: var(--success-color, #10b981);
    }

    .appointment-item.pending {
      border-left-color: var(--warning-color, #f59e0b);
    }

    .appointment-item.confirmed {
      border-left-color: var(--primary-color, #3b82f6);
    }

    .appointment-item.cancelled {
      border-left-color: var(--danger-color, #ef4444);
    }

    .appointment-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 0.75rem;
    }

    .appointment-header h5 {
      margin: 0;
      color: #1e40af;
      font-size: 1rem;
      font-weight: 600;
    }

    .appointment-status {
      padding: 0.25rem 0.75rem;
      border-radius: 20px;
      font-size: 0.8rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .appointment-item.completed .appointment-status {
      background: var(--success-bg, #d1fae5);
      color: var(--success-text, #065f46);
    }

    .appointment-item.pending .appointment-status {
      background: var(--warning-bg, #fef3c7);
      color: var(--warning-text, #92400e);
    }

    .appointment-item.confirmed .appointment-status {
      background: var(--info-bg, #dbeafe);
      color: var(--header-text-color, #1e40af);
    }

    .appointment-item.cancelled .appointment-status {
      background: var(--danger-bg, #fee2e2);
      color: var(--danger-text, #991b1b);
    }

    .appointment-details {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
      font-size: 0.9rem;
      color: #6b7280;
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
      font-size: 1.25rem;
      font-weight: 700;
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

    .modal-content {
      margin-bottom: 2rem;
    }

    .schedule-form {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .form-control {
      padding: 0.75rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }

    .form-control:focus {
      border-color: #2563eb;
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.2);
      background-color: white;
    }

    .modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      padding-top: 1rem;
      border-top: 2px solid #e5e7eb;
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      .reports {
        padding: 1rem;
        max-width: 100%;
      }

      fieldset {
        padding: 1rem;
      }

      .filters-grid {
        grid-template-columns: 1fr;
      }

      .kpi-grid {
        grid-template-columns: 1fr;
      }

      .charts-grid {
        grid-template-columns: 1fr;
      }

      .analysis-grid {
        grid-template-columns: 1fr;
      }

      .action-buttons {
        flex-direction: column;
      }

      .btn-primary, .btn-secondary, .btn-outline {
        width: 100%;
        justify-content: center;
      }

      .report-header {
        flex-direction: column;
        gap: 1rem;
        align-items: flex-start;
      }

      .detailed-metrics {
        grid-template-columns: 1fr;
      }

      .metric-grid {
        grid-template-columns: 1fr;
      }

      .appointments-grid {
        grid-template-columns: 1fr;
      }

      .modal {
        width: 95%;
        padding: 1.5rem;
      }

      .modal-actions {
        flex-direction: column;
      }
    }
  `]
})
export class ReportsComponent implements OnInit, AfterViewInit, OnDestroy {
  // Filtros e controles
  reportType: string = 'monthly';
  statusFilter: string = 'all';
  comparisonPeriod: string = 'none';
  customStartDate: string = '';
  customEndDate: string = '';

  // Dados do relatório
  appointmentStats: any = {
    total: 0,
    completed: 0,
    pending: 0,
    confirmed: 0,
    cancelled: 0
  };

  revenueStats: any = {
    totalRevenue: 0,
    averageRevenue: 0
  };

  workHoursStats: any = {
    totalWeeklyHours: 0
  };

  completionRate: number = 0;
  comparisonData: any = {};
  popularHairstyles: any[] = [];
  weeklyData: any[] = [];
  insights: any[] = [];
  currentReport: any = null;

  // Modal de agendamento
  showScheduleModal: boolean = false;
  scheduleFrequency: string = 'weekly';
  scheduleEmail: string = '';
  scheduleFormat: string = 'pdf';

  // Modal do gráfico de status de agendamentos
  showAppointmentsModal: boolean = false;

  // Gráficos
  trendPeriod: string = '30';
  appointmentsChart: any;
  revenueChart: any;
  trendChart: any;
  chartType: string = 'pie'; // pie, bar, doughnut

  // Configurações
  defaultExportFormat: string = 'pdf';
  autoRefreshEnabled: string = 'false';
  refreshInterval: number = 15;
  displayTheme: string = 'light';
  chartAnimationEnabled: string = 'true';
  defaultChartType: string = 'pie';
  showChartLegend: string = 'true';
  chartColorPalette: string = 'default';
  scheduledReportNotifications: boolean = false;
  performanceAlerts: boolean = false;
  trendReports: boolean = false;

  constructor(private dataService: DataService) {}

  ngOnInit(): void {
    this.loadReport();
    this.loadComparison();
  }

  ngAfterViewInit(): void {
    this.initializeCharts();
  }

  loadReport(): void {
    // Carregar dados do relatório baseado no tipo selecionado
    this.dataService.getReports(this.reportType, {
      startDate: this.customStartDate,
      endDate: this.customEndDate,
      status: this.statusFilter
    }).subscribe((data: any) => {
      this.appointmentStats = data.appointmentStats;
      this.revenueStats = data.revenueStats;
      this.workHoursStats = data.workHoursStats;
      this.completionRate = data.completionRate;
      this.popularHairstyles = data.popularHairstyles;
      this.weeklyData = data.weeklyData;
      this.insights = data.insights;
      this.updateCharts();
    });
  }

  loadComparison(): void {
    if (this.comparisonPeriod !== 'none') {
      this.dataService.getComparisonData(this.comparisonPeriod).subscribe((data: any) => {
        this.comparisonData = data;
      });
    }
  }

  generateReport(): void {
    this.dataService.generateReport(this.reportType, {
      startDate: this.customStartDate,
      endDate: this.customEndDate,
      status: this.statusFilter
    }).subscribe((report: any) => {
      this.currentReport = report;
    });
  }

  downloadPDF(): void {
    const doc = new jsPDF();
    doc.text('Relatório de Performance', 20, 20);
    // Adicionar conteúdo do relatório
    doc.save('relatorio.pdf');
  }

  exportExcel(): void {
    // Implementar exportação para Excel
    console.log('Exportando para Excel...');
  }

  exportCSV(): void {
    // Implementar exportação para CSV
    console.log('Exportando para CSV...');
  }

  scheduleReport(): void {
    this.showScheduleModal = true;
  }

  closeScheduleModal(): void {
    this.showScheduleModal = false;
  }

  confirmSchedule(): void {
    this.dataService.scheduleReport({
      frequency: this.scheduleFrequency,
      email: this.scheduleEmail,
      format: this.scheduleFormat
    }).subscribe(() => {
      this.closeScheduleModal();
      // Mostrar mensagem de sucesso
    });
  }

  printReport(): void {
    window.print();
  }

  shareReport(): void {
    // Implementar compartilhamento
    console.log('Compartilhando relatório...');
  }

  openAppointmentsModal(): void {
    this.showAppointmentsModal = true;
  }

  toggleChartType(chartType: string): void {
    // Alternar tipo de gráfico
    if (chartType === 'appointments') {
      this.chartType = this.chartType === 'pie' ? 'doughnut' : 'pie';
      this.updateAppointmentsChart();
    } else if (chartType === 'revenue') {
      this.chartType = this.chartType === 'bar' ? 'line' : 'bar';
      this.updateRevenueChart();
    }
  }

  updateTrendChart(): void {
    // Atualizar gráfico de tendências
    this.updateTrendChartData();
  }

  private initializeCharts(): void {
    // Aguardar um pouco para garantir que os elementos DOM estejam prontos
    setTimeout(() => {
      this.updateCharts();
    }, 100);
  }

  private updateCharts(): void {
    // Atualizar todos os gráficos com dados atuais
    this.updateAppointmentsChart();
    this.updateRevenueChart();
    this.updateTrendChartData();
  }

  private updateAppointmentsChart(): void {
    const canvas = document.getElementById('appointmentsChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Destruir gráfico anterior se existir
    if (this.appointmentsChart) {
      this.appointmentsChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dados do gráfico de status de agendamentos
    const data = {
      labels: ['Concluídos', 'Pendentes', 'Confirmados', 'Cancelados'],
      datasets: [{
        data: [
          this.appointmentStats.completed || 0,
          this.appointmentStats.pending || 0,
          this.appointmentStats.confirmed || 0,
          this.appointmentStats.cancelled || 0
        ],
        backgroundColor: (function(){
          const cs = getComputedStyle(document.documentElement);
          const success = cs.getPropertyValue('--success-color').trim() || '#10b981';
          const warning = cs.getPropertyValue('--warning-color').trim() || '#f59e0b';
          const primary = cs.getPropertyValue('--primary-color').trim() || '#3b82f6';
          const danger = cs.getPropertyValue('--danger-color').trim() || '#ef4444';
          return [success, warning, primary, danger];
        })(),
        borderColor: (function(){
          const cs = getComputedStyle(document.documentElement);
          const success = cs.getPropertyValue('--success-color').trim() || '#059669';
          const warning = cs.getPropertyValue('--warning-color').trim() || '#d97706';
          const primary = cs.getPropertyValue('--primary-color').trim() || '#1d4ed8';
          const danger = cs.getPropertyValue('--danger-color').trim() || '#dc2626';
          return [success, warning, primary, danger];
        })(),
        borderWidth: 2
      }]
    };

    // Usar tipo específico baseado no chartType
    if (this.chartType === 'pie') {
      const config = {
        type: 'pie' as const,
        data: data,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom' as const,
              labels: {
                padding: 20,
                usePointStyle: true
              }
            },
            tooltip: {
              callbacks: {
                label: function(context: any) {
                  const label = context.label || '';
                  const value = context.parsed || 0;
                  const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                  return `${label}: ${value} (${percentage}%)`;
                }
              }
            }
          }
        }
      };
      this.appointmentsChart = new Chart(ctx, config);
    } else {
      const config = {
        type: 'doughnut' as const,
        data: data,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              position: 'bottom' as const,
              labels: {
                padding: 20,
                usePointStyle: true
              }
            },
            tooltip: {
              callbacks: {
                label: function(context: any) {
                  const label = context.label || '';
                  const value = context.parsed || 0;
                  const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
                  const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
                  return `${label}: ${value} (${percentage}%)`;
                }
              }
            }
          },
          cutout: '60%'
        }
      };
      this.appointmentsChart = new Chart(ctx, config);
    }
  }

  private updateRevenueChart(): void {
    const canvas = document.getElementById('revenueChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Destruir gráfico anterior se existir
    if (this.revenueChart) {
      this.revenueChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Dados do gráfico de receita por serviço
    const services = this.popularHairstyles.length > 0 ? this.popularHairstyles.slice(0, 5) : [
      { name: 'Corte Masculino', price: 1500 },
      { name: 'Corte Feminino', price: 2500 },
      { name: 'Coloração', price: 3500 },
      { name: 'Penteado', price: 2000 },
      { name: 'Tratamento', price: 1800 }
    ];

    const data = {
      labels: services.map(s => s.name),
      datasets: [{
        label: 'Receita (CVE)',
        data: services.map(s => s.price),
        backgroundColor: (function(){
          const cs = getComputedStyle(document.documentElement);
          const primary = cs.getPropertyValue('--primary-color').trim() || '#3b82f6';
          const success = cs.getPropertyValue('--success-color').trim() || '#10b981';
          const revenue = cs.getPropertyValue('--revenue-color').trim() || '#8b5cf6';
          const warning = cs.getPropertyValue('--warning-color').trim() || '#f59e0b';
          const danger = cs.getPropertyValue('--danger-color').trim() || '#ef4444';
          return [primary, success, revenue, warning, danger];
        })(),
        borderColor: (function(){
          const cs = getComputedStyle(document.documentElement);
          const primary = cs.getPropertyValue('--primary-color').trim() || '#1d4ed8';
          const success = cs.getPropertyValue('--success-color').trim() || '#059669';
          const revenue = cs.getPropertyValue('--revenue-color').trim() || '#7c3aed';
          const warning = cs.getPropertyValue('--warning-color').trim() || '#d97706';
          const danger = cs.getPropertyValue('--danger-color').trim() || '#dc2626';
          return [primary, success, revenue, warning, danger];
        })(),
        borderWidth: 2,
        borderRadius: 8,
        borderSkipped: false
      }]
    };

    // Configuração base
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: false
        },
        tooltip: {
          callbacks: {
            label: function(context: any) {
              return `Receita: CVE ${context.parsed.y.toLocaleString()}`;
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          ticks: {
            callback: function(value: any) {
              return 'CVE ' + value.toLocaleString();
            }
          }
        }
      }
    };

    // Criar gráfico baseado no tipo usando função helper
    this.revenueChart = this.createChart(ctx, data, baseOptions);
  }

  private createChart(ctx: CanvasRenderingContext2D, data: any, baseOptions: any): any {
    // Para o gráfico de receita, sempre usar 'bar' por padrão
    return new Chart(ctx, {
      type: 'bar' as const,
      data: data,
      options: baseOptions
    });
  }

  private updateTrendChartData(): void {
    const canvas = document.getElementById('trendChart') as HTMLCanvasElement;
    if (!canvas) return;

    // Destruir gráfico anterior se existir
    if (this.trendChart) {
      this.trendChart.destroy();
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Calcular dados reais de tendência baseados nos agendamentos
    const days = parseInt(this.trendPeriod);
    const labels: string[] = [];
    const data: number[] = [];

    // Obter todos os agendamentos do DataService
    this.dataService.appointments$.subscribe(appointments => {
      for (let i = days - 1; i >= 0; i--) {
        const date = new Date('2024-09-03');
        date.setDate(date.getDate() - i);
        labels.push(date.toLocaleDateString('pt-BR', { month: 'short', day: 'numeric' }));

        // Filtrar agendamentos concluídos para esta data
        const dayAppointments = appointments.filter(app => {
          const appDate = new Date(app.date);
          return appDate.toDateString() === date.toDateString() && app.status === 'completed';
        });

        // Calcular receita do dia
        const dayRevenue = dayAppointments.reduce((sum, app) => sum + (app.price || 0), 0);
        data.push(dayRevenue);
      }

      const chartData = {
        labels: labels,
        datasets: [{
          label: 'Receita Diária',
          data: data,
          borderColor: (function(){ const cs = getComputedStyle(document.documentElement); return cs.getPropertyValue('--primary-color').trim() || '#3b82f6'; })(),
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 3,
          fill: true,
          tension: 0.4,
          pointBackgroundColor: (function(){ const cs = getComputedStyle(document.documentElement); return cs.getPropertyValue('--primary-color').trim() || '#3b82f6'; })(),
          pointBorderColor: '#ffffff',
          pointBorderWidth: 2,
          pointRadius: 6,
          pointHoverRadius: 8
        }]
      };

      const config = {
        type: 'line' as const,
        data: chartData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: {
            legend: {
              display: false
            },
            tooltip: {
              callbacks: {
                label: function(context: any) {
                  return `Receita: CVE ${context.parsed.y.toLocaleString()}`;
                }
              }
            }
          },
          scales: {
            y: {
              beginAtZero: true,
              ticks: {
                callback: function(value: any) {
                  return 'CVE ' + value.toLocaleString();
                }
              }
            },
            x: {
              grid: {
                display: false
              }
            }
          },
          interaction: {
            intersect: false,
            mode: 'index' as const
          }
        }
      };

      this.trendChart = new Chart(ctx, config);
    });
  }

  getReportTitle(): string {
    const titles: any = {
      daily: 'Relatório Diário',
      weekly: 'Relatório Semanal',
      monthly: 'Relatório Mensal',
      quarterly: 'Relatório Trimestral',
      yearly: 'Relatório Anual',
      custom: 'Relatório Personalizado'
    };
    return titles[this.reportType] || 'Relatório';
  }

  getReportDateRange(): string {
    if (this.reportType === 'custom' && this.customStartDate && this.customEndDate) {
      return `${this.formatDate(this.customStartDate)} - ${this.formatDate(this.customEndDate)}`;
    }
    return 'Período Atual';
  }

  formatDate(date: string): string {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('pt-BR');
  }

  getWaitingQueueCount(): number {
    return this.appointmentStats.pending || 0;
  }

  getUnreadNotifications(): number {
    // Implementar contagem de notificações não lidas
    return 0;
  }

  saveSettings(): void {
    // Salvar configurações no localStorage ou serviço
    const settings = {
      defaultExportFormat: this.defaultExportFormat,
      autoRefreshEnabled: this.autoRefreshEnabled,
      refreshInterval: this.refreshInterval,
      displayTheme: this.displayTheme,
      chartAnimationEnabled: this.chartAnimationEnabled,
      defaultChartType: this.defaultChartType,
      showChartLegend: this.showChartLegend,
      chartColorPalette: this.chartColorPalette,
      scheduledReportNotifications: this.scheduledReportNotifications,
      performanceAlerts: this.performanceAlerts,
      trendReports: this.trendReports
    };

    localStorage.setItem('reportsSettings', JSON.stringify(settings));
    console.log('Configurações salvas:', settings);
    // Mostrar mensagem de sucesso
  }

  resetSettings(): void {
    // Restaurar configurações padrão
    this.defaultExportFormat = 'pdf';
    this.autoRefreshEnabled = 'false';
    this.refreshInterval = 15;
    this.displayTheme = 'light';
    this.chartAnimationEnabled = 'true';
    this.defaultChartType = 'pie';
    this.showChartLegend = 'true';
    this.chartColorPalette = 'default';
    this.scheduledReportNotifications = false;
    this.performanceAlerts = false;
    this.trendReports = false;

    console.log('Configurações restauradas para padrão');
    // Mostrar mensagem de confirmação
  }

  exportSettings(): void {
    // Exportar configurações como arquivo JSON
    const settings = {
      defaultExportFormat: this.defaultExportFormat,
      autoRefreshEnabled: this.autoRefreshEnabled,
      refreshInterval: this.refreshInterval,
      displayTheme: this.displayTheme,
      chartAnimationEnabled: this.chartAnimationEnabled,
      defaultChartType: this.defaultChartType,
      showChartLegend: this.showChartLegend,
      chartColorPalette: this.chartColorPalette,
      scheduledReportNotifications: this.scheduledReportNotifications,
      performanceAlerts: this.performanceAlerts,
      trendReports: this.trendReports
    };

    const dataStr = JSON.stringify(settings, null, 2);
    const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);

    const exportFileDefaultName = 'reports-settings.json';

    const linkElement = document.createElement('a');
    linkElement.setAttribute('href', dataUri);
    linkElement.setAttribute('download', exportFileDefaultName);
    linkElement.click();

    console.log('Configurações exportadas');
  }

  ngOnDestroy(): void {
    // Limpar gráficos quando o componente for destruído
    if (this.appointmentsChart) {
      this.appointmentsChart.destroy();
    }
    if (this.revenueChart) {
      this.revenueChart.destroy();
    }
    if (this.trendChart) {
      this.trendChart.destroy();
    }
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-calendar',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="calendar-container">
      <div class="calendar-header">
        <button class="nav-btn" (click)="previousMonth()">&larr;</button>
        <h3>{{ currentMonthName }} {{ currentYear }}</h3>
        <button class="nav-btn" (click)="nextMonth()">&rarr;</button>
      </div>

      <div class="calendar-grid">
        <!-- Dias da semana -->
        <div class="weekday" *ngFor="let day of weekdays">{{ day }}</div>

        <!-- Dias do mês -->
        <div
          class="calendar-day"
          *ngFor="let day of calendarDays"
          [ngClass]="{
            'other-month': day.month !== currentMonth,
            'today': day.isToday,
            'has-appointments': getAppointmentsForDay(day).length > 0
          }"
          (click)="selectDay(day)"
        >
          <span class="day-number">{{ day.day }}</span>
          <div class="day-appointments" *ngIf="getAppointmentsForDay(day).length > 0">
            <div
              class="appointment-dot"
              *ngFor="let appointment of getAppointmentsForDay(day).slice(0, 3)"
              [ngClass]="appointment.status"
            ></div>
            <span class="more-appointments" *ngIf="getAppointmentsForDay(day).length > 3">
              +{{ getAppointmentsForDay(day).length - 3 }}
            </span>
          </div>
        </div>
      </div>

      <!-- Detalhes do dia selecionado -->
      <div class="day-details" *ngIf="selectedDay">
        <h4>Agendamentos - {{ selectedDay.day }} de {{ currentMonthName }}</h4>
        <div class="appointments-list">
          <div
            class="appointment-detail"
            *ngFor="let appointment of getAppointmentsForDay(selectedDay)"
            [ngClass]="appointment.status"
          >
            <div class="appointment-time">{{ appointment.time }}</div>
            <div class="appointment-info">
              <strong>{{ appointment.clientName }}</strong>
              <p>{{ appointment.service }}</p>
              <span class="price">CVE {{ appointment.price }}</span>
            </div>
            <div class="appointment-status">
              <span class="status-badge" [ngClass]="appointment.status">
                {{ appointment.status === 'confirmed' ? 'Confirmado' :
                   appointment.status === 'completed' ? 'Concluído' :
                   appointment.status === 'pending' ? 'Pendente' : 'Cancelado' }}
              </span>
            </div>
          </div>
          <div class="no-appointments" *ngIf="getAppointmentsForDay(selectedDay).length === 0">
            <i class="fas fa-calendar-times"></i>
            <p>Nenhum agendamento neste dia</p>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .calendar-container {
      background-color: white;
      border-radius: 10px;
      padding: 20px;
      box-shadow: 0 2px 8px rgb(0 0 0 / 0.1);
    }

    .calendar-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 20px;
    }

    .calendar-header h3 {
      font-weight: 700;
      color: #2563eb;
      margin: 0;
    }

    .nav-btn {
      background: #f1f5f9;
      border: none;
      border-radius: 50%;
      width: 35px;
      height: 35px;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: background-color 0.3s ease;
      color: #475569;
    }

    .nav-btn:hover {
      background: #e2e8f0;
    }

    .calendar-grid {
      display: grid;
      grid-template-columns: repeat(7, 1fr);
      gap: 5px;
      margin-bottom: 20px;
    }

    .weekday {
      text-align: center;
      font-weight: 600;
      color: #64748b;
      padding: 10px;
      font-size: 0.9rem;
    }

    .calendar-day {
      aspect-ratio: 1;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
      padding: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      background-color: white;
    }

    .calendar-day:hover {
      background-color: #f8fafc;
      border-color: #cbd5e1;
    }

    .calendar-day.other-month {
      background-color: #f9fafb;
      color: #94a3b8;
    }

    .calendar-day.today {
      background-color: #eff6ff;
      border-color: #3b82f6;
    }

    .calendar-day.has-appointments {
      background-color: #f0fdf4;
      border-color: #10b981;
    }

    .day-number {
      font-weight: 600;
      color: #1e293b;
    }

    .calendar-day.other-month .day-number {
      color: #94a3b8;
    }

    .day-appointments {
      display: flex;
      flex-wrap: wrap;
      gap: 2px;
      margin-top: 4px;
    }

    .appointment-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    .appointment-dot.confirmed {
      background-color: #10b981;
    }

    .appointment-dot.pending {
      background-color: #f59e0b;
    }

    .appointment-dot.completed {
      background-color: #3b82f6;
    }

    .appointment-dot.cancelled {
      background-color: #ef4444;
    }

    .more-appointments {
      font-size: 0.7rem;
      color: #64748b;
      margin-left: 2px;
    }

    .day-details {
      border-top: 1px solid #e5e7eb;
      padding-top: 20px;
    }

    .day-details h4 {
      font-weight: 700;
      color: #2563eb;
      margin-bottom: 15px;
    }

    .appointments-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .appointment-detail {
      display: flex;
      align-items: center;
      padding: 12px;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
      background-color: #f9fafb;
    }

    .appointment-detail.confirmed {
      border-color: #10b981;
      background-color: #f0fdf4;
    }

    .appointment-detail.pending {
      border-color: #f59e0b;
      background-color: #fffbeb;
    }

    .appointment-detail.completed {
      border-color: #3b82f6;
      background-color: #eff6ff;
    }

    .appointment-detail.cancelled {
      border-color: #ef4444;
      background-color: #fef2f2;
    }

    .appointment-time {
      font-weight: 700;
      color: #1e293b;
      min-width: 60px;
      text-align: center;
    }

    .appointment-info {
      flex: 1;
      margin-left: 15px;
    }

    .appointment-info strong {
      display: block;
      color: #1e293b;
      margin-bottom: 4px;
    }

    .appointment-info p {
      margin: 0 0 4px 0;
      color: #64748b;
      font-size: 0.9rem;
    }

    .price {
      font-weight: 600;
      color: #10b981;
      font-size: 0.9rem;
    }

    .appointment-status {
      margin-left: 15px;
    }

    .status-badge {
      padding: 4px 8px;
      border-radius: 12px;
      font-size: 0.75rem;
      font-weight: 600;
      text-transform: uppercase;
    }

    .status-badge.confirmed {
      background-color: #dcfce7;
      color: #166534;
    }

    .status-badge.pending {
      background-color: #fef3c7;
      color: #92400e;
    }

    .status-badge.completed {
      background-color: #dbeafe;
      color: #1e40af;
    }

    .status-badge.cancelled {
      background-color: #fee2e2;
      color: #991b1b;
    }

    .no-appointments {
      text-align: center;
      padding: 30px 20px;
      color: #64748b;
    }

    .no-appointments i {
      font-size: 2rem;
      margin-bottom: 10px;
      opacity: 0.5;
    }

    .no-appointments p {
      margin: 0;
      font-size: 0.9rem;
    }

    @media (max-width: 768px) {
      .calendar-grid {
        gap: 2px;
      }

      .calendar-day {
        padding: 4px;
      }

      .appointment-detail {
        flex-direction: column;
        align-items: flex-start;
        gap: 8px;
      }

      .appointment-time {
        min-width: auto;
        align-self: flex-start;
      }

      .appointment-info {
        margin-left: 0;
      }

      .appointment-status {
        margin-left: 0;
        align-self: flex-end;
      }
    }
  `]
})
export class CalendarComponent implements OnInit {
  currentDate = new Date();
  currentMonth = this.currentDate.getMonth();
  currentYear = this.currentDate.getFullYear();
  selectedDay: any = null;

  weekdays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  calendarDays: any[] = [];

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.generateCalendar();
  }

  generateCalendar() {
    const firstDay = new Date(this.currentYear, this.currentMonth, 1);
    const lastDay = new Date(this.currentYear, this.currentMonth + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());

    const endDate = new Date(lastDay);
    endDate.setDate(endDate.getDate() + (6 - lastDay.getDay()));

    this.calendarDays = [];

    for (let date = new Date(startDate); date <= endDate; date.setDate(date.getDate() + 1)) {
      const dayData = {
        day: date.getDate(),
        month: date.getMonth(),
        year: date.getFullYear(),
        date: new Date(date),
        isToday: this.isToday(date),
        fullDate: date.toISOString().split('T')[0]
      };
      this.calendarDays.push(dayData);
    }
  }

  isToday(date: Date): boolean {
    const today = new Date('2024-09-03');
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
  }

  previousMonth() {
    this.currentMonth--;
    if (this.currentMonth < 0) {
      this.currentMonth = 11;
      this.currentYear--;
    }
    this.generateCalendar();
    this.selectedDay = null;
  }

  nextMonth() {
    this.currentMonth++;
    if (this.currentMonth > 11) {
      this.currentMonth = 0;
      this.currentYear++;
    }
    this.generateCalendar();
    this.selectedDay = null;
  }

  selectDay(day: any) {
    this.selectedDay = day;
  }

  getAppointmentsForDay(day: any) {
    const appointments = this.dataService.getAppointments();
    return appointments.filter(appointment => appointment.date === day.fullDate);
  }

  get currentMonthName(): string {
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return months[this.currentMonth];
  }
}
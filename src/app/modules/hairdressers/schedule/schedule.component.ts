import { Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-hairdressers-schedule',
  standalone: true,
  imports: [FormsModule, CommonModule],
  template: `
    <div class="schedule-container">
      <h2>Agenda de Agendamentos</h2>
      <div *ngIf="appointments.length === 0" class="empty-state">
        <p>Nenhum agendamento encontrado.</p>
      </div>
      <div *ngFor="let appointment of appointments; let i = index" class="appointment-item">
        <div class="appointment-info">
          <h4>{{ appointment.clientName }}</h4>
          <p>Serviço: {{ appointment.service }}</p>
          <p>Horário: {{ appointment.date }} das {{ appointment.time }} às {{ getEndTime(appointment) }}</p>
          <p>Preço: CVE {{ appointment.price }}</p>
          <p>Status: {{ appointment.status }}</p>
        </div>
        <div class="appointment-actions">
          <button (click)="deleteAppointment(i)" class="btn-delete">Excluir</button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .schedule-container {
      padding: 2rem;
      max-width: 800px;
      margin: 0 auto;
    }
    .appointment-item {
      border: 1px solid #ddd;
      border-radius: 6px;
      padding: 1rem;
      margin-bottom: 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .appointment-info h4 {
      margin: 0 0 0.5rem 0;
    }
    .btn-delete {
      background-color: #dc3545;
      color: white;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      cursor: pointer;
    }
  `]
})
export class HairdressersScheduleComponent implements OnInit {
  appointments: any[] = [];
  hairstylesMap: Map<string, any> = new Map();

  constructor(private dataService: DataService) {}

  ngOnInit() {
    this.appointments = this.dataService.getAppointments();
    const hairstyles = this.dataService.getHairstyles();
    hairstyles.forEach(h => this.hairstylesMap.set(h.name, h));
  }

  getEndTime(appointment: any): string {
    const start = appointment.time;
    const duration = this.hairstylesMap.get(appointment.service)?.duration || 0;
    if (!start || !duration) return '';
    const [hours, minutes] = start.split(':').map(Number);
    const startDate = new Date(0,0,0,hours,minutes);
    const endDate = new Date(startDate.getTime() + duration * 60000);
    const endHours = endDate.getHours().toString().padStart(2, '0');
    const endMinutes = endDate.getMinutes().toString().padStart(2, '0');
    return endHours + ':' + endMinutes;
  }

  deleteAppointment(index: number) {
    if (confirm('Tem certeza que deseja excluir este agendamento?')) {
      this.dataService.deleteAppointment(index);
      this.appointments = this.dataService.getAppointments();
    }
  }
}

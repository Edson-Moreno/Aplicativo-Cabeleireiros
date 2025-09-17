import { Component, Input, Output, EventEmitter, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';
import { ApiService } from '../../../core/services/api.service';

interface Hairdresser {
  id: string;
  name: string;
  services: string[];
  availability: string[];
}

interface Service {
  name: string;
  price: number;
  duration: number;
}

@Component({
  selector: 'app-appointment-booking',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="booking-modal-overlay" *ngIf="showBooking" (click)="closeBooking()">
      <div class="booking-modal" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="booking-header">
          <div class="booking-title">
            <i class="fas fa-calendar-plus"></i>
            <h2>Agendar com {{ selectedHairdresser?.name }}</h2>
          </div>
          <button class="close-btn" (click)="closeBooking()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <!-- Content -->
        <div class="booking-content">
          <form (ngSubmit)="confirmBooking()" #bookingForm="ngForm">
            <!-- Service Selection -->
            <div class="form-section">
              <h3>
                <i class="fas fa-cut"></i>
                Escolha o Serviço
              </h3>
              <div class="services-grid">
                <div
                  class="service-card"
                  *ngFor="let service of availableServices"
                  [class.selected]="selectedService?.name === service.name"
                  (click)="selectService(service)"
                >
                  <div class="service-info">
                    <h4>{{ service.name }}</h4>
                    <div class="service-details">
                      <span class="price">CVE {{ service.price }}</span>
                      <span class="duration">{{ service.duration }} min</span>
                    </div>
                  </div>
                  <div class="service-select">
                    <i class="fas fa-check" *ngIf="selectedService?.name === service.name"></i>
                  </div>
                </div>
              </div>
            </div>

            <!-- Date Selection -->
            <div class="form-section">
              <h3>
                <i class="fas fa-calendar"></i>
                Escolha a Data
              </h3>
              <div class="date-picker">
                <input
                  type="date"
                  [(ngModel)]="bookingData.date"
                  [min]="minDate"
                  [max]="maxDate"
                  name="date"
                  required
                  #dateInput="ngModel"
                  (change)="onDateChange()"
                />
                <div class="date-info" *ngIf="bookingData.date">
                  <span class="selected-date">{{ formatSelectedDate() }}</span>
                  <span class="availability-status" [class.available]="isDateAvailable()">
                    {{ isDateAvailable() ? 'Disponível' : 'Indisponível' }}
                  </span>
                </div>
              </div>
            </div>

            <!-- Time Selection -->
            <div class="form-section" *ngIf="bookingData.date && isDateAvailable()">
              <h3>
                <i class="fas fa-clock"></i>
                Escolha o Horário
              </h3>
              <div class="time-slots">
                <div
                  class="time-slot"
                  *ngFor="let time of availableTimes"
                  [class.selected]="bookingData.time === time"
                  [class.booked]="isTimeBooked(time)"
                  (click)="selectTime(time)"
                  [class.disabled]="isTimeBooked(time)"
                >
                  <span>{{ time }}</span>
                  <i class="fas fa-check" *ngIf="bookingData.time === time"></i>
                </div>
              </div>
            </div>

            <!-- Notes -->
            <div class="form-section">
              <h3>
                <i class="fas fa-sticky-note"></i>
                Observações (Opcional)
              </h3>
              <textarea
                [(ngModel)]="bookingData.notes"
                name="notes"
                placeholder="Alguma observação especial ou solicitação específica..."
                rows="3"
                maxlength="200"
              ></textarea>
              <div class="char-count">
                {{ (bookingData.notes.length || 0) }}/200
              </div>
            </div>

            <!-- Summary -->
            <div class="booking-summary" *ngIf="selectedService && bookingData.date && bookingData.time">
              <h3>
                <i class="fas fa-receipt"></i>
                Resumo do Agendamento
              </h3>
              <div class="summary-details">
                <div class="summary-item">
                  <span class="label">Profissional:</span>
                  <span class="value">{{ selectedHairdresser?.name }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Serviço:</span>
                  <span class="value">{{ selectedService.name }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Data:</span>
                  <span class="value">{{ formatSelectedDate() }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Horário:</span>
                  <span class="value">{{ bookingData.time }}</span>
                </div>
                <div class="summary-item">
                  <span class="label">Duração:</span>
                  <span class="value">{{ selectedService.duration }} minutos</span>
                </div>
                <div class="summary-item total">
                  <span class="label">Total:</span>
                  <span class="value price">CVE {{ selectedService.price }}</span>
                </div>
              </div>
            </div>
          </form>
        </div>

        <!-- Footer -->
        <div class="booking-footer">
          <button type="button" class="btn-secondary" (click)="closeBooking()">
            <i class="fas fa-times"></i>
            Cancelar
          </button>
          <button
            type="button"
            class="btn-primary"
            (click)="confirmBooking()"
            [disabled]="!isBookingValid()"
          >
            <i class="fas fa-check"></i>
            Confirmar Agendamento
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./appointment-booking.component.scss']
})
export class AppointmentBookingComponent implements OnInit {
  @Input() showBooking = false;
  @Input() selectedHairdresser: Hairdresser | null = null;
  @Output() closeBookingEvent = new EventEmitter<void>();
  @Output() confirmBookingEvent = new EventEmitter<any>();

  availableServices: Service[] = [];
  selectedService: Service | null = null;
  availableTimes: string[] = [];
  bookedTimes: string[] = [];

  bookingData = {
    date: '',
    time: '',
    notes: ''
  };

  minDate = '';
  maxDate = '';

  constructor(private dataService: DataService, private apiService: ApiService) {}

  ngOnInit() {
    this.setDateLimits();
    this.loadAvailableServices();
  }

  ngOnChanges() {
    if (this.selectedHairdresser) {
      this.loadAvailableServices();
      this.bookingData = { date: '', time: '', notes: '' };
      this.selectedService = null;
      this.availableTimes = [];
    }
  }

  private setDateLimits() {
    const today = new Date();
    const maxDate = new Date();
    maxDate.setDate(today.getDate() + 30); // Máximo 30 dias à frente

    this.minDate = today.toISOString().split('T')[0];
    this.maxDate = maxDate.toISOString().split('T')[0];
  }

  private loadAvailableServices() {
    if (!this.selectedHairdresser) return;

    // Simular serviços disponíveis baseados no cabeleireiro
    const allServices = this.dataService.getHairstyles();
    this.availableServices = allServices.filter(service =>
      this.selectedHairdresser!.services.includes(service.name)
    );
  }

  selectService(service: Service) {
    this.selectedService = service;
    this.bookingData.time = ''; // Reset time when service changes
    this.generateAvailableTimes(); // Generate times when service changes
  }

  selectTime(time: string) {
    if (!this.isTimeBooked(time)) {
      this.bookingData.time = time;
    }
  }

  onDateChange() {
    // Reset selected time when date changes
    this.bookingData.time = '';

    // Generate available times when date changes and date is available
    if (this.bookingData.date && this.isDateAvailable()) {
      this.generateAvailableTimes();
    } else {
      this.availableTimes = [];
    }
  }

  isDateAvailable(): boolean {
    if (!this.bookingData.date || !this.selectedHairdresser) return false;

    const selectedDate = new Date(this.bookingData.date);
    const dayOfWeek = selectedDate.toLocaleDateString('pt-BR', { weekday: 'long' });

    // Use the same logic as the profile component
    return this.selectedHairdresser.availability?.includes(dayOfWeek) || false;
  }

  // Helper method to check availability for a specific day (same as profile component)
  isDayAvailable(dayName: string): boolean {
    return this.selectedHairdresser?.availability?.includes(dayName) || false;
  }

  isTimeBooked(time: string): boolean {
    // Simular horários já agendados
    return this.bookedTimes.includes(time);
  }

  private generateAvailableTimes() {
    if (!this.selectedService || !this.bookingData.date) {
      this.availableTimes = [];
      return;
    }

    const times: string[] = [];
    const startHour = 9; // 9:00
    const endHour = 18; // 18:00
    const interval = 30; // 30 minutos

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += interval) {
        const timeString = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        times.push(timeString);
      }
    }

    this.availableTimes = times;
    this.bookedTimes = this.getBookedTimesForDate();
  }

  private getBookedTimesForDate(): string[] {
    // Simular horários já agendados para a data selecionada
    const bookedTimes = [
      '10:00', '11:30', '14:00', '15:30', '16:30'
    ];

    // Adicionar duração do serviço aos horários ocupados
    const extendedBookedTimes: string[] = [];
    bookedTimes.forEach(time => {
      extendedBookedTimes.push(time);
      if (this.selectedService) {
        // Adicionar próximos slots baseados na duração
        const slots = Math.ceil(this.selectedService.duration / 30);
        for (let i = 1; i < slots; i++) {
          const [hours, minutes] = time.split(':').map(Number);
          const newMinutes = minutes + (i * 30);
          const newHours = hours + Math.floor(newMinutes / 60);
          const newTime = `${newHours.toString().padStart(2, '0')}:${(newMinutes % 60).toString().padStart(2, '0')}`;
          extendedBookedTimes.push(newTime);
        }
      }
    });

    return [...new Set(extendedBookedTimes)]; // Remover duplicatas
  }

  formatSelectedDate(): string {
    if (!this.bookingData.date) return '';

    const date = new Date(this.bookingData.date);
    return date.toLocaleDateString('pt-BR', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  isBookingValid(): boolean {
    return !!(
      this.selectedService &&
      this.bookingData.date &&
      this.bookingData.time &&
      this.isDateAvailable() &&
      !this.isTimeBooked(this.bookingData.time)
    );
  }

  confirmBooking() {
    if (!this.isBookingValid()) return;

    // Create appointment via API
    const appointmentData = {
      hairdresserId: parseInt(this.selectedHairdresser?.id || '0'),
      scheduledAt: `${this.bookingData.date}T${this.bookingData.time}:00`,
      durationMinutes: this.selectedService?.duration || 60,
      serviceType: this.selectedService?.name || '',
      price: this.selectedService?.price || 0,
      notes: this.bookingData.notes
    };

    this.apiService.createAppointment(appointmentData).subscribe({
      next: (response) => {
        if (response.success) {
          alert('Agendamento criado com sucesso!');
          this.confirmBookingEvent.emit(response.data);
          this.closeBooking();
        } else {
          alert('Erro ao criar agendamento: ' + (response.message || 'Erro desconhecido'));
        }
      },
      error: (error) => {
        console.error('Error creating appointment:', error);
        alert('Erro ao criar agendamento. Tente novamente.');
      }
    });
  }

  closeBooking() {
    this.closeBookingEvent.emit();
  }
}
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Hairdresser {
  id: string;
  name: string;
  specialty: string;
  rating: number;
  totalReviews: number;
  experience: number;
  location: string;
  photoUrl: string;
  isOnline: boolean;
  services: string[];
  availability: string[];
  lastAppointment?: Date;
  totalAppointments: number;
  isFavorite: boolean;
  priceRange: string;
  languages: string[];
  bio?: string;
  certifications?: string[];
  portfolio?: string[];
}

@Component({
  selector: 'app-hairdresser-profile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="profile-modal-overlay" *ngIf="showProfile" (click)="closeProfile()">
      <div class="profile-modal" (click)="$event.stopPropagation()">
        <!-- Header -->
        <div class="profile-header">
          <div class="profile-avatar-section">
            <img [src]="selectedHairdresser?.photoUrl" [alt]="selectedHairdresser?.name" class="profile-avatar" />
            <div class="online-indicator" [class.online]="selectedHairdresser?.isOnline"></div>
          </div>

          <div class="profile-info">
            <h2>{{ selectedHairdresser?.name }}</h2>
            <p class="specialty">{{ selectedHairdresser?.specialty }}</p>

            <div class="rating-section" *ngIf="selectedHairdresser">
              <div class="stars">
                <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= selectedHairdresser.rating"></i>
              </div>
              <span class="rating-text">{{ selectedHairdresser.rating }}/5 ({{ selectedHairdresser.totalReviews }} avaliações)</span>
            </div>

            <div class="quick-stats">
              <div class="stat">
                <span class="stat-value">{{ selectedHairdresser?.experience }}</span>
                <span class="stat-label">Anos de Exp.</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ selectedHairdresser?.totalAppointments }}</span>
                <span class="stat-label">Agendamentos</span>
              </div>
              <div class="stat">
                <span class="stat-value">{{ selectedHairdresser?.priceRange }}</span>
                <span class="stat-label">Preço</span>
              </div>
            </div>
          </div>

          <button class="close-btn" (click)="closeProfile()">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <!-- Content -->
        <div class="profile-content">
          <!-- Bio Section -->
          <div class="profile-section" *ngIf="selectedHairdresser?.bio">
            <h3>Sobre</h3>
            <p>{{ selectedHairdresser?.bio }}</p>
          </div>

          <!-- Services Section -->
          <div class="profile-section" *ngIf="selectedHairdresser">
            <h3>Serviços Oferecidos</h3>
            <div class="services-grid">
              <div class="service-item" *ngFor="let service of selectedHairdresser.services">
                <i class="fas fa-cut"></i>
                <span>{{ service }}</span>
              </div>
            </div>
          </div>

          <!-- Availability Section -->
          <div class="profile-section">
            <h3>Disponibilidade</h3>
            <div class="availability-grid">
              <div class="day-item" *ngFor="let day of weekDays" [class.available]="isAvailableOnDay(day)">
                <span class="day-name">{{ day }}</span>
                <span class="availability-status" [class.available]="isAvailableOnDay(day)">
                  {{ isAvailableOnDay(day) ? 'Disponível' : 'Indisponível' }}
                </span>
              </div>
            </div>
          </div>

          <!-- Languages Section -->
          <div class="profile-section" *ngIf="selectedHairdresser?.languages?.length">
            <h3>Idiomas</h3>
            <div class="languages-list">
              <span class="language-tag" *ngFor="let language of selectedHairdresser?.languages">
                {{ language }}
              </span>
            </div>
          </div>

          <!-- Certifications Section -->
          <div class="profile-section" *ngIf="selectedHairdresser?.certifications?.length">
            <h3>Certificações</h3>
            <div class="certifications-list">
              <div class="certification-item" *ngFor="let cert of selectedHairdresser?.certifications">
                <i class="fas fa-certificate"></i>
                <span>{{ cert }}</span>
              </div>
            </div>
          </div>

          <!-- Portfolio Section -->
          <div class="profile-section" *ngIf="selectedHairdresser?.portfolio?.length">
            <h3>Portfólio</h3>
            <div class="portfolio-grid">
              <img *ngFor="let image of selectedHairdresser?.portfolio" [src]="image" [alt]="'Trabalho de ' + (selectedHairdresser?.name || 'Cabeleireiro')" class="portfolio-image" />
            </div>
          </div>

          <!-- Reviews Section -->
          <div class="profile-section">
            <h3>Avaliações Recentes</h3>
            <div class="reviews-list">
              <div class="review-item" *ngFor="let review of recentReviews">
                <div class="review-header">
                  <div class="reviewer-info">
                    <span class="reviewer-name">{{ review.clientName }}</span>
                    <div class="review-rating">
                      <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= review.rating"></i>
                    </div>
                  </div>
                  <span class="review-date">{{ formatDate(review.date) }}</span>
                </div>
                <p class="review-text">{{ review.comment }}</p>
                <div class="review-service">
                  <span class="service-name">{{ review.service }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer Actions -->
        <div class="profile-footer">
          <button class="btn-secondary" (click)="closeProfile()">
            <i class="fas fa-times"></i>
            Fechar
          </button>
          <button class="btn-primary" (click)="scheduleAppointment()">
            <i class="fas fa-calendar-plus"></i>
            Agendar Agora
          </button>
          <button class="btn-outline" (click)="sendMessage()">
            <i class="fas fa-envelope"></i>
            Mensagem
          </button>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./hairdresser-profile.component.scss']
})
export class HairdresserProfileComponent {
  @Input() showProfile = false;
  @Input() selectedHairdresser: Hairdresser | null = null;
  @Output() closeProfileEvent = new EventEmitter<void>();
  @Output() scheduleAppointmentEvent = new EventEmitter<Hairdresser>();
  @Output() sendMessageEvent = new EventEmitter<Hairdresser>();

  weekDays = ['Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado', 'Domingo'];

  recentReviews = [
    {
      clientName: 'Maria Silva',
      rating: 5,
      comment: 'Excelente profissional! Muito atenciosa e fez um trabalho perfeito.',
      service: 'Corte + Escova',
      date: new Date('2025-09-01')
    },
    {
      clientName: 'João Santos',
      rating: 5,
      comment: 'Sempre pontual e muito profissional. Recomendo!',
      service: 'Barba Completa',
      date: new Date('2025-08-28')
    },
    {
      clientName: 'Ana Costa',
      rating: 4,
      comment: 'Bom atendimento, preço justo.',
      service: 'Coloração',
      date: new Date('2025-08-20')
    }
  ];

  closeProfile() {
    this.closeProfileEvent.emit();
  }

  scheduleAppointment() {
    if (this.selectedHairdresser) {
      this.scheduleAppointmentEvent.emit(this.selectedHairdresser);
    }
  }

  sendMessage() {
    if (this.selectedHairdresser) {
      this.sendMessageEvent.emit(this.selectedHairdresser);
    }
  }

  isAvailableOnDay(day: string): boolean {
    return this.selectedHairdresser?.availability?.includes(day) || false;
  }

  formatDate(date: Date): string {
    return date.toLocaleDateString('pt-BR');
  }
}
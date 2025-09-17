import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';
import { ApiService } from '../../../core/services/api.service';

interface Rating {
  id: string;
  hairdresserId: string;
  hairdresserName: string;
  hairdresserPhoto: string;
  clientId: string;
  clientName: string;
  rating: number;
  comment: string;
  date: Date;
  serviceType: string;
  appointmentId: string;
  photos?: string[];
  response?: {
    comment: string;
    date: Date;
  };
}

interface PendingReview {
  id: string;
  appointmentId: string;
  hairdresserId: string;
  hairdresserName: string;
  hairdresserPhoto: string;
  serviceType: string;
  date: Date;
  price: number;
  status: 'completed' | 'pending';
}

interface HairdresserStats {
  id: string;
  name: string;
  photo: string;
  averageRating: number;
  totalReviews: number;
  ratingDistribution: { [key: number]: number };
  recentReviews: Rating[];
  specialties: string[];
  experience: number;
}

interface ClientStats {
  totalReviews: number;
  averageRating: number;
  reviewsThisMonth: number;
  points: number;
  level: string;
  badges: string[];
}

@Component({
  selector: 'app-client-ratings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="ratings-container">
      <div class="page-header">
        <div class="header-content">
          <div>
            <h1><i class="fas fa-star"></i> Avaliações</h1>
            <p>Gerencie suas avaliações e descubra os melhores cabeleireiros</p>
          </div>
          <div class="client-stats">
            <div class="stat-card">
              <div class="stat-value">{{ clientStats.totalReviews }}</div>
              <div class="stat-label">Avaliações</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ clientStats.averageRating.toFixed(1) }}</div>
              <div class="stat-label">Média</div>
            </div>
            <div class="stat-card">
              <div class="stat-value">{{ clientStats.points }}</div>
              <div class="stat-label">Pontos</div>
            </div>
          </div>
        </div>
      </div>

      <div class="ratings-content">
        <!-- Navigation Tabs -->
        <div class="tab-navigation">
          <button class="tab-btn" [class.active]="activeTab === 'pending'" (click)="setActiveTab('pending')">
            <i class="fas fa-clock"></i>
            Avaliar Serviços
            <span class="badge" *ngIf="pendingReviews.length > 0">{{ pendingReviews.length }}</span>
          </button>
          <button class="tab-btn" [class.active]="activeTab === 'history'" (click)="setActiveTab('history')">
            <i class="fas fa-history"></i>
            Meu Histórico
          </button>
          <button class="tab-btn" [class.active]="activeTab === 'hairdressers'" (click)="setActiveTab('hairdressers')">
            <i class="fas fa-users"></i>
            Cabeleireiros
          </button>
          <button class="tab-btn" [class.active]="activeTab === 'insights'" (click)="setActiveTab('insights')">
            <i class="fas fa-chart-line"></i>
            Insights
          </button>
        </div>

        <!-- Pending Reviews Tab -->
        <div class="tab-section" [class.active]="activeTab === 'pending'">
          <div class="section-header">
            <h2>Serviços para Avaliar</h2>
            <p>Avalie os serviços concluídos para ajudar outros clientes</p>
          </div>

          <div *ngIf="pendingReviews.length === 0" class="empty-state">
            <i class="fas fa-check-circle empty-icon"></i>
            <h3>Todos os serviços foram avaliados!</h3>
            <p>Você não tem avaliações pendentes no momento.</p>
          </div>

          <div class="pending-reviews-grid">
            <div *ngFor="let review of pendingReviews" class="pending-review-card" (click)="openReviewModal(review)">
              <div class="review-header">
                <img [src]="review.hairdresserPhoto" [alt]="review.hairdresserName" class="hairdresser-avatar">
                <div class="review-info">
                  <h4>{{ review.hairdresserName }}</h4>
                  <p class="service-type">{{ review.serviceType }}</p>
                  <p class="review-date">{{ review.date | date:'dd/MM/yyyy' }}</p>
                  <p class="price">R$ {{ review.price.toFixed(2) }}</p>
                </div>
                <div class="review-status">
                  <span class="status-badge pending">Pendente</span>
                </div>
              </div>
              <div class="review-actions">
                <button class="btn-primary" (click)="openReviewModal(review)">
                  <i class="fas fa-star"></i>
                  Avaliar Agora
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- History Tab -->
        <div class="tab-section" [class.active]="activeTab === 'history'">
          <div class="section-header">
            <h2>Minhas Avaliações</h2>
            <div class="filters">
              <select [(ngModel)]="filterRating" (change)="filterReviews()">
                <option value="">Todas as avaliações</option>
                <option value="5">5 estrelas</option>
                <option value="4">4 estrelas</option>
                <option value="3">3 estrelas</option>
                <option value="2">2 estrelas</option>
                <option value="1">1 estrela</option>
              </select>
              <select [(ngModel)]="sortBy" (change)="sortReviews()">
                <option value="date">Mais recentes</option>
                <option value="rating">Melhor avaliadas</option>
                <option value="hairdresser">Por cabeleireiro</option>
              </select>
            </div>
          </div>

          <div class="reviews-list">
            <div *ngFor="let review of filteredReviews" class="review-card">
              <div class="review-header">
                <img [src]="review.hairdresserPhoto" [alt]="review.hairdresserName" class="hairdresser-avatar">
                <div class="review-info">
                  <h4>{{ review.hairdresserName }}</h4>
                  <div class="rating-stars">
                    <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= review.rating"></i>
                    <span class="rating-number">{{ review.rating }}/5</span>
                  </div>
                  <span class="review-date">{{ review.date | date:'dd/MM/yyyy' }}</span>
                  <span class="service-type">{{ review.serviceType }}</span>
                </div>
                <div class="review-actions">
                  <button class="btn-secondary" (click)="editReview(review)">
                    <i class="fas fa-edit"></i>
                  </button>
                  <button class="btn-danger" (click)="deleteReview(review)">
                    <i class="fas fa-trash"></i>
                  </button>
                </div>
              </div>

              <div class="review-content">
                <p class="review-comment">{{ review.comment }}</p>

                <div *ngIf="review.photos && review.photos.length > 0" class="review-photos">
                  <div *ngFor="let photo of review.photos" class="photo-thumb">
                    <img [src]="photo" [alt]="'Foto do serviço'">
                  </div>
                </div>

                <div *ngIf="review.response" class="hairdresser-response">
                  <div class="response-header">
                    <i class="fas fa-reply"></i>
                    <span>Resposta do Cabeleireiro</span>
                    <span class="response-date">{{ review.response.date | date:'dd/MM/yyyy' }}</span>
                  </div>
                  <p>{{ review.response.comment }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Hairdressers Tab -->
        <div class="tab-section" [class.active]="activeTab === 'hairdressers'">
          <div class="section-header">
            <h2>Descubra Cabeleireiros</h2>
            <p>Conheça os profissionais mais bem avaliados</p>
          </div>

          <div class="hairdressers-grid">
            <div *ngFor="let hairdresser of hairdresserStats" class="hairdresser-card">
              <div class="hairdresser-header">
                <img [src]="hairdresser.photo" [alt]="hairdresser.name" class="hairdresser-avatar">
                <div class="hairdresser-info">
                  <h4>{{ hairdresser.name }}</h4>
                  <div class="specialties">
                    <span *ngFor="let specialty of hairdresser.specialties" class="specialty-tag">
                      {{ specialty }}
                    </span>
                  </div>
                  <div class="rating-summary">
                    <div class="rating-stars">
                      <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= getFloorRating(hairdresser.averageRating)"></i>
                    </div>
                    <span class="rating-value">{{ hairdresser.averageRating.toFixed(1) }}</span>
                    <span class="review-count">({{ hairdresser.totalReviews }} avaliações)</span>
                  </div>
                  <p class="experience">{{ hairdresser.experience }} anos de experiência</p>
                </div>
              </div>

              <div class="rating-distribution">
                <div class="rating-bar" *ngFor="let rating of [5,4,3,2,1]">
                  <span class="rating-label">{{ rating }}★</span>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="getRatingPercentage(hairdresser, rating)"></div>
                  </div>
                  <span class="rating-count">{{ hairdresser.ratingDistribution[rating] || 0 }}</span>
                </div>
              </div>

              <div class="recent-reviews" *ngIf="hairdresser.recentReviews.length > 0">
                <h5>Avaliações Recentes</h5>
                <div *ngFor="let review of hairdresser.recentReviews.slice(0, 3)" class="mini-review">
                  <div class="rating-stars">
                    <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= review.rating"></i>
                  </div>
                  <p class="mini-comment">{{ review.comment }}</p>
                  <span class="mini-date">{{ review.date | date:'dd/MM/yyyy' }}</span>
                </div>
              </div>

              <div class="hairdresser-actions">
                <button class="btn-outline" (click)="viewHairdresserProfile(hairdresser)">
                  Ver Perfil
                </button>
                <button class="btn-primary" (click)="scheduleWithHairdresser(hairdresser)">
                  Agendar
                </button>
              </div>
            </div>
          </div>
        </div>

        <!-- Insights Tab -->
        <div class="tab-section" [class.active]="activeTab === 'insights'">
          <div class="section-header">
            <h2>Seus Insights</h2>
            <p>Análise detalhada das suas avaliações</p>
          </div>

          <div class="insights-grid">
            <div class="insight-card">
              <div class="insight-header">
                <i class="fas fa-trophy"></i>
                <h3>Seu Nível</h3>
              </div>
              <div class="insight-content">
                <div class="level-display">
                  <span class="level">{{ clientStats.level }}</span>
                  <div class="progress-bar">
                    <div class="progress-fill" [style.width.%]="getLevelProgress()"></div>
                  </div>
                  <span class="points">{{ clientStats.points }} pontos</span>
                </div>
              </div>
            </div>

            <div class="insight-card">
              <div class="insight-header">
                <i class="fas fa-medal"></i>
                <h3>Conquistas</h3>
              </div>
              <div class="insight-content">
                <div class="badges-grid">
                  <div *ngFor="let badge of clientStats.badges" class="badge">
                    <i class="fas fa-award"></i>
                    <span>{{ badge }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="insight-card">
              <div class="insight-header">
                <i class="fas fa-chart-pie"></i>
                <h3>Distribuição de Avaliações</h3>
              </div>
              <div class="insight-content">
                <div class="rating-distribution-chart">
                  <div *ngFor="let rating of [5,4,3,2,1]" class="chart-bar">
                    <span class="rating-label">{{ rating }}★</span>
                    <div class="bar">
                      <div class="fill" [style.width.%]="getClientRatingPercentage(rating)"></div>
                    </div>
                    <span class="count">{{ getClientRatingCount(rating) }}</span>
                  </div>
                </div>
              </div>
            </div>

            <div class="insight-card">
              <div class="insight-header">
                <i class="fas fa-calendar-alt"></i>
                <h3>Atividade Mensal</h3>
              </div>
              <div class="insight-content">
                <div class="monthly-stats">
                  <div class="stat">
                    <span class="value">{{ clientStats.reviewsThisMonth }}</span>
                    <span class="label">Avaliações este mês</span>
                  </div>
                  <div class="stat">
                    <span class="value">{{ getMonthlyAverage() }}</span>
                    <span class="label">Média mensal</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Review Modal -->
      <div *ngIf="showReviewModal" class="modal-overlay" (click)="closeReviewModal()">
        <div class="modal-content" (click)="$event.stopPropagation()">
          <div class="modal-header">
            <h3>Avaliar Serviço</h3>
            <button class="close-btn" (click)="closeReviewModal()">
              <i class="fas fa-times"></i>
            </button>
          </div>

          <div class="modal-body">
            <div class="service-info">
              <img [src]="selectedReview?.hairdresserPhoto" [alt]="selectedReview?.hairdresserName" class="modal-avatar">
              <div class="service-details">
                <h4>{{ selectedReview?.hairdresserName }}</h4>
                <p>{{ selectedReview?.serviceType }}</p>
                <p class="service-date">{{ selectedReview?.date | date:'dd/MM/yyyy' }}</p>
              </div>
            </div>

            <form class="review-form" (ngSubmit)="submitReview()">
              <div class="rating-input">
                <label>Sua avaliação:</label>
                <div class="star-rating">
                  <i class="fas fa-star"
                     *ngFor="let star of [1,2,3,4,5]"
                     [class.active]="star <= newReview.rating"
                     (click)="setRating(star)"
                     (mouseenter)="hoverRating(star)"
                     (mouseleave)="resetHoverRating()"></i>
                </div>
                <span class="rating-text">{{ getRatingText(newReview.rating) }}</span>
              </div>

              <div class="comment-input">
                <label for="comment">Comentário (opcional):</label>
                <textarea id="comment"
                          [(ngModel)]="newReview.comment"
                          name="comment"
                          placeholder="Conte sua experiência..."></textarea>
              </div>

              <div class="photo-upload">
                <label>Fotos do resultado (opcional):</label>
                <div class="photo-upload-area">
                  <input type="file" id="photoInput" multiple accept="image/*" (change)="onPhotoSelected($event)" style="display: none;">
                  <label for="photoInput" class="upload-btn">
                    <i class="fas fa-camera"></i>
                    Adicionar Fotos
                  </label>
                  <div class="photo-preview">
                    <div *ngFor="let photo of newReview.photos; let i = index" class="preview-item">
                      <img [src]="photo" [alt]="'Preview ' + i">
                      <button type="button" (click)="removePhoto(i)">
                        <i class="fas fa-times"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div class="form-actions">
                <button type="button" class="btn-secondary" (click)="closeReviewModal()">Cancelar</button>
                <button type="submit" class="btn-primary" [disabled]="newReview.rating === 0">
                  <i class="fas fa-paper-plane"></i>
                  Enviar Avaliação
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./ratings.component.scss']
})
export class ClientRatingsComponent implements OnInit {
  activeTab: 'pending' | 'history' | 'hairdressers' | 'insights' = 'pending';
  myReviews: Rating[] = [];
  pendingReviews: PendingReview[] = [];
  hairdresserStats: HairdresserStats[] = [];
  filteredReviews: Rating[] = [];
  clientStats: ClientStats = {
    totalReviews: 0,
    averageRating: 0,
    reviewsThisMonth: 0,
    points: 0,
    level: 'Iniciante',
    badges: []
  };

  // Modal and form state
  showReviewModal = false;
  selectedReview: PendingReview | null = null;
  newReview = {
    rating: 0,
    comment: '',
    photos: [] as string[]
  };
  hoverRatingValue = 0;

  // Filters
  filterRating = '';
  sortBy = 'date';

  constructor(private dataService: DataService, private apiService: ApiService) {}

  ngOnInit() {
    this.loadData();
    this.calculateClientStats();
  }

  setActiveTab(tab: 'pending' | 'history' | 'hairdressers' | 'insights') {
    this.activeTab = tab;
  }

  loadData() {
    this.loadPendingReviews();
    this.loadMyReviews();
    this.loadHairdresserStats();
  }

  loadPendingReviews() {
    // Mock data - in real app, this would come from API
    this.pendingReviews = [
      {
        id: '1',
        appointmentId: 'apt1',
        hairdresserId: 'hd1',
        hairdresserName: 'Maria Silva',
        hairdresserPhoto: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop',
        serviceType: 'Corte + Escova',
        date: new Date('2024-09-05'),
        price: 85.00,
        status: 'completed'
      },
      {
        id: '2',
        appointmentId: 'apt2',
        hairdresserId: 'hd2',
        hairdresserName: 'Carlos Oliveira',
        hairdresserPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
        serviceType: 'Barba Completa',
        date: new Date('2024-09-03'),
        price: 45.00,
        status: 'completed'
      }
    ];
  }

  loadMyReviews() {
    // Mock data - in real app, this would come from API
    this.myReviews = [
      {
        id: '1',
        hairdresserId: 'hd1',
        hairdresserName: 'Maria Silva',
        hairdresserPhoto: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop',
        clientId: 'client1',
        clientName: 'João Santos',
        rating: 5,
        comment: 'Excelente atendimento! Maria é muito profissional e o resultado ficou perfeito. Super recomendo!',
        date: new Date('2024-09-01'),
        serviceType: 'Corte + Escova',
        appointmentId: 'apt_old1',
        photos: [
          'https://images.unsplash.com/photo-1560066984-138dadb4c035?w=300&h=300&fit=crop',
          'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=300&h=300&fit=crop'
        ],
        response: {
          comment: 'Obrigada pela avaliação maravilhosa! Fico feliz que tenha gostado do resultado. Até a próxima!',
          date: new Date('2024-09-02')
        }
      },
      {
        id: '2',
        hairdresserId: 'hd2',
        hairdresserName: 'Carlos Oliveira',
        hairdresserPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
        clientId: 'client1',
        clientName: 'João Santos',
        rating: 4,
        comment: 'Bom serviço, mas demorou um pouco mais que o esperado. Mesmo assim, o resultado final foi bom.',
        date: new Date('2024-08-15'),
        serviceType: 'Corte Masculino',
        appointmentId: 'apt_old2',
        response: {
          comment: 'Agradeço a avaliação e peço desculpas pelo atraso. Trabalharemos para melhorar nossos tempos de atendimento.',
          date: new Date('2024-08-16')
        }
      }
    ];

    this.filteredReviews = [...this.myReviews];
  }

  loadHairdresserStats() {
    // Mock data - in real app, this would come from API
    this.hairdresserStats = [
      {
        id: 'hd1',
        name: 'Maria Silva',
        photo: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop',
        averageRating: 4.8,
        totalReviews: 45,
        ratingDistribution: { 5: 35, 4: 8, 3: 2, 2: 0, 1: 0 },
        specialties: ['Cortes Femininos', 'Escovas', 'Coloração'],
        experience: 8,
        recentReviews: [
          {
            id: '1',
            hairdresserId: 'hd1',
            hairdresserName: 'Maria Silva',
            hairdresserPhoto: 'https://images.unsplash.com/photo-1494790108755-2616b612b786?w=100&h=100&fit=crop',
            clientId: 'client1',
            clientName: 'João Santos',
            rating: 5,
            comment: 'Excelente atendimento! Maria é muito profissional.',
            date: new Date('2024-09-01'),
            serviceType: 'Corte + Escova',
            appointmentId: 'apt1'
          }
        ]
      },
      {
        id: 'hd2',
        name: 'Carlos Oliveira',
        photo: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
        averageRating: 4.2,
        totalReviews: 28,
        ratingDistribution: { 5: 15, 4: 8, 3: 3, 2: 1, 1: 1 },
        specialties: ['Cortes Masculinos', 'Barba', 'Bigode'],
        experience: 5,
        recentReviews: [
          {
            id: '2',
            hairdresserId: 'hd2',
            hairdresserName: 'Carlos Oliveira',
            hairdresserPhoto: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop',
            clientId: 'client1',
            clientName: 'João Santos',
            rating: 4,
            comment: 'Bom serviço, mas demorou um pouco.',
            date: new Date('2024-08-15'),
            serviceType: 'Corte Masculino',
            appointmentId: 'apt2'
          }
        ]
      }
    ];
  }

  calculateClientStats() {
    this.clientStats.totalReviews = this.myReviews.length;
    this.clientStats.averageRating = this.myReviews.length > 0
      ? this.myReviews.reduce((sum, review) => sum + review.rating, 0) / this.myReviews.length
      : 0;

    const thisMonth = new Date();
    thisMonth.setMonth(thisMonth.getMonth() - 1);
    this.clientStats.reviewsThisMonth = this.myReviews.filter(review => review.date >= thisMonth).length;

    // Calculate points and level
    this.clientStats.points = this.clientStats.totalReviews * 10 + Math.floor(this.clientStats.averageRating * 5);
    this.clientStats.level = this.getLevelFromPoints(this.clientStats.points);

    // Assign badges
    this.clientStats.badges = this.getBadgesFromStats();
  }

  getLevelFromPoints(points: number): string {
    if (points >= 500) return 'Especialista';
    if (points >= 300) return 'Avançado';
    if (points >= 150) return 'Intermediário';
    if (points >= 50) return 'Iniciante';
    return 'Novato';
  }

  getBadgesFromStats(): string[] {
    const badges = [];
    if (this.clientStats.totalReviews >= 10) badges.push('Avaliador Ativo');
    if (this.clientStats.averageRating >= 4.5) badges.push('Crítico Exigente');
    if (this.clientStats.reviewsThisMonth >= 3) badges.push('Avaliador do Mês');
    return badges;
  }

  // Modal methods
  openReviewModal(review: PendingReview) {
    this.selectedReview = review;
    this.newReview = { rating: 0, comment: '', photos: [] };
    this.showReviewModal = true;
  }

  closeReviewModal() {
    this.showReviewModal = false;
    this.selectedReview = null;
    this.newReview = { rating: 0, comment: '', photos: [] };
  }

  setRating(rating: number) {
    this.newReview.rating = rating;
  }

  hoverRating(rating: number) {
    this.hoverRatingValue = rating;
  }

  resetHoverRating() {
    this.hoverRatingValue = 0;
  }

  getRatingText(rating: number): string {
    const texts = {
      1: 'Muito ruim',
      2: 'Ruim',
      3: 'Regular',
      4: 'Bom',
      5: 'Excelente'
    };
    return texts[rating as keyof typeof texts] || '';
  }

  onPhotoSelected(event: any) {
    const files = event.target.files;
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const reader = new FileReader();
      reader.onload = (e: any) => {
        this.newReview.photos.push(e.target.result);
      };
      reader.readAsDataURL(file);
    }
  }

  removePhoto(index: number) {
    this.newReview.photos.splice(index, 1);
  }

  submitReview() {
    if (!this.selectedReview || this.newReview.rating === 0) return;

    // Create rating via API
    const ratingData = {
      appointmentId: parseInt(this.selectedReview.appointmentId),
      rating: this.newReview.rating,
      comment: this.newReview.comment,
      photos: this.newReview.photos,
      isAnonymous: false
    };

    this.apiService.createRating(ratingData).subscribe({
      next: (response) => {
        if (response.success) {
          alert('Avaliação enviada com sucesso!');

          // Remove from pending reviews
          this.pendingReviews = this.pendingReviews.filter(r => r.id !== this.selectedReview!.id);

          // Close modal
          this.closeReviewModal();

          // Reload data
          this.loadData();
          this.calculateClientStats();
        } else {
          alert('Erro ao enviar avaliação: ' + (response.message || 'Erro desconhecido'));
        }
      },
      error: (error) => {
        console.error('Error creating rating:', error);
        alert('Erro ao enviar avaliação. Tente novamente.');
      }
    });
  }

  // Filter and sort methods
  filterReviews() {
    if (this.filterRating) {
      this.filteredReviews = this.myReviews.filter(review => review.rating === parseInt(this.filterRating));
    } else {
      this.filteredReviews = [...this.myReviews];
    }
    this.sortReviews();
  }

  sortReviews() {
    this.filteredReviews.sort((a, b) => {
      switch (this.sortBy) {
        case 'date':
          return b.date.getTime() - a.date.getTime();
        case 'rating':
          return b.rating - a.rating;
        case 'hairdresser':
          return a.hairdresserName.localeCompare(b.hairdresserName);
        default:
          return 0;
      }
    });
  }

  editReview(review: Rating) {
    // In a real app, this would open an edit modal
    alert('Funcionalidade de edição será implementada em breve!');
  }

  deleteReview(review: Rating) {
    if (confirm('Tem certeza que deseja excluir esta avaliação?')) {
      this.myReviews = this.myReviews.filter(r => r.id !== review.id);
      this.filteredReviews = [...this.myReviews];
      this.calculateClientStats();
    }
  }

  viewHairdresserProfile(hairdresser: HairdresserStats) {
    // Navigate to hairdresser profile
    alert(`Ver perfil de ${hairdresser.name}`);
  }

  scheduleWithHairdresser(hairdresser: HairdresserStats) {
    // Navigate to booking page
    alert(`Agendar com ${hairdresser.name}`);
  }

  // Utility methods
  getRatingPercentage(hairdresser: HairdresserStats, rating: number): number {
    if (hairdresser.totalReviews === 0) return 0;
    return ((hairdresser.ratingDistribution[rating] || 0) / hairdresser.totalReviews) * 100;
  }

  getFloorRating(rating: number): number {
    return Math.floor(rating);
  }

  getLevelProgress(): number {
    const points = this.clientStats.points;
    if (points >= 500) return 100;
    if (points >= 300) return ((points - 300) / 200) * 100;
    if (points >= 150) return ((points - 150) / 150) * 100;
    if (points >= 50) return ((points - 50) / 100) * 100;
    return (points / 50) * 100;
  }

  getClientRatingPercentage(rating: number): number {
    const count = this.myReviews.filter(review => review.rating === rating).length;
    return this.myReviews.length > 0 ? (count / this.myReviews.length) * 100 : 0;
  }

  getClientRatingCount(rating: number): number {
    return this.myReviews.filter(review => review.rating === rating).length;
  }

  getMonthlyAverage(): number {
    const thisMonth = new Date();
    thisMonth.setMonth(thisMonth.getMonth() - 1);
    const monthlyReviews = this.myReviews.filter(review => review.date >= thisMonth);
    return monthlyReviews.length > 0
      ? monthlyReviews.reduce((sum, review) => sum + review.rating, 0) / monthlyReviews.length
      : 0;
  }
}
import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface ReviewData {
  hairdresserName: string;
  serviceName: string;
  appointmentDate: string;
  rating: number;
  comment: string;
  wouldRecommend: boolean;
}

@Component({
  selector: 'app-review-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="review-modal-overlay" *ngIf="show" (click)="closeModal()">
      <div class="review-modal" (click)="$event.stopPropagation()">
        <div class="review-modal-header">
          <h3>
            <i class="fas fa-star"></i>
            Avaliar Serviço
          </h3>
          <button type="button" (click)="closeModal()" class="btn-close" title="Fechar">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <div class="review-modal-content">
          <div class="service-info">
            <div class="info-item">
              <i class="fas fa-user-tie"></i>
              <span>{{ reviewData.hairdresserName }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-cut"></i>
              <span>{{ reviewData.serviceName }}</span>
            </div>
            <div class="info-item">
              <i class="fas fa-calendar"></i>
              <span>{{ formatDate(reviewData.appointmentDate) }}</span>
            </div>
          </div>

          <div class="rating-section">
            <h4>Sua avaliação geral</h4>
            <div class="star-rating">
              <span
                class="star"
                *ngFor="let star of [1,2,3,4,5]"
                [class.active]="star <= reviewData.rating"
                (click)="setRating(star)"
                title="Avaliar com {{ star }} estrela{{ star > 1 ? 's' : '' }}">
                <i class="fas fa-star"></i>
              </span>
            </div>
            <p class="rating-text">{{ getRatingText(reviewData.rating) }}</p>
          </div>

          <div class="comment-section">
            <h4>Comentário (opcional)</h4>
            <textarea
              [(ngModel)]="reviewData.comment"
              placeholder="Conte-nos sobre sua experiência... O que você gostou? Há algo que podemos melhorar?"
              rows="4"
              maxlength="500"
              class="comment-input">
            </textarea>
            <small class="char-count">{{ reviewData.comment.length || 0 }}/500</small>
          </div>

          <div class="recommend-section">
            <h4>Você recomendaria este serviço?</h4>
            <div class="recommend-options">
              <button
                type="button"
                class="recommend-btn"
                [class.active]="reviewData.wouldRecommend === true"
                (click)="reviewData.wouldRecommend = true">
                <i class="fas fa-thumbs-up"></i>
                Sim, recomendo
              </button>
              <button
                type="button"
                class="recommend-btn"
                [class.active]="reviewData.wouldRecommend === false"
                (click)="reviewData.wouldRecommend = false">
                <i class="fas fa-thumbs-down"></i>
                Não recomendo
              </button>
            </div>
          </div>
        </div>

        <div class="review-modal-actions">
          <button type="button" (click)="closeModal()" class="btn-secondary">
            <i class="fas fa-times"></i>
            Cancelar
          </button>
          <button
            type="button"
            (click)="submitReview()"
            class="btn-primary"
            [disabled]="!canSubmit()">
            <i class="fas fa-paper-plane"></i>
            Enviar Avaliação
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .review-modal-overlay {
      position: fixed;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      background: rgba(0, 0, 0, 0.6);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
      backdrop-filter: blur(4px);
    }

    .review-modal {
      background: linear-gradient(135deg, #ffffff 0%, #fefefe 100%);
      border-radius: 20px;
      padding: 0;
      max-width: 500px;
      width: 90%;
      max-height: 90vh;
      overflow-y: auto;
      box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
      border: 1px solid #e2e8f0;
      animation: modalSlideIn 0.3s cubic-bezier(0.4, 0, 0.2, 1);
    }

    @keyframes modalSlideIn {
      from {
        opacity: 0;
        transform: scale(0.9) translateY(-20px);
      }
      to {
        opacity: 1;
        transform: scale(1) translateY(0);
      }
    }

    .review-modal-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 2rem 2rem 1.5rem;
      border-bottom: 2px solid #e2e8f0;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 20px 20px 0 0;
    }

    .review-modal-header h3 {
      margin: 0;
      color: #1e40af;
      display: flex;
      align-items: center;
      gap: 0.75rem;
      font-size: 1.5rem;
      font-weight: 700;

      i {
        color: #f59e0b;
        font-size: 1.5rem;
      }
    }

    .btn-close {
      background: none;
      border: none;
      font-size: 1.25rem;
      color: #6b7280;
      cursor: pointer;
      padding: 0.5rem;
      border-radius: 8px;
      transition: all 0.3s ease;

      &:hover {
        background: #f3f4f6;
        color: #ef4444;
        transform: scale(1.1);
      }
    }

    .review-modal-content {
      padding: 2rem;
    }

    .service-info {
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 12px;
      padding: 1.5rem;
      margin-bottom: 2rem;
      border: 1px solid #cbd5e1;
    }

    .info-item {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 0.75rem;
      color: #374151;
      font-weight: 500;

      &:last-child {
        margin-bottom: 0;
      }

      i {
        color: #3b82f6;
        width: 16px;
        font-size: 0.9rem;
      }
    }

    .rating-section {
      margin-bottom: 2rem;
      text-align: center;
    }

    .rating-section h4 {
      color: #1e40af;
      margin-bottom: 1rem;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .star-rating {
      display: flex;
      justify-content: center;
      gap: 0.5rem;
      margin-bottom: 1rem;
    }

    .star {
      font-size: 2rem;
      color: #d1d5db;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);

      &:hover {
        transform: scale(1.2);
      }

      &.active {
        color: #f59e0b;

        &:hover {
          color: #f59e0b;
        }
      }

      i {
        filter: drop-shadow(0 2px 4px rgba(245, 158, 11, 0.3));
      }
    }

    .rating-text {
      color: #6b7280;
      font-style: italic;
      margin: 0;
      font-size: 0.9rem;
    }

    .comment-section {
      margin-bottom: 2rem;
    }

    .comment-section h4 {
      color: #1e40af;
      margin-bottom: 1rem;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .comment-input {
      width: 100%;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      padding: 1rem;
      font-size: 0.95rem;
      resize: vertical;
      transition: all 0.3s ease;
      background: white;
      font-family: inherit;

      &:focus {
        outline: none;
        border-color: #3b82f6;
        box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
      }

      &::placeholder {
        color: #9ca3af;
      }
    }

    .char-count {
      display: block;
      text-align: right;
      color: #6b7280;
      font-size: 0.8rem;
      margin-top: 0.5rem;
    }

    .recommend-section {
      margin-bottom: 2rem;
    }

    .recommend-section h4 {
      color: #1e40af;
      margin-bottom: 1rem;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .recommend-options {
      display: flex;
      gap: 1rem;
      justify-content: center;
    }

    .recommend-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      border: 2px solid #e2e8f0;
      border-radius: 12px;
      background: white;
      color: #6b7280;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      font-weight: 500;

      &:hover {
        border-color: #cbd5e1;
        transform: translateY(-2px);
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
      }

      &.active {
        border-color: #3b82f6;
        background: linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%);
        color: #1d4ed8;

        &.recommend-no {
          border-color: #ef4444;
          background: linear-gradient(135deg, #fee2e2 0%, #fca5a5 100%);
          color: #dc2626;
        }
      }

      i {
        font-size: 1rem;
      }
    }

    .review-modal-actions {
      display: flex;
      gap: 1rem;
      justify-content: flex-end;
      padding: 1.5rem 2rem 2rem;
      border-top: 2px solid #e2e8f0;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 0 0 20px 20px;
    }

    .btn-secondary {
      background: white;
      color: #6b7280;
      border: 2px solid #e2e8f0;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      gap: 0.5rem;

      &:hover {
        background: #f9fafb;
        border-color: #d1d5db;
        transform: translateY(-2px);
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
      }

      i {
        font-size: 1rem;
      }
    }

    .btn-primary {
      background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%);
      color: white;
      border: none;
      padding: 0.875rem 1.5rem;
      border-radius: 12px;
      font-weight: 600;
      cursor: pointer;
      transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
      display: flex;
      align-items: center;
      gap: 0.5rem;
      box-shadow: 0 4px 16px rgba(59, 130, 246, 0.3);

      &:hover:not(:disabled) {
        background: linear-gradient(135deg, #1d4ed8 0%, #1e40af 100%);
        transform: translateY(-2px);
        box-shadow: 0 8px 24px rgba(59, 130, 246, 0.4);
      }

      &:disabled {
        opacity: 0.6;
        cursor: not-allowed;
        transform: none;
      }

      i {
        font-size: 1rem;
      }
    }

    @media (max-width: 640px) {
      .review-modal {
        width: 95%;
        margin: 1rem;
      }

      .review-modal-header,
      .review-modal-content,
      .review-modal-actions {
        padding-left: 1.5rem;
        padding-right: 1.5rem;
      }

      .recommend-options {
        flex-direction: column;
        align-items: center;
      }

      .review-modal-actions {
        flex-direction: column;
      }

      .btn-primary,
      .btn-secondary {
        width: 100%;
        justify-content: center;
      }
    }
  `]
})
export class ReviewModalComponent {
  @Input() show = false;
  @Input() reviewData: ReviewData = {
    hairdresserName: '',
    serviceName: '',
    appointmentDate: '',
    rating: 0,
    comment: '',
    wouldRecommend: null as any
  };

  @Output() close = new EventEmitter<void>();
  @Output() submit = new EventEmitter<ReviewData>();

  setRating(rating: number): void {
    this.reviewData.rating = rating;
  }

  getRatingText(rating: number): string {
    const texts = {
      1: 'Muito ruim',
      2: 'Ruim',
      3: 'Regular',
      4: 'Bom',
      5: 'Excelente'
    };
    return texts[rating as keyof typeof texts] || 'Selecione uma avaliação';
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('pt-PT');
  }

  canSubmit(): boolean {
    return this.reviewData.rating > 0;
  }

  submitReview(): void {
    if (this.canSubmit()) {
      this.submit.emit(this.reviewData);
      this.closeModal();
    }
  }

  closeModal(): void {
    this.close.emit();
  }
}
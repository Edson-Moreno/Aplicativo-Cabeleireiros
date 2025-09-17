import { Component } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  standalone: true,
  template: `
    <div class="unauthorized-container">
      <div class="unauthorized-card">
        <div class="error-icon">
          <i class="fas fa-shield-alt"></i>
        </div>

        <h1>Acesso Negado</h1>
        <p>Você não tem permissão para acessar esta página.</p>

        <div class="actions">
          <button class="btn-primary" (click)="goToLogin()">
            <i class="fas fa-home"></i>
            Ir para Início
          </button>
        </div>

        <div class="contact-info">
          <p>Se você acredita que isso é um erro, entre em contato com o administrador.</p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .unauthorized-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .unauthorized-card {
      background: white;
      padding: 3rem;
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      text-align: center;
      max-width: 500px;
      width: 90%;
    }

    .error-icon {
      font-size: 4rem;
      color: #ef4444;
      margin-bottom: 1.5rem;
    }

    h1 {
      color: #1f2937;
      margin-bottom: 1rem;
      font-size: 2rem;
    }

    p {
      color: #6b7280;
      margin-bottom: 1.5rem;
      line-height: 1.6;
    }

    .actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      margin-bottom: 2rem;
      flex-wrap: wrap;
    }

    .btn-primary {
      padding: 12px 24px;
      border: none;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
      display: flex;
      align-items: center;
      gap: 8px;
      transition: all 0.3s ease;
      min-width: 140px;
      justify-content: center;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .btn-primary:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .contact-info {
      border-top: 1px solid #e5e7eb;
      padding-top: 1.5rem;
      color: #9ca3af;
      font-size: 14px;
    }

    @media (max-width: 480px) {
      .unauthorized-card {
        padding: 2rem;
      }

      .actions {
        flex-direction: column;
      }

      .btn-primary {
        width: 100%;
      }
    }
  `]
})
export class UnauthorizedComponent {
  constructor(private router: Router) {}

  goToLogin() {
    this.router.navigate(['/']);
  }
}
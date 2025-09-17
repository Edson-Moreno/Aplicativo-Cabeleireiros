import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-login',
  template: `
    <div class="login-container">
      <div class="login-card">
        <h2>👋 Bem-vindo ao Sistema</h2>
        <p>Escolha seu painel de controle:</p>

        <div class="dashboard-options">
          <button class="dashboard-btn admin" (click)="goToAdmin()">
            <i class="fas fa-user-shield"></i>
            <span>Painel Administrativo</span>
          </button>

          <button class="dashboard-btn hairdresser" (click)="goToHairdresser()">
            <i class="fas fa-user-tie"></i>
            <span>Painel do Cabeleireiro</span>
          </button>

          <button class="dashboard-btn client" (click)="goToClient()">
            <i class="fas fa-user"></i>
            <span>Painel do Cliente</span>
          </button>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .login-container {
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    .login-card {
      background: white;
      padding: 3rem;
      border-radius: 16px;
      box-shadow: 0 20px 40px rgba(0,0,0,0.3);
      text-align: center;
      max-width: 500px;
      width: 90%;
    }

    h2 {
      color: #1f2937;
      margin-bottom: 1rem;
      font-size: 1.8rem;
    }

    p {
      color: #6b7280;
      margin-bottom: 2rem;
      line-height: 1.6;
    }

    .dashboard-options {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .dashboard-btn {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      padding: 15px 24px;
      border-radius: 8px;
      font-size: 16px;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      transition: all 0.3s ease;
      width: 100%;
    }

    .dashboard-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 5px 15px rgba(102, 126, 234, 0.4);
    }

    .dashboard-btn.admin {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
    }

    .dashboard-btn.admin:hover {
      box-shadow: 0 5px 15px rgba(239, 68, 68, 0.4);
    }

    .dashboard-btn.hairdresser {
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
    }

    .dashboard-btn.hairdresser:hover {
      box-shadow: 0 5px 15px rgba(16, 185, 129, 0.4);
    }

    .dashboard-btn.client {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
    }

    .dashboard-btn.client:hover {
      box-shadow: 0 5px 15px rgba(245, 158, 11, 0.4);
    }
  `]
})
export class LoginComponent implements OnInit {
  constructor(private router: Router) {}

  ngOnInit() {
    console.log('LoginComponent initialized');
  }

  goToAdmin() {
    this.router.navigate(['/admin/dashboard']);
  }

  goToHairdresser() {
    this.router.navigate(['/hairdressers/dashboard']);
  }

  goToClient() {
    this.router.navigate(['/clients/dashboard']);
  }
}
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-auth-layout',
  standalone: true,
  imports: [RouterOutlet, CommonModule],
  template: `
    <div class="auth-layout">
      <main class="auth-main">
        <router-outlet></router-outlet>
      </main>

      <!-- Footer -->
      <footer class="auth-footer">
        <div class="footer-content">
          <p>&copy; 2024 Salão de Beleza. Todos os direitos reservados.</p>
          <div class="footer-links">
            <a href="#" target="_blank">Termos de Uso</a>
            <a href="#" target="_blank">Política de Privacidade</a>
            <a href="#" target="_blank">Ajuda</a>
          </div>
        </div>
      </footer>
    </div>
  `,
  styleUrls: ['./auth-layout.component.scss']
})
export class AuthLayoutComponent {}
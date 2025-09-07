import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import { ClientsNavigationComponent } from '../navigation/clients-navigation.component';

@Component({
  selector: 'app-clients-layout',
  standalone: true,
  imports: [RouterModule, CommonModule, ClientsNavigationComponent],
  template: `
    <app-clients-navigation></app-clients-navigation>
    <div class="layout-container" [class.sidebar-hidden]="!sidebarVisible">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="logo">Salão</div>
          <button class="toggle-sidebar-btn" (click)="toggleSidebar()" title="Fechar menu">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <nav class="menu">
          <a routerLink="/clients" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-home icon"></i>
            <span>Home</span>
          </a>
          <a routerLink="/clients/my-appointments" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-calendar-alt icon"></i>
            <span>Agendamentos</span>
          </a>
          <a routerLink="/clients/my-hairdressers" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-users icon"></i>
            <span>Meus Cabeleireiros</span>
          </a>
          <a routerLink="/clients/ratings" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-star-half-alt icon"></i>
            <span>Avaliações</span>
          </a>
          <a routerLink="/clients/profile" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-user icon"></i>
            <span>Meu Perfil</span>
          </a>
          <a routerLink="/clients/special-requests" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-star icon"></i>
            <span>Solicitações Especiais</span>
          </a>
          <a routerLink="/clients/settings" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-cog icon"></i>
            <span>Configurações</span>
          </a>
        </nav>

        <div class="user-profile" routerLink="/clients/profile" (click)="toggleSidebar()">
          <img class="avatar" [src]="getUserPhoto()" alt="User" />
          <div class="user-info">
            <div class="user-name">{{ getCurrentUserName() }}</div>
            <div class="user-status" [class]="getUserStatusClass()">{{ getUserStatus() }}</div>
            <div class="user-rating">
              <div class="rating-stars">
                <i class="fas fa-star" *ngFor="let star of [1,2,3,4,5]" [class.active]="star <= getAverageRatingValue()"></i>
              </div>
              <span class="rating-text">{{ getAverageRatingValue() }}/5</span>
            </div>
          </div>
        </div>
      </aside>

      <main class="main-content">
        <header class="header">
          <h2><ng-content select="[page-title]"></ng-content></h2>
        </header>
        <section class="content">
          <router-outlet></router-outlet>
        </section>
      </main>
    </div>
  `,
  styleUrls: ['./clients-layout.component.scss']
})
export class ClientsLayoutComponent implements OnInit {
  sidebarVisible = true;

  constructor(private dataService: DataService) {}

  ngOnInit() {
    // Ensure sidebar starts hidden and only opens on hamburger click
    this.dataService.setSidebarVisible(false);

    // Subscribe to sidebar visibility state from DataService
    this.dataService.sidebarVisible$.subscribe(visible => {
      this.sidebarVisible = visible;
    });
  }

  toggleSidebar() {
    this.dataService.toggleSidebar();
  }

  getCurrentUserName(): string {
    // Em uma implementação real, isso viria do serviço de autenticação
    const clientProfile = this.dataService.getClientProfile();
    return clientProfile?.name || 'Cliente';
  }

  getUserPhoto(): string {
    // Em uma implementação real, isso viria do serviço de autenticação
    const clientProfile = this.dataService.getClientProfile();
    return clientProfile?.photoUrl || 'assets/default-user-photo.png';
  }

  getUserStatus(): string {
    // Lógica baseada no rating do usuário com os cabeleireiros
    const averageRating = this.getAverageRatingValue();

    if (averageRating >= 4.5) {
      return 'Cliente VIP';
    } else if (averageRating >= 4.0) {
      return 'Cliente Fiel';
    } else {
      return 'Cliente';
    }
  }

  getUserStatusClass(): string {
    // Retorna a classe CSS baseada no status
    const averageRating = this.getAverageRatingValue();

    if (averageRating >= 4.5) {
      return 'vip';
    } else if (averageRating >= 4.0) {
      return 'loyal';
    } else {
      return '';
    }
  }

  getAverageRatingValue(): number {
    // Simular cálculo da avaliação média baseada nas interações com cabeleireiros
    // Em uma implementação real, isso seria calculado baseado nas avaliações reais
    return 4.6; // Valor mockado baseado em boas avaliações
  }

  logout(): void {
    // Implement logout logic
    console.log('Logout from sidebar');
    // Aqui você pode implementar a lógica de logout
    // Por exemplo: limpar localStorage, redirecionar para login, etc.
  }
}

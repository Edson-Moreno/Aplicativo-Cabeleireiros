import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';
import { HairdressersNavigationComponent } from '../navigation/hairdressers-navigation.component';

@Component({
  selector: 'app-hairdressers-layout',
  standalone: true,
  imports: [RouterModule, CommonModule, HairdressersNavigationComponent],
  template: `
    <app-hairdressers-navigation></app-hairdressers-navigation>
    <div class="layout-container" [class.sidebar-hidden]="!sidebarVisible">
      <aside class="sidebar">
        <div class="sidebar-header">
          <div class="logo">Salão</div>
          <button class="toggle-sidebar-btn" (click)="toggleSidebar()" title="Fechar menu">
            <i class="fas fa-times"></i>
          </button>
        </div>

        <nav class="menu">
          <a routerLink="/hairdressers/dashboard" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-home icon"></i>
            <span>Home</span>
          </a>
          <a routerLink="/hairdressers/profile" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-user icon"></i>
            <span>Meu Perfil</span>
          </a>
          <a routerLink="/hairdressers/clients" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-users icon"></i>
            <span>Meus Clientes</span>
          </a>
          <a routerLink="/hairdressers/hairstyles" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-cut icon"></i>
            <span>Penteados</span>
          </a>
          <a routerLink="/hairdressers/appointments" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-calendar-alt icon"></i>
            <span>Agendamentos</span>
          </a>
          <a routerLink="/hairdressers/availability" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-clock icon"></i>
            <span>Disponibilidade</span>
          </a>
          <a routerLink="/hairdressers/special-requests" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-star icon"></i>
            <span>Solicitações Especiais</span>
          </a>
          <a routerLink="/hairdressers/reports" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-chart-bar icon"></i>
            <span>Relatórios</span>
          </a>
          <a routerLink="/hairdressers/settings" routerLinkActive="active" class="menu-item" (click)="toggleSidebar()">
            <i class="fas fa-cog icon"></i>
            <span>Configurações</span>
          </a>
        </nav>

        <div class="user-profile" routerLink="/hairdressers/profile" (click)="toggleSidebar()">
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
  styleUrls: ['./hairdressers-layout.component.scss']
})
export class HairdressersLayoutComponent implements OnInit {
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
    const userProfile = this.dataService.getUserProfile();
    return userProfile?.name || 'Cabeleireiro';
  }

  getUserPhoto(): string {
    // Em uma implementação real, isso viria do serviço de autenticação
    const userProfile = this.dataService.getUserProfile();
    return userProfile?.photoUrl || 'assets/default-user-photo.png';
  }

  getUserStatus(): string {
    // Para cabeleireiros, o status é baseado na performance/avaliações dos clientes
    const averageRating = this.getAverageRatingValue();

    if (averageRating >= 4.5) {
      return 'Profissional Premium';
    } else if (averageRating >= 4.0) {
      return 'Profissional Experiente';
    } else {
      return 'Profissional';
    }
  }

  getUserStatusClass(): string {
    // Retorna a classe CSS baseada no status
    const averageRating = this.getAverageRatingValue();

    if (averageRating >= 4.5) {
      return 'premium';
    } else if (averageRating >= 4.0) {
      return 'experienced';
    } else {
      return '';
    }
  }

  getAverageRatingValue(): number {
    // Para cabeleireiros, o rating seria baseado nas avaliações dos clientes
    // Em uma implementação real, isso seria calculado baseado nas avaliações recebidas
    return 4.7; // Valor mockado baseado em boas avaliações dos clientes
  }
}

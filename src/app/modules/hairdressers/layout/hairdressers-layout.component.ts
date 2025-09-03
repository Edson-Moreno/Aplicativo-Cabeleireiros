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

        <div class="user-profile">
          <img class="avatar" src="assets/default-user-photo.png" alt="User" />
          <div class="user-info">
            <div class="user-name">Cabeleireiro</div>
            <button class="logout-btn" (click)="toggleSidebar()">Fechar</button>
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
}

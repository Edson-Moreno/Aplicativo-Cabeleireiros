import { Component, OnInit } from '@angular/core';
import { RouterModule } from '@angular/router';
import { CommonModule } from '@angular/common';
import { DataService } from '../../../shared/data.service';

@Component({
  selector: 'app-clients-layout',
  standalone: true,
  imports: [RouterModule, CommonModule],
  template: `
    <nav class="clients-navbar">
      <div class="nav-container">
        <!-- Logo e Brand -->
        <a href="/" class="nav-brand">
          <div class="nav-logo">
            <i class="fas fa-users"></i>
          </div>
          <div>
            <h1 class="nav-title">Área do Cliente</h1>
            <p class="nav-subtitle">Sistema de Gestão</p>
          </div>
        </a>

        <!-- User Menu -->
        <div class="nav-user">
          <div class="user-avatar">
            <span>C</span>
          </div>
          <div class="user-info">
            <span class="user-name">Cliente User</span>
            <span class="user-role">Cliente</span>
          </div>
        </div>
      </div>
    </nav>

    <div class="layout-container">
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

  constructor(private dataService: DataService) {}

  ngOnInit() {
    // Clients layout initialization
  }
}

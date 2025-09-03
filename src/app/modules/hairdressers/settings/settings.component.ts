import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DataService } from '../../../shared/data.service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-hairdressers-settings',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <section class="settings">
      <h2>{{ themeViewActive ? 'Tema e Personalização de Cores' : 'Configurações do Sistema' }}</h2>

      <!-- Novo Designer de Tema (UI moderna) -->
      <div *ngIf="themeViewActive" style="display:grid; grid-template-columns:1.2fr 1fr; gap:16px; align-items:start;">
        <!-- Pré-visualização -->
        <div style="background:#fff; border:1px solid #e5e7eb; border-radius:16px; overflow:hidden; box-shadow:0 10px 30px rgba(0,0,0,.06);">
          <!-- Barra Superior -->
          <div [style.background]="'linear-gradient(135deg,' + colors.navbarBgStart + ',' + colors.navbarBgEnd + ')'" [style.color]="colors.navbarText" style="height:56px; display:flex; align-items:center; justify-content:space-between; padding:0 14px;">
            <div style="display:flex; align-items:center; gap:10px; font-weight:700;">
              <span style="width:28px; height:28px; border-radius:6px; background:#fff; opacity:.9; display:inline-block;"></span>
              <span>Seu Salão</span>
            </div>
            <div style="display:flex; gap:10px; align-items:center;">
              <span style="width:10px; height:10px; border-radius:50%; background:#22c55e;"></span>
              <span style="width:28px; height:28px; border-radius:50%; background:#fff; opacity:.9; display:inline-block;"></span>
            </div>
          </div>
          <!-- Corpo -->
          <div style="display:grid; grid-template-columns:220px 1fr; min-height:340px;">
            <!-- Sidebar -->
            <div [style.background]="colors.sidebarBackground" [style.color]="colors.sidebarText" style="padding:14px; display:flex; flex-direction:column; gap:8px;">
              <div style="font-weight:700; opacity:.85; margin-bottom:6px;">Menu</div>
              <div style="height:38px; border-radius:10px; display:flex; align-items:center; gap:8px; padding:0 10px; background:rgba(255,255,255,.06);">
                <i class="fas fa-home"></i>
                <span>Dashboard</span>
              </div>
              <div [style.background]="colors.sidebarHover" style="height:38px; border-radius:10px; display:flex; align-items:center; gap:8px; padding:0 10px; color:#fff;">
                <i class="fas fa-palette"></i>
                <span>Tema & Cores</span>
              </div>
              <div style="height:38px; border-radius:10px; display:flex; align-items:center; gap:8px; padding:0 10px; background:rgba(255,255,255,.06);">
                <i class="fas fa-bell"></i>
                <span>Notificações</span>
              </div>
            </div>
            <!-- Conteúdo -->
            <div [style.background]="colors.appBackground" style="padding:16px;">
              <div [style.background]="colors.headerBg" [style.color]="colors.headerText" style="border-radius:12px; padding:12px 14px; font-weight:700; display:flex; justify-content:space-between; align-items:center; border:1px solid #e5e7eb;">
                <span>Bem-vindo(a)!</span>
                <span style="opacity:.8; font-weight:600;">Cabeçalho</span>
              </div>
              <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:12px; margin-top:12px;">
                <div [style.background]="colors.cardBackground" [style.color]="colors.cardText" style="border:1px solid #e5e7eb; border-radius:12px; padding:12px;">
                  <div style="font-weight:700; margin-bottom:6px;">Card Estatísticas</div>
                  <div style="font-size:13px; opacity:.8;">Este é um exemplo de card. O texto reflete suas cores.</div>
                  <button [style.background]="colors.primary" style="margin-top:10px; color:#fff; border:none; border-radius:8px; padding:8px 10px; font-weight:700; cursor:pointer;">Ação</button>
                </div>
                <div [style.background]="colors.cardBackground" [style.color]="colors.cardText" style="border:1px solid #e5e7eb; border-radius:12px; padding:12px;">
                  <div style="font-weight:700; margin-bottom:6px;">Card Relatório</div>
                  <div style="height:8px; border-radius:4px; background:linear-gradient(90deg, var(--primary-color,#3b82f6), #8b5cf6)"></div>
                  <div style="height:8px; margin-top:6px; border-radius:4px; background:linear-gradient(90deg, #10b981, #06b6d4)"></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Controlos -->
        <div style="display:grid; gap:12px;">
          <!-- Tema -->
          <div style="background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:12px; box-shadow:0 6px 18px rgba(0,0,0,.05);">
            <div style="display:flex; align-items:center; gap:8px; font-weight:700; color:#1e40af; margin-bottom:8px;">
              <i class="fas fa-moon"></i>
              Tema do Sistema
            </div>
            <div style="display:flex; gap:10px;">
              <label style="flex:1; border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;">
                <input type="radio" name="theme" [checked]="theme!=='dark'" (change)="theme='light'; applyTheme()" />
                <i class="fas fa-sun" style="color:#f59e0b"></i>
                <span>Claro</span>
              </label>
              <label style="flex:1; border:1px solid #e5e7eb; border-radius:10px; padding:8px 10px; display:flex; align-items:center; gap:8px; cursor:pointer;">
                <input type="radio" name="theme" [checked]="theme==='dark'" (change)="theme='dark'; applyTheme()" />
                <i class="fas fa-moon" style="color:#6366f1"></i>
                <span>Escuro</span>
              </label>
            </div>
          </div>

          <!-- Paleta principal -->
          <div style="background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:12px; box-shadow:0 6px 18px rgba(0,0,0,.05);">
            <div style="display:flex; align-items:center; gap:8px; font-weight:700; color:#1e40af; margin-bottom:8px;">
              <i class="fas fa-palette"></i>
              Cores Principais
            </div>
            <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:8px;">
              <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Primária</span>
                <input type="color" [(ngModel)]="colors.primary" />
              </label>
              <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Links</span>
                <input type="color" [(ngModel)]="colors.linkColor" />
              </label>
            </div>
          </div>

          <!-- Barra superior / Cabeçalho -->
          <div style="display:grid; grid-template-columns:1fr; gap:12px;">
            <div style="background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:12px; box-shadow:0 6px 18px rgba(0,0,0,.05);">
              <div style="display:flex; align-items:center; gap:8px; font-weight:700; color:#1e40af; margin-bottom:8px;">
                <i class="fas fa-window-maximize"></i>
                Barra Superior (gradiente)
              </div>
              <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:8px;">
                <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                  <span>Início</span>
                  <input type="color" [(ngModel)]="colors.navbarBgStart" />
                </label>
                <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                  <span>Fim</span>
                  <input type="color" [(ngModel)]="colors.navbarBgEnd" />
                </label>
                <label style="grid-column:1 / -1; display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                  <span>Texto</span>
                  <input type="color" [(ngModel)]="colors.navbarText" />
                </label>
              </div>
            </div>

            <div style="background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:12px; box-shadow:0 6px 18px rgba(0,0,0,.05);">
              <div style="display:flex; align-items:center; gap:8px; font-weight:700; color:#1e40af; margin-bottom:8px;">
                <i class="fas fa-heading"></i>
                Cabeçalho
              </div>
              <div style="display:grid; grid-template-columns:repeat(2,1fr); gap:8px;">
                <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                  <span>Fundo</span>
                  <input type="color" [(ngModel)]="colors.headerBg" />
                </label>
                <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                  <span>Texto</span>
                  <input type="color" [(ngModel)]="colors.headerText" />
                </label>
              </div>
            </div>
          </div>

          <!-- Sidebar / Cards -->
          <div style="background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:12px; box-shadow:0 6px 18px rgba(0,0,0,.05);">
            <div style="display:flex; align-items:center; gap:8px; font-weight:700; color:#1e40af; margin-bottom:8px;">
              <i class="fas fa-columns"></i>
              Barra Lateral e Cards
            </div>
            <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:8px;">
              <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Sidebar Fundo</span>
                <input type="color" [(ngModel)]="colors.sidebarBackground" />
              </label>
              <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Sidebar Texto</span>
                <input type="color" [(ngModel)]="colors.sidebarText" />
              </label>
              <label style="display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Sidebar Hover</span>
                <input type="color" [(ngModel)]="colors.sidebarHover" />
              </label>
              <label style="grid-column:1 / -1; display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Card Fundo</span>
                <input type="color" [(ngModel)]="colors.cardBackground" />
              </label>
              <label style="grid-column:1 / -1; display:flex; align-items:center; justify-content:space-between; gap:8px; border:1px solid #e5e7eb; border-radius:10px; padding:6px 8px;">
                <span>Card Texto</span>
                <input type="color" [(ngModel)]="colors.cardText" />
              </label>
            </div>
          </div>

          <!-- Ações -->
          <div style="display:flex; gap:10px; justify-content:flex-end;">
            <button (click)="applyColors(); applyTheme()" style="background:linear-gradient(135deg,#10b981,#059669); color:#fff; border:none; border-radius:10px; padding:10px 14px; font-weight:700; cursor:pointer;">
              <i class="fas fa-check"></i> Aplicar
            </button>
            <button (click)="saveSettings()" style="background:#fff; border:2px solid #e5e7eb; border-radius:10px; padding:10px 14px; font-weight:700; cursor:pointer;">
              <i class="fas fa-save"></i> Guardar
            </button>
            <button (click)="resetAllSettings()" style="background:linear-gradient(135deg,#ef4444,#dc2626); color:#fff; border:none; border-radius:10px; padding:10px 14px; font-weight:700; cursor:pointer;">
              <i class="fas fa-undo-alt"></i> Restaurar Tudo
            </button>
          </div>
        </div>
      </div>

      <!-- Personalização de Cores -->
      <fieldset class="color-customization" *ngIf="false">
        <legend>
          <i class="fas fa-palette"></i>
          Personalização de Cores
        </legend>
        <p class="description">Personalize as cores do seu painel de controle para combinar com sua identidade visual.</p>

        <div class="color-grid">
          <div class="color-group">
            <h4>Cores Principais</h4>
            <div class="color-inputs">
              <div class="color-input-item">
                <label for="primaryColor">Cor Principal:</label>
                <div class="color-picker-wrapper">
                  <input id="primaryColor" type="color" [(ngModel)]="colors.primary" name="primaryColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.primary"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="cardBackgroundColor">Fundo dos Cards:</label>
                <div class="color-picker-wrapper">
                  <input id="cardBackgroundColor" type="color" [(ngModel)]="colors.cardBackground" name="cardBackgroundColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.cardBackground"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="linkColor">Cor dos Links:</label>
                <div class="color-picker-wrapper">
                  <input id="linkColor" type="color" [(ngModel)]="colors.linkColor" name="linkColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.linkColor"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="color-group">
            <h4>Barra Lateral</h4>
            <div class="color-inputs">
              <div class="color-input-item">
                <label for="sidebarBackground">Fundo da Barra:</label>
                <div class="color-picker-wrapper">
                  <input id="sidebarBackground" type="color" [(ngModel)]="colors.sidebarBackground" name="sidebarBackground" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.sidebarBackground"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="sidebarText">Texto da Barra:</label>
                <div class="color-picker-wrapper">
                  <input id="sidebarText" type="color" [(ngModel)]="colors.sidebarText" name="sidebarText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.sidebarText"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="sidebarHover">Hover da Barra:</label>
                <div class="color-picker-wrapper">
                  <input id="sidebarHover" type="color" [(ngModel)]="colors.sidebarHover" name="sidebarHover" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.sidebarHover"></span>
                </div>
              </div>
            </div>
          </div>
        <div class="color-group">
            <h4>Barra Superior</h4>
            <div class="color-inputs">
              <div class="color-input-item">
                <label for="navbarBgStart">Gradiente Início:</label>
                <div class="color-picker-wrapper">
                  <input id="navbarBgStart" type="color" [(ngModel)]="colors.navbarBgStart" name="navbarBgStart" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.navbarBgStart"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="navbarBgEnd">Gradiente Fim:</label>
                <div class="color-picker-wrapper">
                  <input id="navbarBgEnd" type="color" [(ngModel)]="colors.navbarBgEnd" name="navbarBgEnd" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.navbarBgEnd"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="navbarText">Texto da Barra Superior:</label>
                <div class="color-picker-wrapper">
                  <input id="navbarText" type="color" [(ngModel)]="colors.navbarText" name="navbarText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.navbarText"></span>
                </div>
              </div>
            </div>
          </div>

          <div class="color-group">
            <h4>Cabeçalho e Conteúdo</h4>
            <div class="color-inputs">
              <div class="color-input-item">
                <label for="headerBg">Fundo do Cabeçalho:</label>
                <div class="color-picker-wrapper">
                  <input id="headerBg" type="color" [(ngModel)]="colors.headerBg" name="headerBg" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.headerBg"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="headerText">Texto do Cabeçalho:</label>
                <div class="color-picker-wrapper">
                  <input id="headerText" type="color" [(ngModel)]="colors.headerText" name="headerText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.headerText"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="appBackground">Fundo da Página:</label>
                <div class="color-picker-wrapper">
                  <input id="appBackground" type="color" [(ngModel)]="colors.appBackground" name="appBackground" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.appBackground"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="textColor">Texto Principal:</label>
                <div class="color-picker-wrapper">
                  <input id="textColor" type="color" [(ngModel)]="colors.textColor" name="textColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.textColor"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="cardText">Texto dos Cards:</label>
                <div class="color-picker-wrapper">
                  <input id="cardText" type="color" [(ngModel)]="colors.cardText" name="cardText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.cardText"></span>
                </div>
              </div>
            </div>
          </div>
        <div class="color-group">
            <h4>Estados e Gráficos</h4>
            <p class="description">Defina as cores base usadas em status (sucesso/aviso/erro/info) e nos gráficos.</p>
            <div class="color-inputs">
              <div class="color-input-item">
                <label for="successColor">Sucesso (borda/ícones/gráficos):</label>
                <div class="color-picker-wrapper">
                  <input id="successColor" type="color" [(ngModel)]="colors.successColor" name="successColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.successColor"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="successBg">Fundo Sucesso (badges/listas):</label>
                <div class="color-picker-wrapper">
                  <input id="successBg" type="color" [(ngModel)]="colors.successBg" name="successBg" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.successBg"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="successText">Texto Sucesso (badges):</label>
                <div class="color-picker-wrapper">
                  <input id="successText" type="color" [(ngModel)]="colors.successText" name="successText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.successText"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="warningColor">Aviso (borda/ícones/gráficos):</label>
                <div class="color-picker-wrapper">
                  <input id="warningColor" type="color" [(ngModel)]="colors.warningColor" name="warningColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.warningColor"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="warningBg">Fundo Aviso (badges/listas):</label>
                <div class="color-picker-wrapper">
                  <input id="warningBg" type="color" [(ngModel)]="colors.warningBg" name="warningBg" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.warningBg"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="warningText">Texto Aviso (badges):</label>
                <div class="color-picker-wrapper">
                  <input id="warningText" type="color" [(ngModel)]="colors.warningText" name="warningText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.warningText"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="dangerColor">Erro (borda/ícones/gráficos):</label>
                <div class="color-picker-wrapper">
                  <input id="dangerColor" type="color" [(ngModel)]="colors.dangerColor" name="dangerColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.dangerColor"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="dangerBg">Fundo Erro (badges/listas):</label>
                <div class="color-picker-wrapper">
                  <input id="dangerBg" type="color" [(ngModel)]="colors.dangerBg" name="dangerBg" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.dangerBg"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="dangerText">Texto Erro (badges):</label>
                <div class="color-picker-wrapper">
                  <input id="dangerText" type="color" [(ngModel)]="colors.dangerText" name="dangerText" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.dangerText"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="infoColor">Info (borda/ícones/gráficos):</label>
                <div class="color-picker-wrapper">
                  <input id="infoColor" type="color" [(ngModel)]="colors.infoColor" name="infoColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.infoColor"></span>
                </div>
              </div>
              <div class="color-input-item">
                <label for="infoBg">Fundo Info (badges/listas):</label>
                <div class="color-picker-wrapper">
                  <input id="infoBg" type="color" [(ngModel)]="colors.infoBg" name="infoBg" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.infoBg"></span>
                </div>
              </div>

              <div class="color-input-item">
                <label for="revenueColor">Receita (gráficos/bordas):</label>
                <div class="color-picker-wrapper">
                  <input id="revenueColor" type="color" [(ngModel)]="colors.revenueColor" name="revenueColor" (change)="applyColors()" />
                  <span class="color-preview" [style.background-color]="colors.revenueColor"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="color-actions">
          <button type="button" class="btn-reset" (click)="resetColors()">
            <i class="fas fa-undo"></i>
            Restaurar Padrões
          </button>
        </div>
      </fieldset>

      <!-- Tema do Sistema -->
      <fieldset class="theme-settings" *ngIf="false">
        <legend>
          <i class="fas fa-moon"></i>
          Tema do Sistema
        </legend>
        <p class="description">Escolha o tema visual que melhor se adapta ao seu ambiente de trabalho.</p>

        <div class="theme-selector">
          <div class="theme-card" [class.selected]="theme === 'light'" (click)="theme = 'light'; applyTheme()">
            <div class="theme-icon">
              <i class="fas fa-sun"></i>
            </div>
            <div class="theme-content">
              <h4>Tema Claro</h4>
              <p>Interface clara e iluminada</p>
            </div>
            <div class="theme-radio">
              <input type="radio" id="light" [(ngModel)]="theme" name="theme" value="light" />
              <label for="light"></label>
            </div>
          </div>

          <div class="theme-card" [class.selected]="theme === 'dark'" (click)="theme = 'dark'; applyTheme()">
            <div class="theme-icon">
              <i class="fas fa-moon"></i>
            </div>
            <div class="theme-content">
              <h4>Tema Escuro</h4>
              <p>Interface escura para ambientes com pouca luz</p>
            </div>
            <div class="theme-radio">
              <input type="radio" id="dark" [(ngModel)]="theme" name="theme" value="dark" />
              <label for="dark"></label>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Sons e Alertas -->
      <fieldset class="sound-settings" *ngIf="!themeViewActive">
        <legend>
          <i class="fas fa-volume-up"></i>
          Sons e Alertas
        </legend>
        <p class="description">Ative/desative sons e escolha os sons para notificações e novas mensagens.</p>

        <div class="sound-grid">
          <div class="sound-card">
            <div class="sound-title"><i class="fas fa-bell"></i> Notificações</div>
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="soundSettings.enableNotificationSound" name="enableNotificationSound" />
              <span class="checkmark"></span>
              Ativar som de notificações
            </label>
            <div class="input-row">
              <label>Som:</label>
              <select [(ngModel)]="soundSettings.notificationSoundChoice">
                <option value="system_beep">Beep (sistema)</option>
                <option value="glass">Glass Ping</option>
                <option value="pop">Pop</option>
                <option value="ding">Ding</option>
                <option value="bell">Bell</option>
                <option value="message">Message Tone</option>
                <option value="facebook">Facebook Pop</option>
              </select>
              <button type="button" class="btn-test" (click)="testNotificationSound()"><i class="fas fa-play"></i> Testar</button>
            </div>
          </div>

          <div class="sound-card">
            <div class="sound-title"><i class="fas fa-envelope"></i> Mensagens</div>
            <label class="checkbox-label">
              <input type="checkbox" [(ngModel)]="soundSettings.enableMessageSound" name="enableMessageSound" />
              <span class="checkmark"></span>
              Ativar som de novas mensagens
            </label>
            <div class="input-row">
              <label>Som:</label>
              <select [(ngModel)]="soundSettings.messageSoundChoice">
                <option value="system_beep">Beep (sistema)</option>
                <option value="glass">Glass Ping</option>
                <option value="pop">Pop</option>
                <option value="ding">Ding</option>
                <option value="bell">Bell</option>
                <option value="message">Message Tone</option>
                <option value="facebook">Facebook Pop</option>
              </select>
              <button type="button" class="btn-test" (click)="testMessageSound()"><i class="fas fa-play"></i> Testar</button>
            </div>
          </div>
        </div>

        <div class="volume-row">
          <label>Volume global:</label>
          <input type="range" min="0" max="1" step="0.01" [(ngModel)]="soundSettings.volume" />
          <span class="vol-val">{{ soundSettings.volume | number: '1.0-2' }}</span>
        </div>

        <small class="hint">Nota: ao escolher ficheiros locais, o som é válido apenas nesta sessão. Para persistir, use uma URL acessível.</small>
      </fieldset>

      <!-- Configurações de Notificações -->
      <fieldset class="notification-settings" *ngIf="!themeViewActive">
        <legend>
          <i class="fas fa-bell"></i>
          Configurações de Notificações
        </legend>
        <p class="description">Gerencie como e quando você recebe notificações do sistema.</p>

        <div class="notification-types">
          <div class="notification-type">
            <div class="type-header">
              <i class="fas fa-calendar-check"></i>
              <span>Agendamentos</span>
            </div>
            <div class="type-options">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="notificationSettings.appointments" name="appointments" />
                <span class="checkmark"></span>
                Novos agendamentos
              </label>
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="notificationSettings.appointmentReminders" name="appointmentReminders" />
                <span class="checkmark"></span>
                Lembretes de agendamento
              </label>
            </div>
          </div>

          <div class="notification-type">
            <div class="type-header">
              <i class="fas fa-users"></i>
              <span>Clientes</span>
            </div>
            <div class="type-options">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="notificationSettings.newClients" name="newClients" />
                <span class="checkmark"></span>
                Novos clientes
              </label>
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="notificationSettings.clientUpdates" name="clientUpdates" />
                <span class="checkmark"></span>
                Atualizações de clientes
              </label>
            </div>
          </div>

          <div class="notification-type">
            <div class="type-header">
              <i class="fas fa-exclamation-triangle"></i>
              <span>Sistema</span>
            </div>
            <div class="type-options">
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="notificationSettings.systemAlerts" name="systemAlerts" />
                <span class="checkmark"></span>
                Alertas do sistema
              </label>
              <label class="checkbox-label">
                <input type="checkbox" [(ngModel)]="notificationSettings.maintenance" name="maintenance" />
                <span class="checkmark"></span>
                Manutenção programada
              </label>
            </div>
          </div>
        </div>
      </fieldset>

      <!-- Ações -->
      <div class="settings-actions" *ngIf="!themeViewActive">
        <button type="button" class="btn-save" (click)="saveSettings()">
          <i class="fas fa-save"></i>
          Guardar
        </button>
        <button type="button" class="btn-reset-all" (click)="resetAllSettings()">
          <i class="fas fa-undo-alt"></i>
          Restaurar Tudo
        </button>
      </div>
    </section>
  `,
  styles: [`
    section.settings {
      max-width: 900px;
      margin: 0 auto;
      padding: 2rem;
      background: linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%);
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(37, 99, 235, 0.3);
      color: #1f2937;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
    }

    h2 {
      margin-bottom: 2rem;
      color: #1e40af;
      text-align: center;
      font-weight: 700;
      font-size: 2rem;
    }

    fieldset {
      border: none;
      border-radius: 12px;
      padding: 1.5rem 2rem;
      margin-bottom: 2rem;
      background: white;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
    }

    legend {
      font-weight: 700;
      color: #2563eb;
      padding: 0 0.5rem;
      font-size: 1.25rem;
      margin-bottom: 1rem;
      border-bottom: 2px solid #2563eb;
      display: inline-block;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    legend i {
      color: #2563eb;
      font-size: 1.25rem;
    }

    .description {
      color: #4b5563;
      font-size: 1rem;
      margin-bottom: 1.5rem;
      font-style: normal;
    }

    /* Color Customization Styles */
    .color-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 2rem;
      margin-bottom: 2rem;
    }

    .color-group h4 {
      margin: 0 0 1rem 0;
      color: #1e40af;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .color-inputs {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .color-input-item {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .color-input-item label {
      font-weight: 600;
      color: #374151;
      font-size: 0.9rem;
    }

    .color-picker-wrapper {
      display: flex;
      align-items: center;
      gap: 1rem;
    }

    .color-picker-wrapper input[type="color"] {
      width: 50px;
      height: 40px;
      border: 2px solid #e5e7eb;
      border-radius: 8px;
      cursor: pointer;
      transition: all 0.3s ease;
    }

    .color-picker-wrapper input[type="color"]:hover {
      border-color: #2563eb;
      transform: scale(1.05);
    }

    .color-preview {
      width: 30px;
      height: 30px;
      border-radius: 6px;
      border: 2px solid #e5e7eb;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .color-actions {
      display: flex;
      justify-content: center;
      margin-top: 1.5rem;
    }

    .btn-reset {
      background: linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%);
      color: #374151;
      font-weight: 600;
      padding: 0.75rem 1.5rem;
      border: 2px solid #d1d5db;
      border-radius: 12px;
      cursor: pointer;
      transition: all 0.3s ease;
      font-size: 1rem;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-reset:hover {
      background: linear-gradient(135deg, #e5e7eb 0%, #d1d5db 100%);
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgb(0 0 0 / 0.1);
    }

    /* Theme Settings Styles */
    .theme-selector {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1.5rem;
    }

    .theme-card {
      display: flex;
      align-items: center;
      padding: 1.5rem;
      border: 2px solid #e5e7eb;
      border-radius: 16px;
      background: white;
      cursor: pointer;
      transition: all 0.3s ease;
      position: relative;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
    }

    .theme-card:hover {
      border-color: #2563eb;
      transform: translateY(-2px);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.15);
    }

    .theme-card.selected {
      border-color: #2563eb;
      background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
      box-shadow: 0 8px 24px rgba(37, 99, 235, 0.2);
    }

    .theme-icon {
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #3b82f6 0%, #1e40af 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 1rem;
      color: white;
      font-size: 1.5rem;
      box-shadow: 0 4px 12px rgba(59, 130, 246, 0.3);
    }

    .theme-card.selected .theme-icon {
      background: linear-gradient(135deg, #1e40af 0%, #1e3a8a 100%);
    }

    .theme-content h4 {
      margin: 0 0 0.5rem 0;
      color: #1f2937;
      font-size: 1.1rem;
      font-weight: 700;
    }

    .theme-content p {
      margin: 0;
      color: #6b7280;
      font-size: 0.9rem;
    }

    .theme-radio {
      margin-left: auto;
    }

    .theme-radio input[type="radio"] {
      display: none;
    }

    .theme-radio label {
      width: 24px;
      height: 24px;
      border: 2px solid #d1d5db;
      border-radius: 50%;
      display: block;
      cursor: pointer;
      position: relative;
      transition: all 0.3s ease;
    }

    .theme-radio input[type="radio"]:checked + label {
      border-color: #2563eb;
      background: #2563eb;
    }

    .theme-radio input[type="radio"]:checked + label::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 8px;
      height: 8px;
      background: white;
      border-radius: 50%;
    }

    /* Sound Settings Styles */
    .sound-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 1rem; margin-bottom: 1rem; }
    .sound-card { border: 1px solid #e5e7eb; border-radius: 12px; padding: 1rem; background: #f9fafb; display: flex; flex-direction: column; gap: 0.5rem; }
    .sound-title { font-weight: 600; color: #1e40af; display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.25rem; }
    .input-row { display: flex; align-items: center; gap: 0.75rem; }
    .input-row input[type="url"], .input-row select { flex: 1; padding: 0.6rem 0.75rem; border: 1px solid #d1d5db; border-radius: 8px; }
    .file-row { display: flex; align-items: center; gap: 0.5rem; justify-content: space-between; }
    .file-label { display: inline-flex; align-items: center; gap: 0.5rem; cursor: pointer; background: #eef2ff; color: #1f2937; padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid #c7d2fe; }
    .file-label input[type="file"] { display: none; }
    .btn-test { background: linear-gradient(135deg, #3b82f6, #2563eb); color: #fff; border: none; border-radius: 8px; padding: 0.5rem 0.75rem; cursor: pointer; display: inline-flex; align-items: center; gap: 0.5rem; }
    .btn-test:hover { filter: brightness(0.95); }
    .volume-row { display: flex; align-items: center; gap: 0.75rem; margin-top: 0.5rem; }
    .volume-row input[type="range"] { flex: 1; }
    .vol-val { font-weight: 600; color: #374151; }
    .hint { color: #6b7280; display: block; margin-top: 0.25rem; }

    /* Report Settings Styles */
    .settings-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }

    .setting-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1rem;
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      background: #f9fafb;
      transition: all 0.3s ease;
    }

    .setting-item:hover {
      background: #f3f4f6;
      border-color: #2563eb;
    }

    .setting-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      color: #374151;
      font-weight: 600;
    }

    .setting-header i {
      color: #2563eb;
      font-size: 1.1rem;
    }

    .toggle {
      position: relative;
      display: inline-block;
      width: 50px;
      height: 24px;
      cursor: pointer;
    }

    .toggle input {
      opacity: 0;
      width: 0;
      height: 0;
    }

    .toggle-slider {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background-color: #ccc;
      border-radius: 24px;
      transition: 0.4s;
    }

    .toggle-slider:before {
      position: absolute;
      content: "";
      height: 18px;
      width: 18px;
      left: 3px;
      bottom: 3px;
      background-color: white;
      border-radius: 50%;
      transition: 0.4s;
    }

    .toggle input:checked + .toggle-slider {
      background-color: #2563eb;
    }

    .toggle input:checked + .toggle-slider:before {
      transform: translateX(26px);
    }

    .report-period, .export-format {
      margin-bottom: 1.5rem;
    }

    .report-period label, .export-format label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #374151;
    }

    .report-period select, .export-format select {
      width: 100%;
      padding: 0.75rem 1rem;
      border: 1px solid #d1d5db;
      border-radius: 12px;
      font-size: 1rem;
      transition: border-color 0.3s ease;
      background-color: #f9fafb;
      color: #1f2937;
    }

    .report-period select:focus, .export-format select:focus {
      border-color: #2563eb;
      outline: none;
      box-shadow: 0 0 0 3px rgb(37 99 235 / 0.2);
      background-color: white;
    }

    /* Notification Settings Styles */
    .notification-types {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }

    .notification-type {
      border: 1px solid #e5e7eb;
      border-radius: 12px;
      padding: 1.5rem;
      background: #f9fafb;
    }

    .type-header {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      margin-bottom: 1rem;
      color: #1e40af;
      font-weight: 600;
      font-size: 1.1rem;
    }

    .type-header i {
      color: #2563eb;
      font-size: 1.1rem;
    }

    .type-options {
      display: flex;
      flex-direction: column;
      gap: 0.75rem;
    }

    .checkbox-label {
      display: flex;
      align-items: center;
      gap: 0.75rem;
      cursor: pointer;
      font-size: 0.95rem;
      color: #374151;
    }

    .checkbox-label input[type="checkbox"] {
      display: none;
    }

    .checkmark {
      width: 20px;
      height: 20px;
      border: 2px solid #d1d5db;
      border-radius: 4px;
      position: relative;
      transition: all 0.3s ease;
    }

    .checkbox-label input[type="checkbox"]:checked + .checkmark {
      background: #2563eb;
      border-color: #2563eb;
    }

    .checkbox-label input[type="checkbox"]:checked + .checkmark::after {
      content: '✓';
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: white;
      font-size: 12px;
      font-weight: bold;
    }

    /* Actions Styles */
    .settings-actions {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
      margin-top: 2rem;
    }

    .btn-save {
      background: linear-gradient(135deg, #059669 0%, #047857 100%);
      box-shadow: 0 4px 12px rgba(5, 150, 105, 0.3);
      color: white;
      padding: 0.875rem 2rem;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 700;
      font-size: 1rem;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-save:hover {
      background: linear-gradient(135deg, #047857 0%, #065f46 100%);
      box-shadow: 0 8px 24px rgba(5, 150, 105, 0.5);
      transform: translateY(-2px);
    }

    .btn-preview {
      background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%);
      box-shadow: 0 4px 12px rgba(245, 158, 11, 0.3);
      color: white;
      padding: 0.875rem 2rem;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 700;
      font-size: 1rem;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-preview:hover {
      background: linear-gradient(135deg, #d97706 0%, #b45309 100%);
      box-shadow: 0 8px 24px rgba(245, 158, 11, 0.5);
      transform: translateY(-2px);
    }

    .btn-reset-all {
      background: linear-gradient(135deg, #ef4444 0%, #dc2626 100%);
      box-shadow: 0 4px 12px rgba(239, 68, 68, 0.3);
      color: white;
      padding: 0.875rem 2rem;
      border: none;
      border-radius: 12px;
      cursor: pointer;
      font-weight: 700;
      font-size: 1rem;
      transition: all 0.3s ease;
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
    }

    .btn-reset-all:hover {
      background: linear-gradient(135deg, #dc2626 0%, #b91c1c 100%);
      box-shadow: 0 8px 24px rgba(239, 68, 68, 0.5);
      transform: translateY(-2px);
    }

    /* Responsive Design */
    @media (max-width: 768px) {
      section.settings {
        padding: 1rem;
        max-width: 100%;
      }

      fieldset {
        padding: 1rem;
      }

      .color-grid {
        grid-template-columns: 1fr;
        gap: 1.5rem;
      }

      .theme-selector {
        grid-template-columns: 1fr;
        gap: 1rem;
      }

      .settings-grid {
        grid-template-columns: 1fr;
        gap: 0.75rem;
      }

      .settings-actions {
        flex-direction: column;
      }

      .btn-save, .btn-preview, .btn-reset-all {
        width: 100%;
        justify-content: center;
      }

      .theme-card {
        padding: 1rem;
      }

      .theme-icon {
        width: 50px;
        height: 50px;
        font-size: 1.25rem;
      }

      .color-picker-wrapper {
        flex-direction: column;
        gap: 0.5rem;
        align-items: flex-start;
      }

      .notification-types {
        gap: 1rem;
      }

      .type-options {
        gap: 0.5rem;
      }
    }
  `]
})
export class HairdressersSettingsComponent implements OnInit {
  colors = {
    primary: '#3b82f6',
    linkColor: '#3b82f6',
    textColor: '#1f2937',
    appBackground: '#f9fafb',
    cardBackground: '#e0e7ff',
    cardText: '#111827',
    sidebarBackground: '#1e293b',
    sidebarText: '#cbd5e1',
    sidebarHover: '#3b82f6',
    navbarBgStart: '#2c3e50',
    navbarBgEnd: '#34495e',
    navbarText: '#ffffff',
    headerBg: '#ffffff',
    headerText: '#2563eb',
    successColor: '#10b981',
    successBg: '#d1fae5',
    successText: '#065f46',
    warningColor: '#f59e0b',
    warningBg: '#fef3c7',
    warningText: '#92400e',
    dangerColor: '#ef4444',
    dangerBg: '#fee2e2',
    dangerText: '#991b1b',
    infoColor: '#3b82f6',
    infoBg: '#dbeafe',
    revenueColor: '#8b5cf6'
  };

  theme = 'light';

  reportSettings = {
    showCharts: true,
    showTables: true,
    showKPIs: true,
    autoRefresh: false,
    defaultPeriod: '30',
    exportFormat: 'pdf'
  };

  notificationSettings = {
    appointments: true,
    appointmentReminders: true,
    newClients: true,
    clientUpdates: false,
    systemAlerts: true,
    maintenance: false
  };

  soundSettings = {
    enableNotificationSound: true,
    enableMessageSound: true,
    notificationSoundChoice: 'system_beep',
    messageSoundChoice: 'system_beep',
    volume: 0.8
  };

  themeViewActive = false;

  constructor(private dataService: DataService, private route: ActivatedRoute) {}

  ngOnInit() {
    // Verificar se foi aberto no modo Tema/Cores
    this.route.queryParams.subscribe(params => {
      this.themeViewActive = (params && params['view'] === 'theme');
    });

    // Aplicar o tema atual quando o componente for inicializado
    this.applyTheme();
    this.loadSettings();

    // Sincronizar estado inicial com o serviço central (garante consistência noutros componentes)
    try {
      this.dataService.updateColorSettings({
        primary: this.colors.primary,
        cardBackground: this.colors.cardBackground,
        linkColor: this.colors.linkColor,
        sidebarBackground: this.colors.sidebarBackground,
        sidebarText: this.colors.sidebarText,
        sidebarHover: this.colors.sidebarHover,
        theme: this.theme
      });
    } catch {}
  }

  applyColors() {
    // Core and layout
    document.documentElement.style.setProperty('--primary-color', this.colors.primary);
    document.documentElement.style.setProperty('--link-color', this.colors.linkColor);
    document.documentElement.style.setProperty('--text-color', this.colors.textColor);
    document.documentElement.style.setProperty('--primary-bg-color', this.colors.appBackground);

    // Cards
    document.documentElement.style.setProperty('--card-background-color', this.colors.cardBackground);
    document.documentElement.style.setProperty('--card-text-color', this.colors.cardText);

    // Sidebar
    document.documentElement.style.setProperty('--sidebar-background-color', this.colors.sidebarBackground);
    document.documentElement.style.setProperty('--sidebar-text-color', this.colors.sidebarText);
    document.documentElement.style.setProperty('--sidebar-hover-color', this.colors.sidebarHover);

    // Navbar
    document.documentElement.style.setProperty('--navbar-bg-start', this.colors.navbarBgStart);
    document.documentElement.style.setProperty('--navbar-bg-end', this.colors.navbarBgEnd);
    document.documentElement.style.setProperty('--navbar-text-color', this.colors.navbarText);

    // Header
    document.documentElement.style.setProperty('--header-bg-color', this.colors.headerBg);
    document.documentElement.style.setProperty('--header-text-color', this.colors.headerText);

    // Status and charts
    document.documentElement.style.setProperty('--success-color', this.colors.successColor);
    document.documentElement.style.setProperty('--success-bg', this.colors.successBg);
    document.documentElement.style.setProperty('--success-text', this.colors.successText);
    document.documentElement.style.setProperty('--warning-color', this.colors.warningColor);
    document.documentElement.style.setProperty('--warning-bg', this.colors.warningBg);
    document.documentElement.style.setProperty('--warning-text', this.colors.warningText);
    document.documentElement.style.setProperty('--danger-color', this.colors.dangerColor);
    document.documentElement.style.setProperty('--danger-bg', this.colors.dangerBg);
    document.documentElement.style.setProperty('--danger-text', this.colors.dangerText);
    document.documentElement.style.setProperty('--info-color', this.colors.infoColor);
    document.documentElement.style.setProperty('--info-bg', this.colors.infoBg);
    document.documentElement.style.setProperty('--revenue-color', this.colors.revenueColor);

    // Sincronizar com o estado central e aplicar imediatamente onde for usado
    try {
      this.dataService.updateColorSettings({
        primary: this.colors.primary,
        cardBackground: this.colors.cardBackground,
        linkColor: this.colors.linkColor,
        sidebarBackground: this.colors.sidebarBackground,
        sidebarText: this.colors.sidebarText,
        sidebarHover: this.colors.sidebarHover,
        theme: this.theme
      });
      this.dataService.applyColorSettings();
    } catch {}
  }

  applyTheme() {
    if (this.theme === 'dark') {
      document.documentElement.classList.add('dark-theme');
      document.documentElement.classList.remove('light-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
      document.documentElement.classList.add('light-theme');
    }

    // Atualizar tema no serviço central (usado por outros componentes)
    try {
      this.dataService.updateColorSettings({ theme: this.theme });
      this.dataService.applyColorSettings();
    } catch {}

    // Persistir tema selecionado no armazenamento de configurações
    try {
      const current = this.dataService.getSettings() || {};
      const updated = { ...current, theme: this.theme };
      this.dataService.saveSettings(updated);
    } catch {}
  }

  resetColors() {
    this.colors = {
      primary: '#3b82f6',
      linkColor: '#3b82f6',
      textColor: '#1f2937',
      appBackground: '#f9fafb',
      cardBackground: '#e0e7ff',
      cardText: '#111827',
      sidebarBackground: '#1e293b',
      sidebarText: '#cbd5e1',
      sidebarHover: '#3b82f6',
      navbarBgStart: '#2c3e50',
      navbarBgEnd: '#34495e',
      navbarText: '#ffffff',
      headerBg: '#ffffff',
      headerText: '#2563eb',
      successColor: '#10b981',
      successBg: '#d1fae5',
      successText: '#065f46',
      warningColor: '#f59e0b',
      warningBg: '#fef3c7',
      warningText: '#92400e',
      dangerColor: '#ef4444',
      dangerBg: '#fee2e2',
      dangerText: '#991b1b',
      infoColor: '#3b82f6',
      infoBg: '#dbeafe',
      revenueColor: '#8b5cf6'
    };
    this.applyColors();
  }

  saveSettings() {
    const settings = {
      colors: this.colors,
      theme: this.theme,
      reportSettings: this.reportSettings,
      notificationSettings: this.notificationSettings,
      soundSettings: this.soundSettings
    };

    this.dataService.saveSettings(settings);
    alert('Configurações salvas com sucesso!');
  }

  loadSettings() {
    const settings = this.dataService.getSettings();
    if (settings) {
      this.colors = settings.colors || this.colors;
      this.theme = settings.theme || this.theme;
      this.reportSettings = settings.reportSettings || this.reportSettings;
      this.notificationSettings = settings.notificationSettings || this.notificationSettings;
      this.soundSettings = settings.soundSettings || this.soundSettings;
    }
  }

  previewSettings() {
    alert(`Visualização das configurações:\nTema: ${this.theme}\nCor Principal: ${this.colors.primary}\nGráficos: ${this.reportSettings.showCharts ? 'Ativado' : 'Desativado'}`);
  }

  resetAllSettings() {
    if (confirm('Tem certeza que deseja restaurar todas as configurações para os valores padrão?')) {
      this.resetColors();
      this.theme = 'light';
      this.applyTheme();

      this.reportSettings = {
        showCharts: true,
        showTables: true,
        showKPIs: true,
        autoRefresh: false,
        defaultPeriod: '30',
        exportFormat: 'pdf'
      };

      this.notificationSettings = {
        appointments: true,
        appointmentReminders: true,
        newClients: true,
        clientUpdates: false,
        systemAlerts: true,
        maintenance: false
      };

      this.saveSettings();
    }
  }

  private playCustomSound(url: string) {
    if (!url) return;
    try {
      const audio = new Audio(url);
      const vol = Math.max(0, Math.min(1, this.soundSettings.volume ?? 0.8));
      audio.volume = vol;
      audio.play().catch(() => {});
    } catch {}
  }

  private soundChoiceToUrl(kind: 'notification' | 'message', choice: string): string {
    switch (choice) {
      case 'glass': return 'https://actions.google.com/sounds/v1/notifications/glass_ping.ogg';
      case 'pop': return 'https://actions.google.com/sounds/v1/alarms/beep_short.ogg';
      case 'ding': return 'https://actions.google.com/sounds/v1/alarms/digital_watch_alarm_short.ogg';
      case 'bell': return 'https://actions.google.com/sounds/v1/alarms/alarm_clock.ogg';
      case 'message': return 'https://actions.google.com/sounds/v1/alarms/bugle_tune.ogg';
      case 'facebook': return 'https://assets.mixkit.co/sfx/download/mixkit-message-pop-alert-2354.wav';
      default: return '';
    }
  }

  testNotificationSound() {
    if (this.soundSettings.enableNotificationSound === false) return;
    const url = this.soundChoiceToUrl('notification', this.soundSettings.notificationSoundChoice);
    if (url) this.playCustomSound(url);
  }

  testMessageSound() {
    if (this.soundSettings.enableMessageSound === false) return;
    const url = this.soundChoiceToUrl('message', this.soundSettings.messageSoundChoice);
    if (url) this.playCustomSound(url);
  }
}

import { Component, OnInit, HostListener, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { DataService } from '../shared/data.service';
import { NotificationsComponent } from '../shared/notifications/notifications.component';
import { MessagesComponent } from '../shared/messages/messages.component';

@Component({
  selector: 'app-navigation',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule, NotificationsComponent, MessagesComponent],
  templateUrl: './navigation.html',
  styleUrls: ['./navigation.scss']
})
export class NavigationComponent implements OnInit {
  title = 'App Cabeleireiros';
  unreadCount = 0;
  showNotifications = false;
  unreadMessagesCount = 0;
  showMessages = false;

  showSettingsModal: boolean = false;
  showReportSettings: boolean = false;
  showColorSettings: boolean = false;

  // Local properties for two-way binding
  reportSettings: any = {};
  colorSettings: any = {};

  constructor(public dataService: DataService, private elementRef: ElementRef) {}

  ngOnInit(): void {
    this.dataService.notifications$.subscribe(notifications => {
      this.unreadCount = notifications.filter(n => !n.read).length;
    });

    // Initialize messages count from DataService
    this.dataService.messages$.subscribe(messages => {
      this.unreadMessagesCount = messages.reduce((total, message) => total + message.unreadCount, 0);
    });

    // Initialize local settings from DataService
    this.reportSettings = { ...this.dataService.getReportSettings() };
    this.colorSettings = { ...this.dataService.getColorSettings() };
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: Event): void {
    const target = event.target as HTMLElement;

    // Check if click is outside the navigation component
    if (!this.elementRef.nativeElement.contains(target)) {
      this.showNotifications = false;
      this.showMessages = false;
      this.showSettingsModal = false;
      this.showReportSettings = false;
      this.showColorSettings = false;
    }

    // Close dropdowns when clicking on other navigation buttons
    if (target.closest('.notification-btn') && !target.closest('.notifications-dropdown')) {
      this.showMessages = false;
      this.showSettingsModal = false;
    }

    if (target.closest('.message-btn') && !target.closest('.messages-dropdown')) {
      this.showNotifications = false;
      this.showSettingsModal = false;
    }

    if (target.closest('.settings-btn') && !target.closest('.settings-modal')) {
      this.showNotifications = false;
      this.showMessages = false;
    }
  }

  toggleSidebar(): void {
    this.dataService.toggleSidebar();
  }

  toggleNotifications(event: Event): void {
    event.stopPropagation();
    this.showNotifications = !this.showNotifications;
  }

  onNotificationAction(event: any): void {
    console.log('Notification action:', event);

    switch (event.type) {
      case 'navigate':
        this.navigateTo(event.target);
        break;
      case 'confirm':
      case 'reject':
      case 'feedback':
        // Handle special request actions - could show a toast or update UI
        console.log(`${event.type} action for notification:`, event.notification);
        break;
      default:
        console.log('Unknown notification action:', event);
    }

    this.showNotifications = false;
  }

  toggleMessages(event: Event): void {
    event.stopPropagation();
    this.showMessages = !this.showMessages;
  }

  onMessageAction(event: any): void {
    console.log('Message action:', event);

    switch (event.action) {
      case 'open-chat':
        this.navigateTo('messages');
        break;
      case 'view-all-messages':
        this.navigateTo('messages');
        break;
      case 'quick-reply-sent':
        // Handle quick reply sent - could show a toast
        console.log('Quick reply sent:', event);
        break;
      default:
        console.log('Unknown message action:', event);
    }

    this.showMessages = false;
  }

  toggleSettingsModal(event: Event): void {
    event.stopPropagation();
    this.showSettingsModal = !this.showSettingsModal;
    this.showReportSettings = false;
    this.showColorSettings = false;
  }

  showReportSettingsSection(): void {
    this.showReportSettings = true;
    this.showColorSettings = false;
  }

  showColorSettingsSection(): void {
    this.showColorSettings = true;
    this.showReportSettings = false;
  }

  applyColorSettings(): void {
    // Aplicar as configurações de cor
    this.dataService.updateColorSettings(this.colorSettings);
    this.dataService.applyColorSettings();
    alert('Configurações de cores aplicadas com sucesso!');
  }

  applyReportSettings(): void {
    // Aplicar as configurações de relatório
    this.dataService.updateReportSettings(this.reportSettings);
    alert('Configurações de relatórios aplicadas com sucesso!');
  }

  navigateTo(path: string): void {
    // Função para navegar para diferentes seções
    console.log(`Navegando para: ${path}`);
  }
}

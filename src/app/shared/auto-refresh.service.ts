import { Injectable } from '@angular/core';
import { ApiService } from '../core/services/api.service';
import { DataService } from './data.service';

@Injectable({
  providedIn: 'root'
})
export class AutoRefreshService {
  private refreshIntervals: Map<string, any> = new Map();
  private lastData: Map<string, any[]> = new Map();
  private eventSources: Map<string, EventSource> = new Map();
  private webSocketConnections: Map<string, WebSocket> = new Map();

  constructor(private apiService: ApiService, private dataService: DataService) {}

  /**
   * Inicia atualização automática para agendamentos
   * @param componentId Identificador único do componente
   * @param userType 'client' ou 'hairdresser'
   * @param userId ID do usuário
   * @param onDataChange Callback quando houver mudanças nos dados
   * @param intervalMs Intervalo em milissegundos (padrão: 3000ms para mais responsividade)
   */
  startAppointmentRefresh(
    componentId: string,
    userType: 'client' | 'hairdresser',
    userId: number,
    onDataChange: (newData: any[]) => void,
    intervalMs: number = 3000
  ) {
    // Para o refresh anterior se existir
    this.stopAppointmentRefresh(componentId);

    const refreshFunction = () => {
      // 🔒 VERIFICAÇÃO: Se há dados salvos no localStorage, NÃO sobrescreve
      const savedData = this.getSavedAppointmentsData();
      if (savedData && savedData.length > 0) {
        console.log('🔒 AutoRefresh: Dados salvos detectados, pulando atualização da API');
        return; // Não faz chamada da API se há dados salvos
      }

      const params = userType === 'client'
        ? { clientId: userId }
        : { hairdresserId: userId };

      this.apiService.getAppointments(params).subscribe({
        next: (response: any) => {
          if (response.success && response.data && Array.isArray(response.data)) {
            const newAppointments = response.data.map((app: any) => ({
              id: app.id,
              clientName: userType === 'client'
                ? (this.getClientProfile()?.name || 'Cliente User')
                : (app.client_name || 'Cliente'),
              service: app.service_type,
              date: new Date(app.scheduled_at).toISOString().split('T')[0],
              time: new Date(app.scheduled_at).toTimeString().slice(0, 5),
              price: app.price,
              status: app.status === 'scheduled' ? 'pending' : app.status,
              hairdresserId: app.hairdresser_id,
              hairdresserName: userType === 'hairdresser' ? 'Maria Cabeleireira' : 'Cabeleireiro',
              notes: app.notes,
              duration: app.duration_minutes,
              clientPhone: app.client_phone || ''
            }));

            // Verifica se houve mudanças
            const lastData = this.lastData.get(componentId);
            if (this.hasDataChanged(lastData, newAppointments)) {
              this.lastData.set(componentId, [...newAppointments]);
              onDataChange(newAppointments);

              // Mostra notificação de atualização
              this.showUpdateNotification();
            } else if (!lastData) {
              // Primeira carga de dados
              this.lastData.set(componentId, [...newAppointments]);
              onDataChange(newAppointments);
            }
          }
        },
        error: (error: any) => {
          console.error('Erro ao atualizar agendamentos via API:', error);
          // Fallback to mock data
          this.loadMockAppointments(componentId, userType, userId, onDataChange);
        }
      });
    };

    // Executa imediatamente
    refreshFunction();

    // Configura intervalo
    const interval = setInterval(refreshFunction, intervalMs);
    this.refreshIntervals.set(componentId, interval);
  }

  /**
   * Para a atualização automática
   * @param componentId Identificador único do componente
   */
  stopAppointmentRefresh(componentId: string) {
    const interval = this.refreshIntervals.get(componentId);
    if (interval) {
      clearInterval(interval);
      this.refreshIntervals.delete(componentId);
      this.lastData.delete(componentId);
    }
  }

  /**
   * Para todas as atualizações automáticas
   */
  stopAllRefreshes() {
    this.refreshIntervals.forEach((interval, componentId) => {
      clearInterval(interval);
    });
    this.refreshIntervals.clear();
    this.lastData.clear();
  }

  private hasDataChanged(oldData: any[] | undefined, newData: any[]): boolean {
    if (!oldData) return true;
    if (oldData.length !== newData.length) return true;

    // Verifica mudanças de status
    for (const newApp of newData) {
      const oldApp = oldData.find(app => app.id === newApp.id);
      if (oldApp && oldApp.status !== newApp.status) {
        return true;
      }
    }

    return false;
  }

  private getClientProfile(): any {
    const profileStr = localStorage.getItem('clientProfile');
    if (profileStr) {
      try {
        return JSON.parse(profileStr);
      } catch (e) {
        return null;
      }
    }
    return null;
  }

  // 🔒 Método para verificar dados salvos no localStorage
  private getSavedAppointmentsData(): any[] | null {
    try {
      const saved = localStorage.getItem('hairdresser-appointments');
      if (saved) {
        const parsedData = JSON.parse(saved);
        console.log('🔒 AutoRefresh: Dados salvos encontrados:', parsedData.length, 'itens');
        return parsedData;
      }
    } catch (error) {
      console.error('❌ AutoRefresh: Erro ao verificar dados salvos:', error);
    }
    return null;
  }

  private showUpdateNotification() {
    // Remove notificações anteriores
    const existingNotifications = document.querySelectorAll('.auto-refresh-notification');
    existingNotifications.forEach(notification => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    });

    // Cria nova notificação
    const notification = document.createElement('div');
    notification.className = 'auto-refresh-notification';
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-sync-alt"></i>
        <span>Agendamentos atualizados automaticamente</span>
      </div>
    `;

    // Estilos da notificação
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #10b981 0%, #059669 100%);
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: slideInRight 0.3s ease-out;
      border: 1px solid rgba(255, 255, 255, 0.2);
    `;

    // Adiciona estilos de animação
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      .auto-refresh-notification .notification-content {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .auto-refresh-notification i {
        animation: spin 2s linear infinite;
      }
      @keyframes spin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove após 4 segundos
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 300);
      }
    }, 4000);
  }

  private loadMockAppointments(
    componentId: string,
    userType: 'client' | 'hairdresser',
    userId: number,
    onDataChange: (newData: any[]) => void
  ) {
    let mockAppointments: any[] = [];

    if (userType === 'client') {
      // Get current client name from profile
      const clientProfile = this.getClientProfile();
      const clientName = clientProfile?.name || 'Cliente User';

      // Filter appointments for current client and update client names
      mockAppointments = this.dataService.getAppointments()
        .filter((app: any) => {
          // For client view, show all appointments that would belong to this client
          return true; // For now, show all appointments but update the client name
        })
        .map((app: any) => ({
          ...app,
          clientName: clientName // Use the actual client name from profile
        }));
    } else {
      // For hairdresser view
      mockAppointments = this.dataService.getAppointments()
        .filter((app: any) => app.hairdresserId === userId);
    }

    // Sort by most recent first
    mockAppointments = mockAppointments.sort((a: any, b: any) => {
      const dateA = new Date(`${a.date}T${a.time}`);
      const dateB = new Date(`${b.date}T${b.time}`);
      return dateB.getTime() - dateA.getTime();
    });

    // Check if data has changed
    const lastData = this.lastData.get(componentId);
    if (this.hasDataChanged(lastData, mockAppointments)) {
      this.lastData.set(componentId, [...mockAppointments]);
      onDataChange(mockAppointments);
      this.showUpdateNotification();
    } else if (!lastData) {
      // First load
      this.lastData.set(componentId, [...mockAppointments]);
      onDataChange(mockAppointments);
    }
  }

  /**
   * Inicia atualização em tempo real usando WebSocket
   * @param componentId Identificador único do componente
   * @param userType 'client' ou 'hairdresser'
   * @param userId ID do usuário
   * @param onDataChange Callback quando houver mudanças nos dados
   */
  startRealTimeAppointmentRefresh(
    componentId: string,
    userType: 'client' | 'hairdresser',
    userId: number,
    onDataChange: (newData: any[]) => void
  ) {
    // Para conexões anteriores
    this.stopRealTimeAppointmentRefresh(componentId);

    // 🔒 VERIFICAÇÃO: Se há dados salvos, não inicia conexões em tempo real
    const savedData = this.getSavedAppointmentsData();
    if (savedData && savedData.length > 0) {
      console.log('🔒 RealTime: Dados salvos detectados, pulando conexões em tempo real');
      return; // Não inicia conexões se há dados salvos
    }

    // Tenta WebSocket primeiro, depois SSE, depois polling
    this.tryWebSocketConnection(componentId, userType, userId, onDataChange)
      .catch(() => {
        return this.trySSEConnection(componentId, userType, userId, onDataChange);
      })
      .catch(() => {
        // Fallback para polling melhorado
        console.log('WebSocket/SSE não disponível, usando polling melhorado');
        this.startAppointmentRefresh(componentId, userType, userId, onDataChange, 2000);
      });
  }

  /**
   * Para atualização em tempo real
   * @param componentId Identificador único do componente
   */
  stopRealTimeAppointmentRefresh(componentId: string) {
    // Para WebSocket
    const ws = this.webSocketConnections.get(componentId);
    if (ws) {
      ws.close();
      this.webSocketConnections.delete(componentId);
    }

    // Para SSE
    const es = this.eventSources.get(componentId);
    if (es) {
      es.close();
      this.eventSources.delete(componentId);
    }

    // Para polling
    this.stopAppointmentRefresh(componentId);
  }

  private async tryWebSocketConnection(
    componentId: string,
    userType: 'client' | 'hairdresser',
    userId: number,
    onDataChange: (newData: any[]) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const wsUrl = `ws://localhost:3333/ws/appointments?userType=${userType}&userId=${userId}`;
        const ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          console.log('WebSocket conectado para atualizações em tempo real');
          this.webSocketConnections.set(componentId, ws);
          resolve();
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'appointments_update') {
              this.handleRealTimeUpdate(componentId, data.appointments, onDataChange);
            }
          } catch (e) {
            console.error('Erro ao processar mensagem WebSocket:', e);
          }
        };

        ws.onerror = (error) => {
          console.error('Erro WebSocket:', error);
          reject(error);
        };

        ws.onclose = () => {
          console.log('WebSocket desconectado');
          this.webSocketConnections.delete(componentId);
        };

        // Timeout para conexão
        setTimeout(() => {
          if (ws.readyState !== WebSocket.OPEN) {
            ws.close();
            reject(new Error('WebSocket timeout'));
          }
        }, 5000);

      } catch (error) {
        reject(error);
      }
    });
  }

  private async trySSEConnection(
    componentId: string,
    userType: 'client' | 'hairdresser',
    userId: number,
    onDataChange: (newData: any[]) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        const sseUrl = `http://localhost:3333/sse/appointments?userType=${userType}&userId=${userId}`;
        const eventSource = new EventSource(sseUrl);

        eventSource.onopen = () => {
          console.log('Server-Sent Events conectado para atualizações em tempo real');
          this.eventSources.set(componentId, eventSource);
          resolve();
        };

        eventSource.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            if (data.type === 'appointments_update') {
              this.handleRealTimeUpdate(componentId, data.appointments, onDataChange);
            }
          } catch (e) {
            console.error('Erro ao processar mensagem SSE:', e);
          }
        };

        eventSource.onerror = (error) => {
          console.error('Erro SSE:', error);
          eventSource.close();
          reject(error);
        };

        // Timeout para conexão
        setTimeout(() => {
          if (eventSource.readyState !== EventSource.OPEN) {
            eventSource.close();
            reject(new Error('SSE timeout'));
          }
        }, 5000);

      } catch (error) {
        reject(error);
      }
    });
  }

  private handleRealTimeUpdate(
    componentId: string,
    newAppointments: any[],
    onDataChange: (newData: any[]) => void
  ) {
    // Processa os dados recebidos
    const processedAppointments = newAppointments.map((app: any) => ({
      id: app.id,
      clientName: app.client_name || 'Cliente',
      service: app.service_type,
      date: new Date(app.scheduled_at).toISOString().split('T')[0],
      time: new Date(app.scheduled_at).toTimeString().slice(0, 5),
      price: app.price,
      status: app.status === 'scheduled' ? 'pending' : app.status,
      hairdresserId: app.hairdresser_id,
      hairdresserName: 'Maria Cabeleireira',
      notes: app.notes,
      duration: app.duration_minutes,
      clientPhone: app.client_phone || ''
    }));

    // Verifica se houve mudanças
    const lastData = this.lastData.get(componentId);
    if (this.hasDataChanged(lastData, processedAppointments)) {
      this.lastData.set(componentId, [...processedAppointments]);
      onDataChange(processedAppointments);
      this.showRealTimeNotification();
    } else if (!lastData) {
      // Primeira carga de dados
      this.lastData.set(componentId, [...processedAppointments]);
      onDataChange(processedAppointments);
    }
  }

  private showRealTimeNotification() {
    // Remove notificações anteriores
    const existingNotifications = document.querySelectorAll('.real-time-notification');
    existingNotifications.forEach(notification => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    });

    // Cria nova notificação
    const notification = document.createElement('div');
    notification.className = 'real-time-notification';
    notification.innerHTML = `
      <div class="notification-content">
        <i class="fas fa-bolt"></i>
        <span>Atualização em tempo real!</span>
      </div>
    `;

    // Estilos da notificação
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
      color: white;
      padding: 12px 20px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
      z-index: 10000;
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      font-size: 14px;
      display: flex;
      align-items: center;
      gap: 8px;
      animation: slideInRight 0.3s ease-out;
      border: 1px solid rgba(255, 255, 255, 0.2);
    `;

    // Adiciona estilos de animação
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideInRight {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      .real-time-notification .notification-content {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .real-time-notification i {
        animation: pulse 1s ease-in-out infinite;
      }
      @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.1); }
      }
    `;
    document.head.appendChild(style);

    document.body.appendChild(notification);

    // Remove após 3 segundos
    setTimeout(() => {
      if (notification.parentNode) {
        notification.style.animation = 'slideOutRight 0.3s ease-in';
        setTimeout(() => {
          if (notification.parentNode) {
            notification.parentNode.removeChild(notification);
          }
        }, 300);
      }
    }, 3000);
  }

  /**
   * Para todas as conexões em tempo real
   */
  stopAllRealTimeConnections() {
    // Para WebSockets
    this.webSocketConnections.forEach((ws, componentId) => {
      ws.close();
    });
    this.webSocketConnections.clear();

    // Para SSE
    this.eventSources.forEach((es, componentId) => {
      es.close();
    });
    this.eventSources.clear();

    // Para polling
    this.stopAllRefreshes();
  }
}
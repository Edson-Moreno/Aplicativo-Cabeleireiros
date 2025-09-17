/**
 * Exemplo de como implementar atualização automática no componente do cabeleireiro
 *
 * Para implementar no componente de agendamentos do cabeleireiro, siga estes passos:
 *
 * 1. Importe o AutoRefreshService no componente:
 *    import { AutoRefreshService } from '../../../shared/auto-refresh.service';
 *
 * 2. Injete o serviço no construtor:
 *    constructor(
 *      private dataService: DataService,
 *      private apiService: ApiService,
 *      private route: ActivatedRoute,
 *      private autoRefreshService: AutoRefreshService
 *    ) {}
 *
 * 3. No ngOnInit, inicie o auto-refresh:
 *    ngOnInit() {
 *      this.loadAppointments();
 *      const hairstyles = this.dataService.getHairstyles();
 *      hairstyles.forEach(h => this.hairstylesMap.set(h.name, h));
 *
 *      // Iniciar auto-refresh para agendamentos do cabeleireiro
 *      this.autoRefreshService.startAppointmentRefresh(
 *        'hairdresser-appointments', // ID único do componente
 *        'hairdresser',              // Tipo de usuário
 *        1,                          // ID do cabeleireiro
 *        (newAppointments) => {
 *          // Callback quando houver mudanças
 *          this.appointments = newAppointments;
 *          this.filteredAppointments = [...this.appointments];
 *          // this.filterAppointments(); // Se necessário
 *        },
 *        5000 // Atualizar a cada 5 segundos
 *      );
 *    }
 *
 * 4. No ngOnDestroy, pare o auto-refresh:
 *    ngOnDestroy() {
 *      this.autoRefreshService.stopAppointmentRefresh('hairdresser-appointments');
 *    }
 *
 * 5. Remova qualquer código antigo de auto-refresh manual
 *
 * O AutoRefreshService irá:
 * - Verificar mudanças nos agendamentos a cada 5 segundos
 * - Detectar novos agendamentos ou mudanças de status
 * - Mostrar notificações visuais quando houver atualizações
 * - Atualizar automaticamente a lista de agendamentos
 */

export const HAIRDRESSER_AUTO_REFRESH_EXAMPLE = `
Exemplo de implementação completa:

import { Component, OnInit, OnDestroy } from '@angular/core';
import { AutoRefreshService } from '../../../shared/auto-refresh.service';
// ... outros imports

@Component({
  selector: 'app-hairdressers-appointments',
  // ... template e styles
})
export class HairdressersAppointmentsComponent implements OnInit, OnDestroy {
  // ... propriedades existentes

  constructor(
    private dataService: DataService,
    private apiService: ApiService,
    private route: ActivatedRoute,
    private autoRefreshService: AutoRefreshService
  ) {}

  ngOnInit() {
    this.loadAppointments();
    const hairstyles = this.dataService.getHairstyles();
    hairstyles.forEach(h => this.hairstylesMap.set(h.name, h));

    // Iniciar auto-refresh
    this.autoRefreshService.startAppointmentRefresh(
      'hairdresser-appointments',
      'hairdresser',
      1, // ID do cabeleireiro atual
      (newAppointments) => {
        this.appointments = newAppointments;
        this.filteredAppointments = [...this.appointments];
        // Atualizar filtros se necessário
      },
      5000
    );
  }

  ngOnDestroy() {
    this.autoRefreshService.stopAppointmentRefresh('hairdresser-appointments');
  }

  // ... resto do código do componente
}
`;
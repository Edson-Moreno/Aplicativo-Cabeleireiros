import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.html',
  styleUrls: ['./dashboard.scss']
})
export class DashboardComponent {
  title = 'Painel Administrativo';
  
  // Dados de exemplo para gráficos
  hairdressersData = [
    { name: 'João Silva', completed: 15, pending: 3, totalEarnings: 750 },
    { name: 'Maria Santos', completed: 22, pending: 5, totalEarnings: 1100 },
    { name: 'Pedro Costa', completed: 8, pending: 2, totalEarnings: 400 },
    { name: 'Ana Oliveira', completed: 18, pending: 4, totalEarnings: 900 }
  ];

  appointmentsData = {
    completed: 63,
    pending: 14,
    cancelled: 7,
    total: 84
  };

  earningsData = {
    today: 850,
    week: 3150,
    month: 12500
  };

  // Funções para o admin
  createHairdresserProfile() {
    alert('Criando perfil de cabeleireiro...');
  }
  
  viewAllAppointments() {
    alert('Visualizando todas as marcações...');
  }
  
  viewPendingAppointments() {
    alert('Visualizando marcações pendentes...');
  }
  
  changeInterfaceColor() {
    alert('Alterando cores da interface...');
  }

  // Funções para gerenciar cabeleireiros
  editHairdresser(hairdresser: any) {
    alert(`Editando perfil de ${hairdresser.name}...`);
  }

  deleteHairdresser(hairdresser: any) {
    if(confirm(`Tem certeza que deseja excluir o perfil de ${hairdresser.name}?`)) {
      alert(`Perfil de ${hairdresser.name} excluído com sucesso!`);
    }
  }

  viewHairdresserDetails(hairdresser: any) {
    alert(`Visualizando detalhes de ${hairdresser.name}...`);
  }

  // Funções para relatórios
  generateDailyReport() {
    alert('Gerando relatório diário...');
  }

  generateWeeklyReport() {
    alert('Gerando relatório semanal...');
  }

  generateMonthlyReport() {
    alert('Gerando relatório mensal...');
  }
}

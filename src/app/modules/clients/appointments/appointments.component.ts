import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './appointments.html',
  styleUrls: ['./appointments.scss']
})
export class AppointmentsComponent {
  title = 'Agendamentos dos Clientes';
  
  // Funções para gerenciar agendamentos
  bookAppointment() {
    alert('Agendando horário...');
  }
  
  viewPrices() {
    alert('Visualizando preços...');
  }
  
  requestTimeSlot() {
    alert('Solicitando horário...');
  }
}

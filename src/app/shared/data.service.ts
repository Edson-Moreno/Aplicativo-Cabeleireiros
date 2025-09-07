import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class DataService {
  // Dados de agendamentos - Dados mais realistas e atuais para testar "Meus Agendamentos"
  private appointmentsSubject = new BehaviorSubject<any[]>([
    // === AGENDAMENTOS ATIVOS (CONFIRMED) ===
    // Hoje - 7 de setembro de 2025
    {
      id: 'app-001',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Corte Moderno',
      date: '2025-09-07',
      time: '10:00',
      price: 220,
      status: 'confirmed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Cliente prefere corte mais curto nas laterais',
      duration: 40,
      createdAt: '2025-09-05T14:30:00'
    },
    {
      id: 'app-002',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Barba Completa',
      date: '2025-09-07',
      time: '14:30',
      price: 180,
      status: 'confirmed',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist',
      notes: 'Barba com design navalhado',
      duration: 30,
      createdAt: '2025-09-06T09:15:00'
    },

    // Amanhã - 8 de setembro de 2025
    {
      id: 'app-003',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Coloração + Corte',
      date: '2025-09-08',
      time: '09:30',
      price: 650,
      status: 'confirmed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Coloração castanha clara, corte médio',
      duration: 150,
      createdAt: '2025-09-04T16:20:00'
    },

    // Próximos dias
    {
      id: 'app-004',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Tratamento Capilar',
      date: '2025-09-10',
      time: '11:00',
      price: 400,
      status: 'confirmed',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist',
      notes: 'Tratamento reconstrutor para cabelos danificados',
      duration: 75,
      createdAt: '2025-09-03T11:45:00'
    },
    {
      id: 'app-005',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Penteado para Evento',
      date: '2025-09-12',
      time: '15:00',
      price: 300,
      status: 'confirmed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Penteado elegante para casamento',
      duration: 60,
      createdAt: '2025-09-01T13:10:00'
    },

    // === AGENDAMENTOS PENDENTES ===
    {
      id: 'app-006',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Reflexos',
      date: '2025-09-15',
      time: '10:30',
      price: 350,
      status: 'pending',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist',
      notes: 'Reflexos californianos',
      duration: 90,
      createdAt: '2025-09-06T08:30:00'
    },
    {
      id: 'app-007',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Corte Executivo',
      date: '2025-09-18',
      time: '16:00',
      price: 250,
      status: 'pending',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Corte profissional para reunião importante',
      duration: 45,
      createdAt: '2025-09-05T17:45:00'
    },

    // === AGENDAMENTOS COMPLETADOS (HISTÓRICO) ===
    // Semana passada
    {
      id: 'app-008',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Corte + Escova',
      date: '2025-08-31',
      time: '14:00',
      price: 320,
      status: 'completed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Corte médio com escova profissional',
      duration: 75,
      createdAt: '2025-08-29T10:20:00',
      completedAt: '2025-08-31T15:15:00'
    },
    {
      id: 'app-009',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Barba + Bigode',
      date: '2025-09-01',
      time: '11:30',
      price: 160,
      status: 'completed',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist',
      notes: 'Barba aparada e bigode desenhado',
      duration: 25,
      createdAt: '2025-08-30T15:40:00',
      completedAt: '2025-09-01T12:05:00'
    },
    {
      id: 'app-010',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Hidratação Capilar',
      date: '2025-09-03',
      time: '16:30',
      price: 200,
      status: 'completed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Hidratação profunda para cabelos secos',
      duration: 60,
      createdAt: '2025-09-01T09:15:00',
      completedAt: '2025-09-03T17:45:00'
    },
    {
      id: 'app-011',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Tranças Africanas',
      date: '2025-09-05',
      time: '13:00',
      price: 500,
      status: 'completed',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist',
      notes: 'Tranças africanas médias',
      duration: 120,
      createdAt: '2025-09-03T11:30:00',
      completedAt: '2025-09-05T15:00:00'
    },

    // === AGENDAMENTOS CANCELADOS ===
    {
      id: 'app-012',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Alisamento Brasileiro',
      date: '2025-09-02',
      time: '10:00',
      price: 800,
      status: 'cancelled',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber',
      notes: 'Cancelado por motivo pessoal',
      duration: 180,
      createdAt: '2025-08-28T14:20:00',
      cancelledAt: '2025-09-01T09:30:00'
    },
    {
      id: 'app-013',
      clientName: 'Fred Centeio',
      clientEmail: 'fred.centeio@example.com',
      service: 'Penteado Noiva',
      date: '2025-09-06',
      time: '12:00',
      price: 800,
      status: 'cancelled',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist',
      notes: 'Evento cancelado',
      duration: 120,
      createdAt: '2025-08-25T16:45:00',
      cancelledAt: '2025-09-04T11:15:00'
    },

    // === AGENDAMENTOS COM OUTROS CLIENTES (PARA COMPLETAR OS DADOS) ===
    {
      clientName: 'Maria Silva',
      service: 'Corte e Escova',
      date: '2025-09-07',
      time: '09:00',
      price: 350,
      status: 'confirmed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber'
    },
    {
      clientName: 'João Santos',
      service: 'Barba Completa',
      date: '2025-09-07',
      time: '11:30',
      price: 180,
      status: 'confirmed',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist'
    },
    {
      clientName: 'Ana Costa',
      service: 'Tranças Africanas',
      date: '2025-09-07',
      time: '15:00',
      price: 500,
      status: 'completed',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber'
    },
    {
      clientName: 'Pedro Rodrigues',
      service: 'Corte + Escova',
      date: '2025-09-08',
      time: '10:00',
      price: 320,
      status: 'confirmed',
      hairdresserId: 'hd-2',
      hairdresserName: 'Luisa Stylist'
    },
    {
      clientName: 'Carla Mendes',
      service: 'Penteado para Evento',
      date: '2025-09-09',
      time: '16:00',
      price: 300,
      status: 'pending',
      hairdresserId: 'hd-1',
      hairdresserName: 'Carlos Barber'
    }
  ]);
  appointments$ = this.appointmentsSubject.asObservable();

  // New methods for reports used in ReportsComponent
  getReports(reportType: string, filters: any) {
    const reportData = this.generateRealReportData(reportType, filters);
    return new BehaviorSubject(reportData).asObservable();
  }

  getComparisonData(comparisonPeriod: string, reportType: string = 'monthly') {
    const currentAppointments = this.appointmentsSubject.value;
    const currentStats = this.calculateAppointmentStats(currentAppointments);
    const currentRevenueStats = this.calculateRevenueStats(currentAppointments);

    // Calculate comparison based on period
    let comparisonAppointments = 0;
    let comparisonCompletion = 0;
    let comparisonRevenue = 0;

    const now = new Date();
    let comparisonDate: Date;

    switch (comparisonPeriod) {
      case 'previous':
        comparisonDate = new Date(now);
        if (reportType === 'daily') {
          comparisonDate.setDate(now.getDate() - 1);
        } else if (reportType === 'weekly') {
          comparisonDate.setDate(now.getDate() - 7);
        } else if (reportType === 'monthly') {
          comparisonDate.setMonth(now.getMonth() - 1);
        }
        break;
      case 'same-last-year':
        comparisonDate = new Date(now);
        comparisonDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        comparisonDate = now;
    }

    // Filter appointments for comparison period
    const comparisonAppointmentsFiltered = currentAppointments.filter((app: any) => {
      const appDate = new Date(app.date);
      return appDate <= comparisonDate;
    });

    if (comparisonAppointmentsFiltered.length > 0) {
      const comparisonStats = this.calculateAppointmentStats(comparisonAppointmentsFiltered);
      const comparisonRevenueStats = this.calculateRevenueStats(comparisonAppointmentsFiltered);
      comparisonAppointments = Math.round(((currentStats.total - comparisonStats.total) / Math.max(comparisonStats.total, 1)) * 100);
      comparisonCompletion = Math.round(((currentStats.completed - comparisonStats.completed) / Math.max(comparisonStats.completed, 1)) * 100);
      comparisonRevenue = Math.round(((currentRevenueStats.totalRevenue - comparisonRevenueStats.totalRevenue) / Math.max(comparisonRevenueStats.totalRevenue, 1)) * 100);
    }

    return new BehaviorSubject({
      appointments: comparisonAppointments,
      completion: comparisonCompletion,
      revenue: comparisonRevenue
    }).asObservable();
  }

  generateReport(reportType: string, filters: any) {
    const report = this.generateDetailedReport(reportType, filters);
    return new BehaviorSubject(report).asObservable();
  }

  scheduleReport(scheduleDetails: any) {
    // Store scheduled report in localStorage for persistence
    const scheduledReports = JSON.parse(localStorage.getItem('scheduledReports') || '[]');
    const newSchedule = {
      id: Date.now(),
      ...scheduleDetails,
      createdAt: new Date(),
      isActive: true
    };
    scheduledReports.push(newSchedule);
    localStorage.setItem('scheduledReports', JSON.stringify(scheduledReports));

    console.log('Report scheduled:', newSchedule);
    return new BehaviorSubject({ success: true, scheduleId: newSchedule.id }).asObservable();
  }

  private generateRealReportData(reportType: string, filters: any) {
    const appointments = this.appointmentsSubject.value;
    const filteredAppointments = this.filterAppointmentsByPeriod(appointments, reportType, filters);

    const appointmentStats = this.calculateAppointmentStats(filteredAppointments);
    const revenueStats = this.calculateRevenueStats(filteredAppointments);
    const workHoursStats = this.calculateWorkHoursStats();
    const completionRate = appointmentStats.total > 0 ? Math.round((appointmentStats.completed / appointmentStats.total) * 100) : 0;
    const popularHairstyles = this.calculatePopularHairstyles(filteredAppointments);
    const weeklyData = this.calculateWeeklyData(filteredAppointments);
    const insights = this.generateInsights(filteredAppointments, appointmentStats, revenueStats);

    return {
      appointmentStats,
      revenueStats,
      workHoursStats,
      completionRate,
      popularHairstyles,
      weeklyData,
      insights
    };
  }

  private generateDetailedReport(reportType: string, filters: any) {
    const appointments = this.appointmentsSubject.value;
    const filteredAppointments = this.filterAppointmentsByPeriod(appointments, reportType, filters);

    const appointmentStats = this.calculateAppointmentStats(filteredAppointments);
    const revenueStats = this.calculateRevenueStats(filteredAppointments);
    const services = this.getServicesReport(filteredAppointments);

    return {
      ...appointmentStats,
      revenue: revenueStats.totalRevenue,
      averageRevenue: revenueStats.averageRevenue,
      profit: revenueStats.totalRevenue * 0.7, // Assuming 70% profit margin
      margin: 70,
      services,
      appointments: filteredAppointments.slice(0, 50), // Limit to last 50 appointments
      total: appointmentStats.total,
      completed: appointmentStats.completed,
      pending: appointmentStats.pending,
      cancelled: appointmentStats.cancelled
    };
  }

  private filterAppointmentsByPeriod(appointments: any[], reportType: string, filters: any) {
    const now = new Date();
    let startDate: Date;
    let endDate: Date = now;

    switch (reportType) {
      case 'daily':
        startDate = new Date(now);
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'weekly':
        startDate = new Date(now);
        startDate.setDate(now.getDate() - now.getDay());
        startDate.setHours(0, 0, 0, 0);
        break;
      case 'monthly':
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        break;
      case 'quarterly':
        const quarterStart = Math.floor(now.getMonth() / 3) * 3;
        startDate = new Date(now.getFullYear(), quarterStart, 1);
        break;
      case 'yearly':
        startDate = new Date(now.getFullYear(), 0, 1);
        break;
      case 'custom':
        if (filters.startDate && filters.endDate) {
          startDate = new Date(filters.startDate);
          endDate = new Date(filters.endDate);
        } else {
          startDate = new Date(now.getFullYear(), now.getMonth(), 1);
        }
        break;
      default:
        startDate = new Date(now.getFullYear(), now.getMonth(), 1);
    }

    return appointments.filter(appointment => {
      const appointmentDate = new Date(appointment.date);
      return appointmentDate >= startDate && appointmentDate <= endDate &&
             (filters.status === 'all' || appointment.status === filters.status);
    });
  }

  private calculateAppointmentStats(appointments: any[]) {
    return {
      total: appointments.length,
      completed: appointments.filter(a => a.status === 'completed').length,
      pending: appointments.filter(a => a.status === 'pending').length,
      confirmed: appointments.filter(a => a.status === 'confirmed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length,
      noShow: appointments.filter(a => a.status === 'no-show').length
    };
  }

  private calculateRevenueStats(appointments: any[]) {
    const completedAppointments = appointments.filter(a => a.status === 'completed');
    const totalRevenue = completedAppointments.reduce((sum, app) => sum + (app.price || 0), 0);

    return {
      totalRevenue,
      averageRevenue: completedAppointments.length > 0 ? totalRevenue / completedAppointments.length : 0,
      completedCount: completedAppointments.length
    };
  }

  private calculateWorkHoursStats() {
    const workingDays = this.availabilitySubject.value;
    let totalHours = 0;

    workingDays.forEach(day => {
      const start = this.parseTime(day.startTime);
      const end = this.parseTime(day.endTime);
      totalHours += (end - start);
    });

    return {
      totalWeeklyHours: totalHours,
      averageDailyHours: workingDays.length > 0 ? totalHours / workingDays.length : 0,
      workingDaysCount: workingDays.length
    };
  }

  private calculatePopularHairstyles(appointments: any[]) {
    const serviceCount: { [key: string]: { count: number; revenue: number; price: number } } = {};

    appointments.forEach(appointment => {
      const service = appointment.service;
      if (!serviceCount[service]) {
        serviceCount[service] = { count: 0, revenue: 0, price: appointment.price || 0 };
      }
      serviceCount[service].count++;
      if (appointment.status === 'completed') {
        serviceCount[service].revenue += appointment.price || 0;
      }
    });

    return Object.entries(serviceCount)
      .map(([name, data]) => ({ name, ...data }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  private calculateWeeklyData(appointments: any[]) {
    const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const dayCount: { [key: string]: number } = {};

    // Initialize all days with 0
    daysOfWeek.forEach(day => dayCount[day] = 0);

    appointments.forEach(appointment => {
      const date = new Date(appointment.date);
      const dayName = daysOfWeek[date.getDay()];
      dayCount[dayName]++;
    });

    const totalAppointments = appointments.length;
    return daysOfWeek.map(day => ({
      name: day,
      value: dayCount[day],
      percentage: totalAppointments > 0 ? Math.round((dayCount[day] / totalAppointments) * 100) : 0
    }));
  }

  private generateInsights(appointments: any[], appointmentStats: any, revenueStats: any) {
    const insights = [];

    // Revenue insight
    if (revenueStats.totalRevenue > 10000) {
      insights.push({
        type: 'positive',
        icon: 'fa-dollar-sign',
        title: 'Receita Elevada',
        description: `Receita total de CVE ${revenueStats.totalRevenue.toLocaleString()} este período.`,
        impact: 'Alto'
      });
    }

    // Completion rate insight
    const completionRate = appointmentStats.total > 0 ? (appointmentStats.completed / appointmentStats.total) * 100 : 0;
    if (completionRate >= 80) {
      insights.push({
        type: 'positive',
        icon: 'fa-check-circle',
        title: 'Alta Taxa de Conclusão',
        description: `${completionRate.toFixed(1)}% dos agendamentos foram concluídos.`,
        impact: 'Alto'
      });
    } else if (completionRate < 60) {
      insights.push({
        type: 'warning',
        icon: 'fa-exclamation-triangle',
        title: 'Taxa de Conclusão Baixa',
        description: `Apenas ${completionRate.toFixed(1)}% dos agendamentos foram concluídos.`,
        impact: 'Médio'
      });
    }

    // Pending appointments insight
    if (appointmentStats.pending > 10) {
      insights.push({
        type: 'warning',
        icon: 'fa-clock',
        title: 'Muitos Agendamentos Pendentes',
        description: `${appointmentStats.pending} agendamentos aguardando confirmação.`,
        impact: 'Médio'
      });
    }

    // Popular service insight
    const popularService = this.calculatePopularHairstyles(appointments)[0];
    if (popularService) {
      insights.push({
        type: 'info',
        icon: 'fa-star',
        title: 'Serviço Mais Popular',
        description: `${popularService.name} é o serviço mais solicitado com ${popularService.count} agendamentos.`,
        impact: 'Baixo'
      });
    }

    return insights;
  }

  // Dados de penteados - Serviços mais completos e realistas
  private hairstylesSubject = new BehaviorSubject<any[]>([
    // Cortes masculinos
    { name: 'Corte Masculino Básico', price: 180, duration: 30, description: 'Corte tradicional masculino' },
    { name: 'Corte Executivo', price: 250, duration: 45, description: 'Corte profissional para executivos' },
    { name: 'Corte Moderno', price: 220, duration: 40, description: 'Corte contemporâneo e estiloso' },
    { name: 'Corte + Barba', price: 280, duration: 60, description: 'Corte completo com barba' },

    // Serviços de barba
    { name: 'Barba Completa', price: 180, duration: 30, description: 'Aparar e modelar barba completa' },
    { name: 'Barba + Bigode', price: 160, duration: 25, description: 'Barba e bigode tratados' },
    { name: 'Barba Desenhada', price: 140, duration: 20, description: 'Barba com design personalizado' },

    // Cortes femininos
    { name: 'Corte Feminino Básico', price: 200, duration: 45, description: 'Corte feminino tradicional' },
    { name: 'Corte + Escova', price: 320, duration: 75, description: 'Corte com escova profissional' },
    { name: 'Corte Longo', price: 280, duration: 60, description: 'Corte para cabelos longos' },

    // Colorações
    { name: 'Coloração Completa', price: 550, duration: 120, description: 'Coloração total do cabelo' },
    { name: 'Coloração + Corte', price: 650, duration: 150, description: 'Coloração completa com corte' },
    { name: 'Reflexos', price: 350, duration: 90, description: 'Aplicação de reflexos' },
    { name: 'Mechas', price: 450, duration: 120, description: 'Mechas californianas' },

    // Tratamentos
    { name: 'Hidratação Capilar', price: 200, duration: 60, description: 'Tratamento de hidratação profunda' },
    { name: 'Tratamento Reconstrutor', price: 350, duration: 90, description: 'Reconstrução capilar profissional' },
    { name: 'Tratamento Capilar', price: 400, duration: 75, description: 'Tratamento completo para cabelos danificados' },

    // Tranças e penteados
    { name: 'Tranças Africanas', price: 500, duration: 120, description: 'Tranças africanas tradicionais' },
    { name: 'Tranças Box Braids', price: 480, duration: 150, description: 'Tranças box braids' },
    { name: 'Penteado para Evento', price: 300, duration: 60, description: 'Penteado especial para eventos' },
    { name: 'Penteado Noiva', price: 800, duration: 120, description: 'Penteado completo para noivas' },

    // Alisamentos e escovas
    { name: 'Escova Progressiva', price: 300, duration: 60, description: 'Escova profissional' },
    { name: 'Alisamento Brasileiro', price: 800, duration: 180, description: 'Alisamento definitivo brasileiro' },
    { name: 'Botox Capilar', price: 400, duration: 90, description: 'Tratamento botox para cabelos' },

    // Serviços infantis
    { name: 'Corte Infantil', price: 120, duration: 30, description: 'Corte especial para crianças' },
    { name: 'Escova Infantil', price: 150, duration: 45, description: 'Escova para cabelos infantis' }
  ]);
  hairstyles$ = this.hairstylesSubject.asObservable();

  // Dados de disponibilidade
  private availabilitySubject = new BehaviorSubject<any[]>([
    { day: 'Segunda-feira', startTime: '09:00', endTime: '18:00' },
    { day: 'Terça-feira', startTime: '09:00', endTime: '18:00' },
    { day: 'Quarta-feira', startTime: '09:00', endTime: '18:00' },
    { day: 'Quinta-feira', startTime: '09:00', endTime: '18:00' },
    { day: 'Sexta-feira', startTime: '09:00', endTime: '18:00' }
  ]);
  availability$ = this.availabilitySubject.asObservable();

  constructor() {
    // Apply saved settings (colors/theme) on service initialization
    const settingsJson = localStorage.getItem('appSettings');
    if (settingsJson) {
      try {
        const settings = JSON.parse(settingsJson);
        if (settings?.colors) {
          const c = settings.colors;
          const root = document.documentElement.style;
          if (c.primary) root.setProperty('--primary-color', c.primary);
          if (c.linkColor) root.setProperty('--link-color', c.linkColor);
          if (c.textColor) root.setProperty('--text-color', c.textColor);
          if (c.appBackground) root.setProperty('--primary-bg-color', c.appBackground);
          if (c.cardBackground) root.setProperty('--card-background-color', c.cardBackground);
          if (c.cardText) root.setProperty('--card-text-color', c.cardText);
          if (c.sidebarBackground) root.setProperty('--sidebar-background-color', c.sidebarBackground);
          if (c.sidebarText) root.setProperty('--sidebar-text-color', c.sidebarText);
          if (c.sidebarHover) root.setProperty('--sidebar-hover-color', c.sidebarHover);
          if (c.navbarBgStart) root.setProperty('--navbar-bg-start', c.navbarBgStart);
          if (c.navbarBgEnd) root.setProperty('--navbar-bg-end', c.navbarBgEnd);
          if (c.navbarText) root.setProperty('--navbar-text-color', c.navbarText);
          if (c.headerBg) root.setProperty('--header-bg-color', c.headerBg);
          if (c.headerText) root.setProperty('--header-text-color', c.headerText);
        }
        if (settings?.theme) {
          if (settings.theme === 'dark') {
            document.documentElement.classList.add('dark-theme');
            document.documentElement.classList.remove('light-theme');
          } else {
            document.documentElement.classList.remove('dark-theme');
            document.documentElement.classList.add('light-theme');
          }
        }
      } catch (e) {
        console.warn('Failed to parse saved app settings', e);
      }
    }

    // Load saved client thresholds (rating and statuses)
    const ct = localStorage.getItem('clientThresholds');
    if (ct) {
      try {
        this.clientThresholdsSubject.next({ ...this.clientThresholdsSubject.value, ...JSON.parse(ct) });
      } catch {}
    }

    // Load saved user profile (name and photo)
    const up = localStorage.getItem('userProfile');
    if (up) {
      try {
        this.userProfileSubject.next({ ...this.userProfileSubject.value, ...JSON.parse(up) });
      } catch {}
    }

    // Load saved client profile
    const cp = localStorage.getItem('clientProfile');
    if (cp) {
      try {
        this.clientProfileSubject.next({ ...this.clientProfileSubject.value, ...JSON.parse(cp) });
      } catch {}
    }

    // Normalize sample appointments to current month (keep day-of-month, clamp if needed)
    this.normalizeAppointmentsToCurrentMonth();

    // Waiting Queue initialization and auto-recalc every minute
    this.recalculateWaitingQueue();
    try {
      setInterval(() => this.recalculateWaitingQueue(), 60 * 1000);
    } catch {}
  }

  // Métodos para agendamentos
  getAppointments() {
    return this.appointmentsSubject.value;
  }

  addAppointment(appointment: any) {
    const current = this.appointmentsSubject.value;
    // Detect if this is a new client before adding
    const newClientKey = `${appointment.clientName}-${appointment.clientEmail || ''}`;
    const existedClient = current.some((a: any) => `${a.clientName}-${a.clientEmail || ''}` === newClientKey);

    this.appointmentsSubject.next([...current, appointment]);

    // Create a notification for new appointment
    this.addNotification({
      type: 'new-appointment',
      title: 'Novo Agendamento',
      message: `${appointment.clientName} agendou ${appointment.service || 'um serviço'} para ${appointment.date} às ${appointment.time}`,
      clientName: appointment.clientName,
      hairstyleName: appointment.service,
      appointmentDate: appointment.date,
      appointmentTime: appointment.time
    });

    // Create a notification for new client
    if (!existedClient) {
      this.addNotification({
        type: 'new-client',
        title: 'Novo Cliente',
        message: `Novo cliente adicionado: ${appointment.clientName}`,
        clientName: appointment.clientName
      });
    }

    // Recalcular fila de espera após adição
    this.recalculateWaitingQueue();
  }

  updateAppointment(index: number, appointment: any) {
    const current = this.appointmentsSubject.value;
    current[index] = appointment;
    this.appointmentsSubject.next([...current]);

    // Recalcular fila de espera após atualização
    this.recalculateWaitingQueue();
  }

  deleteAppointment(index: number) {
    const current = this.appointmentsSubject.value;
    current.splice(index, 1);
    this.appointmentsSubject.next([...current]);

    // Recalcular fila de espera após exclusão
    this.recalculateWaitingQueue();
  }

  // Métodos para penteados
  getHairstyles() {
    return this.hairstylesSubject.value;
  }

  addHairstyle(hairstyle: any) {
    const current = this.hairstylesSubject.value;
    this.hairstylesSubject.next([...current, hairstyle]);
  }

  updateHairstyle(index: number, hairstyle: any) {
    const current = this.hairstylesSubject.value;
    current[index] = hairstyle;
    this.hairstylesSubject.next([...current]);
  }

  deleteHairstyle(index: number) {
    const current = this.hairstylesSubject.value;
    current.splice(index, 1);
    this.hairstylesSubject.next([...current]);
  }

  // Métodos para disponibilidade
  getAvailability() {
    return this.availabilitySubject.value;
  }

  addWorkingDay(day: any) {
    const current = this.availabilitySubject.value;
    // Verificar se o dia já existe
    const existingIndex = current.findIndex(d => d.day === day.day);
    if (existingIndex !== -1) {
      current[existingIndex] = day;
    } else {
      current.push(day);
    }
    this.availabilitySubject.next([...current]);
  }

  removeWorkingDay(day: string) {
    const current = this.availabilitySubject.value;
    const filtered = current.filter(d => d.day !== day);
    this.availabilitySubject.next([...filtered]);
  }

  // Métodos para estatísticas do dashboard
  getAppointmentStats() {
    const appointments = this.appointmentsSubject.value;
    const stats = {
      pending: appointments.filter(a => a.status === 'pending').length,
      confirmed: appointments.filter(a => a.status === 'confirmed').length,
      completed: appointments.filter(a => a.status === 'completed').length,
      cancelled: appointments.filter(a => a.status === 'cancelled').length,
      noShow: appointments.filter(a => a.status === 'no-show').length,
      total: appointments.length
    };
    return stats;
  }

  getRevenueStats() {
    const appointments = this.appointmentsSubject.value;
    const completedAppointments = appointments.filter(a => a.status === 'completed');
    const totalRevenue = completedAppointments.reduce((sum, app) => sum + (app.price || 0), 0);
    
    return {
      totalRevenue,
      averageRevenue: completedAppointments.length > 0 ? totalRevenue / completedAppointments.length : 0,
      completedCount: completedAppointments.length
    };
  }

  getWorkHoursStats() {
    const workingDays = this.availabilitySubject.value;
    let totalHours = 0;
    
    workingDays.forEach(day => {
      const start = this.parseTime(day.startTime);
      const end = this.parseTime(day.endTime);
      totalHours += (end - start);
    });

    return {
      totalWeeklyHours: totalHours,
      averageDailyHours: workingDays.length > 0 ? totalHours / workingDays.length : 0,
      workingDaysCount: workingDays.length
    };
  }

  private parseTime(time: string): number {
    const [hours, minutes] = time.split(':').map(Number);
    return hours + (minutes / 60);
  }

  // Ajusta todas as datas de agendamentos para o mês/ano atual preservando o dia (com clamp)
  private normalizeAppointmentsToCurrentMonth(): void {
    try {
      const now = new Date();
      const year = now.getFullYear();
      const monthIndex = now.getMonth(); // 0-based
      const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

      const current = this.appointmentsSubject.value || [];
      if (!Array.isArray(current) || current.length === 0) return;

      const updated = current.map((a: any) => {
        const parts = (a?.date || '').split('-');
        let day = 1;
        if (parts.length === 3) {
          const parsedDay = parseInt(parts[2], 10);
          day = isNaN(parsedDay) ? 1 : parsedDay;
        }
        day = Math.min(Math.max(day, 1), daysInMonth);
        const mm = String(monthIndex + 1).padStart(2, '0');
        const dd = String(day).padStart(2, '0');
        return { ...a, date: `${year}-${mm}-${dd}` };
      });

      this.appointmentsSubject.next(updated);
    } catch {
      // evitar quebra em ambientes sem DOM
    }
  }

  // Dados de notificações - Datas atualizadas para setembro 2024
  private notificationsSubject = new BehaviorSubject<any[]>([
    {
      id: 1,
      type: 'special-time-request',
      title: 'Solicitação de Horário Especial',
      message: 'Cliente Maria solicitou horário fora do expediente',
      timestamp: new Date('2025-09-03T10:30:00'),
      read: false,
      clientName: 'Maria Silva',
      appointmentTime: '19:00',
      hairstyleName: 'Tranças',
      specialRequestId: 1,
      status: 'pending'
    },
    {
      id: 2,
      type: 'appointment-reminder',
      title: 'Lembrete de Agendamento',
      message: 'Agendamento com João Santos em 30 minutos',
      timestamp: new Date('2025-09-04T09:30:00'),
      read: false,
      clientName: 'João Santos',
      appointmentTime: '10:00',
      hairstyleName: 'Barba'
    },
    {
      id: 3,
      type: 'admin-update',
      title: 'Atualização de Perfil',
      message: 'Administrador atualizou suas informações de contato',
      timestamp: new Date('2025-09-02T14:00:00'),
      read: true
    },
    {
      id: 4,
      type: 'hairstyle-request',
      title: 'Solicitação de Penteado Especial',
      message: 'Cliente Ana solicitou penteado personalizado',
      timestamp: new Date('2025-09-05T11:00:00'),
      read: false,
      clientName: 'Ana Costa',
      hairstyleName: 'Tranças Africanas',
      status: 'pending'
    },
    {
      id: 5,
      type: 'new-appointment',
      title: 'Novo Agendamento',
      message: 'Beatriz Souza agendou Coloração + Corte',
      timestamp: new Date('2025-09-04T08:15:00'),
      read: false,
      clientName: 'Beatriz Souza',
      hairstyleName: 'Coloração + Corte'
    },
    {
      id: 6,
      type: 'appointment-completed',
      title: 'Agendamento Concluído',
      message: 'Serviço com Ana Costa foi finalizado',
      timestamp: new Date('2025-09-03T15:45:00'),
      read: true,
      clientName: 'Ana Costa',
      hairstyleName: 'Tranças Africanas'
    }
  ]);
  notifications$ = this.notificationsSubject.asObservable();

  // Dados de mensagens - Datas atualizadas para setembro 2024
  private messagesSubject = new BehaviorSubject<any[]>([
    {
      id: 1,
      clientName: 'Maria Silva',
      clientId: 1,
      lastMessage: 'Olá, gostaria de confirmar meu horário de amanhã?',
      timestamp: new Date('2025-09-03T14:30:00'),
      read: false,
      unreadCount: 2,
      conversation: [
        {
          id: 1,
          sender: 'client',
          message: 'Olá, gostaria de confirmar meu horário de amanhã?',
          timestamp: new Date('2025-09-03T14:30:00'),
          read: true
        },
        {
          id: 2,
          sender: 'client',
          message: 'Estou ansiosa pelo meu corte!',
          timestamp: new Date('2025-09-03T14:32:00'),
          read: false
        }
      ]
    },
    {
      id: 2,
      clientName: 'João Santos',
      clientId: 2,
      lastMessage: 'Obrigado pelo atendimento de hoje!',
      timestamp: new Date('2025-09-02T16:00:00'),
      read: true,
      unreadCount: 0,
      conversation: [
        {
          id: 1,
          sender: 'client',
          message: 'Obrigado pelo atendimento de hoje!',
          timestamp: new Date('2025-09-02T16:00:00'),
          read: true
        }
      ]
    },
    {
      id: 3,
      clientName: 'Ana Costa',
      clientId: 3,
      lastMessage: 'Posso alterar meu horário para mais cedo?',
      timestamp: new Date('2025-09-04T11:00:00'),
      read: false,
      unreadCount: 1,
      conversation: [
        {
          id: 1,
          sender: 'client',
          message: 'Posso alterar meu horário para mais cedo?',
          timestamp: new Date('2025-09-04T11:00:00'),
          read: false
        }
      ]
    },
    {
      id: 4,
      clientName: 'Beatriz Souza',
      clientId: 4,
      lastMessage: 'Qual o melhor horário para coloração?',
      timestamp: new Date('2025-09-05T09:15:00'),
      read: false,
      unreadCount: 1,
      conversation: [
        {
          id: 1,
          sender: 'client',
          message: 'Qual o melhor horário para coloração?',
          timestamp: new Date('2025-09-05T09:15:00'),
          read: false
        }
      ]
    }
  ]);
  messages$ = this.messagesSubject.asObservable();

  // Chat users (admin and hairdressers registered by admin)
  private chatUsersSubject = new BehaviorSubject<any>({
    admin: { id: 'admin-1', name: 'Administrador', role: 'admin' },
    hairdressers: [
      { id: 'hd-1', name: 'Carlos Barber', role: 'hairdresser' },
      { id: 'hd-2', name: 'Luisa Stylist', role: 'hairdresser' }
    ]
  });

  // Presence map for chat users (online/offline/away)
  private presenceSubject = new BehaviorSubject<Record<string, 'online' | 'offline' | 'away'>>({
    'admin-1': 'online',
    'hd-1': 'online',
    'hd-2': 'offline'
  });
  presence$ = this.presenceSubject.asObservable();

  // Chat target (to open a conversation from other parts of the app)
  private chatTargetSubject = new BehaviorSubject<{ id: string; name: string; role: string; subject?: string; initialMessage?: string } | null>(null);
  chatTarget$ = this.chatTargetSubject.asObservable();
  setChatTarget(target: { id: string; name: string; role: string; subject?: string; initialMessage?: string } | null) {
    this.chatTargetSubject.next(target);
  }

  // Dados de fila de espera
  private waitingQueueSubject = new BehaviorSubject<any[]>([]);
  waitingQueue$ = this.waitingQueueSubject.asObservable();

  // Estado da sidebar
  private sidebarVisibleSubject = new BehaviorSubject<boolean>(true);
  sidebarVisible$ = this.sidebarVisibleSubject.asObservable();

  // Configurações de limiares para status de clientes
  private clientThresholdsSubject = new BehaviorSubject<any>({
    superStarThreshold: 10, // Número de marcações concluídas para ser Super Estrela
    loyalClientThreshold: 5,  // Número de marcações concluídas para ser Cliente Fiel
    appointmentsPerStar: 3,   // Agendamentos concluídos necessários para ganhar 1 estrela
    maxRatingStars: 5         // Número máximo de estrelas no rate
  });
  clientThresholds$ = this.clientThresholdsSubject.asObservable();

  // Configurações de pagamento
  private paymentSettingsSubject = new BehaviorSubject<any>({
    method: 'free', // 'free' ou 'percentage'
    percentage: '20' // percentual a cobrar quando method = 'percentage'
  });
  paymentSettings$ = this.paymentSettingsSubject.asObservable();

  // Contas bancárias
  private bankAccountsSubject = new BehaviorSubject<any[]>([]);
  bankAccounts$ = this.bankAccountsSubject.asObservable();

  // User profile (name and photo)
  private userProfileSubject = new BehaviorSubject<any>({
    name: 'Cabeleireiro',
    photoUrl: 'assets/default-user-photo.png'
  });
  userProfile$ = this.userProfileSubject.asObservable();

  // Client profile (for client area)
  private clientProfileSubject = new BehaviorSubject<any>({
    name: 'Fred Centeio',
    email: 'fred.centeio@example.com',
    phone: '+238 123 456 789',
    photoUrl: '',
    address: 'Praia, Cabo Verde',
    birthdate: '1990-05-15',
    gender: 'Masculino'
  });
  clientProfile$ = this.clientProfileSubject.asObservable();

  // Métodos para sidebar
  toggleSidebar() {
    const current = this.sidebarVisibleSubject.value;
    this.sidebarVisibleSubject.next(!current);
  }

  setSidebarVisible(visible: boolean) {
    this.sidebarVisibleSubject.next(visible);
  }

  getSidebarVisible() {
    return this.sidebarVisibleSubject.value;
  }

  // Métodos para limiares de clientes
  getClientThresholds() {
    return this.clientThresholdsSubject.value;
  }

  updateClientThresholds(thresholds: any) {
    const newValue = {
      ...this.clientThresholdsSubject.value,
      ...thresholds
    };
    this.clientThresholdsSubject.next(newValue);
    try {
      localStorage.setItem('clientThresholds', JSON.stringify(newValue));
    } catch {}
  }

  // Métodos para notificações
  getNotifications() {
    return this.notificationsSubject.value;
  }

  addNotification(notification: any) {
    const current = this.notificationsSubject.value;
    const newNotification = {
      ...notification,
      id: Math.max(0, ...current.map(n => n.id)) + 1,
      timestamp: new Date(),
      read: false
    };
    this.notificationsSubject.next([newNotification, ...current]);
  }

  markNotificationAsRead(id: number) {
    const current = this.notificationsSubject.value;
    const notification = current.find(n => n.id === id);
    if (notification) {
      notification.read = true;
      this.notificationsSubject.next([...current]);
    }
  }

  updateNotificationStatus(id: number, status: string) {
    const current = this.notificationsSubject.value;
    const notification = current.find(n => n.id === id);
    if (notification) {
      notification.status = status;
      this.notificationsSubject.next([...current]);
    }
  }

  deleteNotification(id: number) {
    const current = this.notificationsSubject.value;
    const filtered = current.filter(n => n.id !== id);
    this.notificationsSubject.next([...filtered]);
  }

  getUnreadNotificationsCount() {
    return this.notificationsSubject.value.filter(n => !n.read).length;
  }

  // Métodos para mensagens
  getMessages() {
    return this.messagesSubject.value;
  }

  addMessage(message: any) {
    const current = this.messagesSubject.value;
    const newMessage = {
      ...message,
      id: Math.max(0, ...current.map(m => m.id)) + 1,
      timestamp: new Date(),
      read: false,
      unreadCount: message.unreadCount || 1
    };
    this.messagesSubject.next([newMessage, ...current]);
  }

  markMessageAsRead(messageId: number) {
    const current = this.messagesSubject.value;
    const message = current.find((m: any) => m.id === messageId);
    if (message) {
      message.read = true;
      message.unreadCount = 0;
      // Marcar todas as mensagens da conversa como lidas
      message.conversation.forEach((msg: any) => msg.read = true);
      this.messagesSubject.next([...current]);
    }
  }

  deleteMessage(messageId: number) {
    const current = this.messagesSubject.value;
    const filtered = current.filter((m: any) => m.id !== messageId);
    this.messagesSubject.next([...filtered]);
  }

  addMessageToConversation(messageId: number, newMessage: any) {
    const current = this.messagesSubject.value;
    const message = current.find((m: any) => m.id === messageId);
    if (message) {
      const messageId = Math.max(0, ...message.conversation.map((m: any) => m.id)) + 1;
      const conversationMessage = {
        ...newMessage,
        id: messageId,
        timestamp: new Date(),
        read: false
      };

      message.conversation.push(conversationMessage);
      message.lastMessage = newMessage.message;
      message.timestamp = new Date();
      message.unreadCount = message.unreadCount + (newMessage.sender === 'client' ? 1 : 0);

      this.messagesSubject.next([...current]);
    }
  }

  getUnreadMessagesCount() {
    return this.messagesSubject.value.reduce((total, message) => total + message.unreadCount, 0);
  }

  // Chat helpers
  getChatUsers() {
    return this.chatUsersSubject.value;
  }

  // Presence helpers
  getUserPresence(id: string): 'online' | 'offline' | 'away' {
    const map = this.presenceSubject.value || {};
    return (map[id] as any) || 'offline';
  }

  setUserPresence(id: string, status: 'online' | 'offline' | 'away') {
    const current = { ...(this.presenceSubject.value || {}) };
    current[id] = status;
    this.presenceSubject.next(current);
  }

  setBulkPresence(map: Record<string, 'online' | 'offline' | 'away'>) {
    const current = { ...(this.presenceSubject.value || {}), ...map };
    this.presenceSubject.next(current);
  }

  getPresenceMap() {
    return this.presenceSubject.value || {};
  }

  getClientsFromAppointments(): Array<{ id: string; name: string; role: 'client' }>{
    const map = new Map<string, { id: string; name: string; role: 'client' }>();
    try {
      const apps = this.appointmentsSubject.value || [];
      apps.forEach((a: any) => {
        const key = `${a.clientName}-${a.clientEmail || ''}`;
        if (!map.has(key)) {
          map.set(key, {
            id: `client-${key}`,
            name: a.clientName,
            role: 'client'
          });
        }
      });
    } catch {}
    return Array.from(map.values());
  }

  getOrCreateConversationWith(participant: { id: string; name: string; role: string }) {
    const current = this.messagesSubject.value;
    let conv = current.find((c: any) => c.participantId === participant.id && c.participantRole === participant.role);
    if (!conv) {
      conv = {
        id: Math.max(0, ...current.map((m: any) => m.id)) + 1,
        participantId: participant.id,
        participantRole: participant.role,
        clientName: participant.name,
        lastMessage: '',
        timestamp: new Date(),
        read: true,
        unreadCount: 0,
        conversation: []
      };
      this.messagesSubject.next([conv, ...current]);
    }
    return conv;
  }

  sendChatMessage(conversationId: number, messageText: string, sender: 'client' | 'hairdresser' = 'hairdresser') {
    const current = this.messagesSubject.value;
    const conv = current.find((c: any) => c.id === conversationId);
    if (!conv) return;

    const msg = {
      id: Math.max(0, ...conv.conversation.map((m: any) => m.id || 0)) + 1,
      sender: sender,
      message: messageText,
      timestamp: new Date(),
      read: true
    };
    conv.conversation.push(msg);
    conv.lastMessage = messageText;
    conv.timestamp = new Date();
    // unreadCount remains for the other side; for current user keep 0
    this.messagesSubject.next([...current]);
  }

  markConversationAsRead(conversationId: number) {
    const current = this.messagesSubject.value;
    const conv = current.find((c: any) => c.id === conversationId);
    if (conv) {
      conv.read = true;
      conv.unreadCount = 0;
      conv.conversation.forEach((m: any) => (m.read = true));
      this.messagesSubject.next([...current]);
    }
  }

  markAllMessagesAsRead() {
    const current = this.messagesSubject.value;
    current.forEach((message: any) => {
      message.read = true;
      message.unreadCount = 0;
      message.conversation.forEach((msg: any) => msg.read = true);
    });
    this.messagesSubject.next([...current]);
  }

  // Método para sincronizar ações entre notificações e solicitações especiais
  handleSpecialRequestAction(notificationId: number, action: string, data?: any) {
    const current = this.notificationsSubject.value;
    const notification = current.find(n => n.id === notificationId);
    
    if (notification && notification.type === 'special-time-request') {
      switch (action) {
        case 'confirm':
          notification.status = 'confirmed';
          // Adicionar aos agendamentos
          this.addAppointment({
            clientName: notification.clientName,
            service: notification.hairstyleName,
            date: data?.date || new Date().toISOString().split('T')[0],
            time: notification.appointmentTime,
            price: data?.price || 500,
            status: 'confirmed',
            isSpecial: true,
            notes: data?.notes || 'Horário especial confirmado'
          });
          break;
          
        case 'reject':
          notification.status = 'rejected';
          break;
          
        case 'feedback':
          notification.status = 'feedback-requested';
          break;
      }
      
      this.notificationsSubject.next([...current]);
    }
  }

  // Métodos para fila de espera
  getWaitingQueue() {
    return this.waitingQueueSubject.value;
  }

  addToWaitingQueue(appointment: any) {
    const current = this.waitingQueueSubject.value;
    this.waitingQueueSubject.next([...current, {
      ...appointment,
      queuePosition: current.length + 1,
      addedAt: new Date()
    }]);
  }

  removeFromWaitingQueue(index: number) {
    const current = this.waitingQueueSubject.value;
    current.splice(index, 1);
    // Atualizar posições na fila
    current.forEach((item, idx) => {
      item.queuePosition = idx + 1;
    });
    this.waitingQueueSubject.next([...current]);
  }

  // Recalcular automaticamente a Fila de Espera com base nos atrasos reais do dia
  recalculateWaitingQueue() {
    try {
      const now = new Date();
      const todayStr = now.toISOString().split('T')[0];
      const nowMin = now.getHours() * 60 + now.getMinutes();

      const all = this.appointmentsSubject.value || [];
      const todays = all.filter((a: any) => a.date === todayStr);

      const isDone = (a: any) => ['completed', 'cancelled', 'no-show'].includes(a.status);
      const isConfirmed = (a: any) => a.status === 'confirmed';

      // Confirmados de hoje ordenados por hora
      const confirmedToday = todays
        .filter(isConfirmed)
        .sort((a: any, b: any) => (a.time || '').localeCompare(b.time || ''));

      // Descobrir se existe um agendamento anterior em ATRASO que esteja a bloquear
      let hasDelayedBlocking = false;

      // Também determinar qual é o "em atendimento" atual (o último confirmado não concluído que já iniciou)
      const startedAndNotDone = confirmedToday
        .filter((a: any) => !isDone(a) && this.timeToMinutes(a.time) <= nowMin)
        .sort((a: any, b: any) => this.timeToMinutes(b.time) - this.timeToMinutes(a.time));

      const currentInService = startedAndNotDone.length > 0 ? startedAndNotDone[0] : null;

      for (const p of confirmedToday) {
        const startP = this.timeToMinutes(p.time);
        if (startP > nowMin) break; // só avaliar anteriores ao momento atual
        if (!isDone(p)) {
          const duration = this.getServiceDurationByName(p.service);
          const expectedEnd = startP + duration;
          if (nowMin > expectedEnd) {
            // Atraso detetado (passou do tempo estimado e não foi concluído/cancelado/no-show)
            hasDelayedBlocking = true;
            break;
          }
        }
      }

      // Construir nova fila de espera
      let waiting: any[] = [];

      if (hasDelayedBlocking) {
        // Todos os confirmados com hora <= agora e NÃO concluídos (exclui o que está em atendimento) entram na fila
        waiting = confirmedToday
          .filter((a: any) => !isDone(a) && this.timeToMinutes(a.time) <= nowMin)
          .filter((a: any) => !currentInService || a !== currentInService)
          .sort((a: any, b: any) => this.timeToMinutes(a.time) - this.timeToMinutes(b.time))
          .map((a: any, idx: number) => ({
            ...a,
            queuePosition: idx + 1,
            addedAt: new Date()
          }));
      }

      this.waitingQueueSubject.next(waiting);
    } catch {
      // Evitar crash em ambientes sem DOM (tests) ou dados incompletos
    }
  }

  // Helper para converter "HH:mm" em minutos
  private timeToMinutes(time: string): number {
    if (!time || typeof time !== 'string' || !time.includes(':')) return 0;
    const [h, m] = time.split(':').map((n: any) => parseInt(n, 10) || 0);
    return h * 60 + m;
  }

  // Obter duração do serviço a partir do catálogo (fallback 60min)
  private getServiceDurationByName(serviceName: string): number {
    try {
      const styles = this.hairstylesSubject.value || [];
      const found = styles.find((s: any) => (s.name || '').toLowerCase() === (serviceName || '').toLowerCase());
      if (found && typeof found.duration === 'number') return found.duration;
    } catch {}
    // Heurística simples caso não encontre no catálogo
    const s = (serviceName || '').toLowerCase();
    if (s.includes('corte') && s.includes('escova')) return 90;
    if (s.includes('barba')) return 30;
    if (s.includes('trança')) return 120;
    if (s.includes('escova')) return 60;
    if (s.includes('coloração')) return 90;
    if (s.includes('penteado')) return 60;
    return 60;
  }

  processNextInQueue() {
    const current = this.waitingQueueSubject.value;
    if (current.length > 0) {
      const nextAppointment = current[0];
      this.removeFromWaitingQueue(0);
      return nextAppointment;
    }
    return null;
  }

  // Método para verificar agendamentos em atraso
  checkForDelayedAppointments() {
    const appointments = this.appointmentsSubject.value;
    const now = new Date();
    
    appointments.forEach(appointment => {
      if (appointment.status === 'confirmed') {
        const appointmentDateTime = new Date(`${appointment.date}T${appointment.time}`);
        const timeDiff = (now.getTime() - appointmentDateTime.getTime()) / (1000 * 60); // diferença em minutos
        
        if (timeDiff > 15 && timeDiff < 60) { // Atraso entre 15 e 60 minutos
          this.addNotification({
            type: 'appointment-delay',
            title: 'Agendamento em Atraso',
            message: `Cliente ${appointment.clientName} está aguardando há ${Math.floor(timeDiff)} minutos`,
            data: {
              appointmentId: appointments.indexOf(appointment),
              clientName: appointment.clientName,
              delayMinutes: Math.floor(timeDiff)
            }
          });
        }
      }
    });
  }

  // Métodos para relatórios
  getDailyReport() {
    const appointments = this.appointmentsSubject.value;
    const today = new Date();
    const todayString = today.toISOString().split('T')[0];
    
    // Ajuste para considerar agendamentos com datas futuras (ano 2025)
    const dailyAppointments = appointments.filter(app => {
      const appDate = new Date(app.date);
      return appDate.toISOString().split('T')[0] === todayString;
    });
    const completedAppointments = dailyAppointments.filter(a => a.status === 'completed');
    
    return {
      date: todayString,
      total: dailyAppointments.length,
      completed: completedAppointments.length,
      revenue: completedAppointments.reduce((sum, app) => sum + (app.price || 0), 0),
      services: this.getServicesReport(dailyAppointments)
    };
  }

  getWeeklyReport() {
    const appointments = this.appointmentsSubject.value;
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay());
    
    // Ajuste para considerar agendamentos com datas futuras (ano 2025)
    const weeklyAppointments = appointments.filter(app => {
      const appDate = new Date(app.date);
      return appDate >= startOfWeek && appDate <= today;
    });
    
    const completedAppointments = weeklyAppointments.filter(a => a.status === 'completed');
    
    return {
      startDate: startOfWeek.toISOString().split('T')[0],
      endDate: today.toISOString().split('T')[0],
      total: weeklyAppointments.length,
      completed: completedAppointments.length,
      revenue: completedAppointments.reduce((sum, app) => sum + (app.price || 0), 0),
      services: this.getServicesReport(weeklyAppointments)
    };
  }

  getMonthlyReport() {
    const appointments = this.appointmentsSubject.value;
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Ajuste para considerar agendamentos com datas futuras (ano 2025)
    const monthlyAppointments = appointments.filter(app => {
      const appDate = new Date(app.date);
      return appDate >= startOfMonth && appDate <= today;
    });
    
    const completedAppointments = monthlyAppointments.filter(a => a.status === 'completed');
    
    return {
      month: today.getMonth() + 1,
      year: today.getFullYear(),
      total: monthlyAppointments.length,
      completed: completedAppointments.length,
      revenue: completedAppointments.reduce((sum, app) => sum + (app.price || 0), 0),
      services: this.getServicesReport(monthlyAppointments)
    };
  }

  private getServicesReport(appointments: any[]) {
    const serviceMap = new Map();

    appointments
      .filter(a => a.status === 'completed')
      .forEach(a => {
        const service = a.service;
        const current = serviceMap.get(service) || { count: 0, revenue: 0 };
        serviceMap.set(service, {
          count: current.count + 1,
          revenue: current.revenue + (a.price || 0)
        });
      });

    return Array.from(serviceMap.entries()).map(([service, data]) => ({
      service,
      count: data.count,
      revenue: data.revenue
    }));
  }

  // Métodos para configurações de pagamento
  getPaymentSettings() {
    return this.paymentSettingsSubject.value;
  }

  updatePaymentSettings(settings: any) {
    this.paymentSettingsSubject.next({
      ...this.paymentSettingsSubject.value,
      ...settings
    });
  }

  // Métodos para contas bancárias
  getBankAccounts() {
    return this.bankAccountsSubject.value;
  }

  saveBankAccount(account: any) {
    const current = this.bankAccountsSubject.value;
    this.bankAccountsSubject.next([...current, account]);
  }

  updateBankAccounts(accounts: any[]) {
    this.bankAccountsSubject.next([...accounts]);
  }

  deleteBankAccount(accountId: string) {
    const current = this.bankAccountsSubject.value;
    const filtered = current.filter(account => account.id !== accountId);
    this.bankAccountsSubject.next([...filtered]);
  }

  // User Profile methods
  getUserProfile() {
    return this.userProfileSubject.value;
  }

  updateUserProfile(profile: { name?: string; photoUrl?: string }) {
    const newValue = { ...this.userProfileSubject.value, ...profile };
    this.userProfileSubject.next(newValue);
    try {
      localStorage.setItem('userProfile', JSON.stringify(newValue));
    } catch {}
  }

  // Client Profile methods
  getClientProfile() {
    return this.clientProfileSubject.value;
  }

  updateClientProfile(profile: any) {
    const newValue = { ...this.clientProfileSubject.value, ...profile };
    this.clientProfileSubject.next(newValue);
    try {
      localStorage.setItem('clientProfile', JSON.stringify(newValue));
    } catch {}
  }

  saveClientProfile(profile: any) {
    this.updateClientProfile(profile);
  }

  // Configurações de relatórios
  private reportSettingsSubject = new BehaviorSubject<any>({
    showCharts: true,
    showTables: true,
    showKPIs: true,
    autoRefresh: false,
    defaultPeriod: '30',
    exportFormat: 'pdf'
  });
  reportSettings$ = this.reportSettingsSubject.asObservable();

  // Configurações de cores
  private colorSettingsSubject = new BehaviorSubject<any>({
    primary: '#3b82f6',
    cardBackground: '#e0e7ff',
    linkColor: '#3b82f6',
    sidebarBackground: '#1e293b',
    sidebarText: '#cbd5e1',
    sidebarHover: '#3b82f6',
    theme: 'light'
  });
  colorSettings$ = this.colorSettingsSubject.asObservable();

  // Métodos para configurações de relatórios
  getReportSettings() {
    return this.reportSettingsSubject.value;
  }

  updateReportSettings(settings: any) {
    this.reportSettingsSubject.next({
      ...this.reportSettingsSubject.value,
      ...settings
    });
  }

  // Métodos para configurações de cores
  getColorSettings() {
    return this.colorSettingsSubject.value;
  }

  updateColorSettings(settings: any) {
    this.colorSettingsSubject.next({
      ...this.colorSettingsSubject.value,
      ...settings
    });
  }

  applyColorSettings() {
    const settings = this.colorSettingsSubject.value;

    // Aplicar variáveis CSS customizadas
    document.documentElement.style.setProperty('--primary-color', settings.primary);
    document.documentElement.style.setProperty('--card-background-color', settings.cardBackground);
    document.documentElement.style.setProperty('--link-color', settings.linkColor);
    document.documentElement.style.setProperty('--sidebar-background-color', settings.sidebarBackground);
    document.documentElement.style.setProperty('--sidebar-text-color', settings.sidebarText);
    document.documentElement.style.setProperty('--sidebar-hover-color', settings.sidebarHover);

    // Aplicar tema (claro/escuro)
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark-theme');
      document.documentElement.classList.remove('light-theme');
      // Salvar preferência no localStorage
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark-theme');
      document.documentElement.classList.add('light-theme');
      // Salvar preferência no localStorage
      localStorage.setItem('theme', 'light');
    }

    // Salvar todas as configurações
    this.saveSettings(settings);
  }

  // Método para alternar tema rapidamente
  toggleTheme() {
    const currentSettings = this.colorSettingsSubject.value;
    const newTheme = currentSettings.theme === 'dark' ? 'light' : 'dark';

    const updatedSettings = {
      ...currentSettings,
      theme: newTheme
    };

    this.updateColorSettings(updatedSettings);
    this.applyColorSettings();
  }

  // Método para carregar tema salvo
  loadSavedTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
      const currentSettings = this.colorSettingsSubject.value;
      const updatedSettings = {
        ...currentSettings,
        theme: savedTheme
      };
      this.updateColorSettings(updatedSettings);
      this.applyColorSettings();
    }
  }

  // Métodos para salvar e recuperar configurações gerais
  saveSettings(settings: any) {
    localStorage.setItem('appSettings', JSON.stringify(settings));
  }

  getSettings() {
    const settings = localStorage.getItem('appSettings');
    return settings ? JSON.parse(settings) : null;
  }
}

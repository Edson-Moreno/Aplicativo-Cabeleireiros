import { Injectable } from '@angular/core';
import { HttpClient, HttpErrorResponse, HttpParams, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

export interface User {
  id: number;
  username?: string;
  name?: string;
  email: string;
  userType?: 'admin' | 'hairdresser' | 'client';
  phone?: string;
  photoUrl?: string;
  role?: string;
}

export interface LoginResponse extends User {
  token: string;
}

export interface Hairdresser {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone: string;
  specialization: string[];
  rating: number;
  totalAppointments: number;
  totalEarnings: number;
  status: 'online' | 'offline' | 'busy';
  photoUrl?: string;
}

export interface Client {
  id: number;
  userId: number;
  name: string;
  email: string;
  phone: string;
  totalAppointments: number;
  totalSpent: number;
  rating: number;
  photoUrl?: string;
}

export interface Appointment {
  id: number;
  client_id: number;
  hairdresser_id: number;
  service_type: string;
  scheduled_at: string;
  duration_minutes: number;
  price: number;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
  client?: Client;
  hairdresser?: Hairdresser;
}

export interface CreateAppointmentRequest {
  hairdresserId: number;
  scheduledAt: string;
  durationMinutes: number;
  serviceType: string;
  price: number;
  notes?: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalClients: number;
  activeHairdressers: number;
  pendingAppointments: number;
  completedAppointments: number;
  systemUptime: number;
  averageRating: number;
  monthlyGrowth: number;
}

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private readonly API_BASE_URL = 'http://localhost:3333/api';

  constructor(private http: HttpClient) {}

  // Get authorization headers
  private getAuthHeaders(): HttpHeaders {
    const token = localStorage.getItem('auth_token');
    let headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if (token) {
      headers = headers.set('Authorization', `Bearer ${token}`);
    }

    return headers;
  }

  // Store auth token
  setAuthToken(token: string): void {
    localStorage.setItem('auth_token', token);
  }

  // Remove auth token
  removeAuthToken(): void {
    localStorage.removeItem('auth_token');
  }

  // Check if user is authenticated
  isAuthenticated(): boolean {
    return !!localStorage.getItem('auth_token');
  }

  // Generic error handler
  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'An unknown error occurred';

    if (error.error instanceof ErrorEvent) {
      // Client-side error
      errorMessage = error.error.message;
    } else {
      // Server-side error
      if (error.error?.message) {
        errorMessage = error.error.message;
      } else if (error.status === 0) {
        errorMessage = 'Unable to connect to server';
      } else {
        errorMessage = `Server error: ${error.status}`;
      }
    }

    console.error('API Error:', error);
    return throwError(() => new Error(errorMessage));
  }

  // Generic GET request
  private get<T>(endpoint: string, params?: HttpParams): Observable<T> {
    return this.http.get<T>(`${this.API_BASE_URL}${endpoint}`, {
      headers: this.getAuthHeaders(),
      params
    }).pipe(catchError(this.handleError));
  }

  // Generic POST request
  private post<T>(endpoint: string, data?: any): Observable<T> {
    return this.http.post<T>(`${this.API_BASE_URL}${endpoint}`, data, {
      headers: this.getAuthHeaders()
    }).pipe(catchError(this.handleError));
  }

  // Generic PUT request
  private put<T>(endpoint: string, data?: any): Observable<T> {
    return this.http.put<T>(`${this.API_BASE_URL}${endpoint}`, data, {
      headers: this.getAuthHeaders()
    }).pipe(catchError(this.handleError));
  }

  // Generic DELETE request
  private delete<T>(endpoint: string): Observable<T> {
    return this.http.delete<T>(`${this.API_BASE_URL}${endpoint}`, {
      headers: this.getAuthHeaders()
    }).pipe(catchError(this.handleError));
  }

  // Authentication endpoints
  login(credentials: { email: string; password: string; rememberMe?: boolean }): Observable<ApiResponse<LoginResponse>> {
    return this.post<ApiResponse<LoginResponse>>('/auth/login', credentials).pipe(
      map(response => {
        if (response.success && response.data?.token) {
          this.setAuthToken(response.data.token);
        }
        return response;
      })
    );
  }

  register(userData: any): Observable<ApiResponse<LoginResponse>> {
    return this.post<ApiResponse<LoginResponse>>('/auth/register', userData).pipe(
      map(response => {
        if (response.success && response.data?.token) {
          this.setAuthToken(response.data.token);
        }
        return response;
      })
    );
  }

  logout(): Observable<ApiResponse> {
    return this.post<ApiResponse>('/auth/logout').pipe(
      map(response => {
        if (response.success) {
          this.removeAuthToken();
        }
        return response;
      })
    );
  }

  // User management endpoints
  getUsers(params?: { userType?: string; page?: number; limit?: number }): Observable<ApiResponse<User[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<User[]>>('/users', httpParams);
  }

  getUser(id: number): Observable<ApiResponse<User>> {
    return this.get<ApiResponse<User>>(`/users/${id}`);
  }

  updateUser(id: number, userData: Partial<User>): Observable<ApiResponse<User>> {
    return this.put<ApiResponse<User>>(`/users/${id}`, userData);
  }

  deleteUser(id: number): Observable<ApiResponse> {
    return this.delete<ApiResponse>(`/users/${id}`);
  }

  // Hairdresser endpoints
  getHairdressers(params?: { status?: string; page?: number; limit?: number }): Observable<ApiResponse<Hairdresser[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<Hairdresser[]>>('/hairdressers', httpParams);
  }

  getHairdresser(id: number): Observable<ApiResponse<Hairdresser>> {
    return this.get<ApiResponse<Hairdresser>>(`/hairdressers/${id}`);
  }

  updateHairdresser(id: number, data: Partial<Hairdresser>): Observable<ApiResponse<Hairdresser>> {
    return this.put<ApiResponse<Hairdresser>>(`/hairdressers/${id}`, data);
  }

  // Client endpoints
  getClients(params?: { page?: number; limit?: number }): Observable<ApiResponse<Client[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<Client[]>>('/clients', httpParams);
  }

  getClient(id: number): Observable<ApiResponse<Client>> {
    return this.get<ApiResponse<Client>>(`/clients/${id}`);
  }

  updateClient(id: number, data: Partial<Client>): Observable<ApiResponse<Client>> {
    return this.put<ApiResponse<Client>>(`/clients/${id}`, data);
  }

  // Appointment endpoints
  getAppointments(params?: {
    status?: string;
    date?: string;
    hairdresserId?: number;
    clientId?: number;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<Appointment[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<Appointment[]>>('/appointments', httpParams);
  }

  getAppointment(id: number): Observable<ApiResponse<Appointment>> {
    return this.get<ApiResponse<Appointment>>(`/appointments/${id}`);
  }

  createAppointment(appointment: CreateAppointmentRequest): Observable<ApiResponse<Appointment>> {
    return this.post<ApiResponse<Appointment>>('/appointments', appointment);
  }

  updateAppointment(id: number, data: Partial<Appointment>): Observable<ApiResponse<Appointment>> {
    return this.put<ApiResponse<Appointment>>(`/appointments/${id}`, data);
  }

  deleteAppointment(id: number): Observable<ApiResponse> {
    return this.delete<ApiResponse>(`/appointments/${id}`);
  }

  // Dashboard endpoints
  getDashboardStats(): Observable<ApiResponse<DashboardStats>> {
    return this.get<ApiResponse<DashboardStats>>('/dashboard/stats');
  }

  getTodaysAppointments(): Observable<ApiResponse<Appointment[]>> {
    return this.get<ApiResponse<Appointment[]>>('/dashboard/today-appointments');
  }

  getRevenueData(period: 'week' | 'month' | 'year' = 'month'): Observable<ApiResponse<any[]>> {
    return this.get<ApiResponse<any[]>>(`/dashboard/revenue?period=${period}`);
  }

  getAppointmentStats(): Observable<ApiResponse<any>> {
    return this.get<ApiResponse<any>>('/dashboard/appointment-stats');
  }

  // Notification endpoints
  getNotifications(params?: { unread?: boolean; page?: number; limit?: number }): Observable<ApiResponse<any[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<any[]>>('/notifications', httpParams);
  }

  markNotificationAsRead(id: number): Observable<ApiResponse> {
    return this.put<ApiResponse>(`/notifications/${id}/read`, {});
  }

  // System endpoints
  getSystemInfo(): Observable<ApiResponse<any>> {
    return this.get<ApiResponse<any>>('/system/info');
  }

  getSystemLogs(params?: { level?: string; date?: string; page?: number; limit?: number }): Observable<ApiResponse<any[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<any[]>>('/system/logs', httpParams);
  }

  // Health check
  healthCheck(): Observable<ApiResponse> {
    return this.get<ApiResponse>('/health');
  }

  // Message endpoints
  getMessages(params?: {
    appointmentId?: number;
    userId?: number;
    page?: number;
    limit?: number;
  }): Observable<ApiResponse<any[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<any[]>>('/messages', httpParams);
  }

  getMessage(id: number): Observable<ApiResponse<any>> {
    return this.get<ApiResponse<any>>(`/messages/${id}`);
  }

  sendMessage(message: {
    receiverId: number;
    appointmentId?: number;
    content: string;
    messageType?: string;
  }): Observable<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/messages', message);
  }

  markMessageAsRead(id: number): Observable<ApiResponse> {
    return this.put<ApiResponse>(`/messages/${id}/read`, {});
  }

  getConversations(): Observable<ApiResponse<any[]>> {
    return this.get<ApiResponse<any[]>>('/messages/conversations/list');
  }

  // Rating endpoints
  getRatings(params?: { hairdresserId?: number; page?: number; limit?: number }): Observable<ApiResponse<any[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<any[]>>('/ratings', httpParams);
  }

  createRating(rating: {
    appointmentId: number;
    rating: number;
    comment?: string;
    photos?: string[];
    isAnonymous?: boolean;
  }): Observable<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/ratings', rating);
  }

  getRatingsByHairdresser(hairdresserId: number, params?: { page?: number; limit?: number }): Observable<ApiResponse<any[]>> {
    let httpParams = new HttpParams();
    if (params) {
      Object.keys(params).forEach(key => {
        if (params[key as keyof typeof params] !== undefined) {
          httpParams = httpParams.set(key, params[key as keyof typeof params]!.toString());
        }
      });
    }
    return this.get<ApiResponse<any[]>>(`/ratings/hairdresser/${hairdresserId}`, httpParams);
  }

  // Availability endpoints
  getAvailability(): Observable<ApiResponse<any[]>> {
    return this.get<ApiResponse<any[]>>('/availability');
  }

  createAvailability(availability: {
    dayOfWeek: string;
    startTime: string;
    endTime: string;
  }): Observable<ApiResponse<any>> {
    return this.post<ApiResponse<any>>('/availability', availability);
  }

  updateAvailability(id: number, availability: Partial<{
    startTime: string;
    endTime: string;
    isActive: boolean;
  }>): Observable<ApiResponse<any>> {
    return this.put<ApiResponse<any>>(`/availability/${id}`, availability);
  }

  deleteAvailability(id: number): Observable<ApiResponse<any>> {
    return this.delete<ApiResponse<any>>(`/availability/${id}`);
  }
}
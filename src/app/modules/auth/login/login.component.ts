import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { ApiService } from '../../../core/services/api.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  isLoading = false;
  showPassword = false;
  loginError = '';

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private apiService: ApiService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkIfAlreadyLoggedIn();
  }

  private checkIfAlreadyLoggedIn(): void {
    // For now, just continue to login form
    // In the future, check localStorage or session for authentication
  }

  private initForm(): void {
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      rememberMe: [false]
    });
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
  }

  async onSubmit(): Promise<void> {
    if (this.loginForm.valid) {
      this.isLoading = true;
      this.loginError = '';

      const { email, password, rememberMe } = this.loginForm.value;

      try {
        const response = await this.apiService.login({ email, password, rememberMe }).toPromise();

        if (response && response.success && response.data) {
           // Redirect based on user role
           const userRole = (response.data as any).user?.role || response.data.role || 'client';
           this.redirectBasedOnUserType(userRole);
         } else {
           this.loginError = (response && response.message) || 'Erro no login';
         }
      } catch (error: any) {
        console.error('Login error:', error);
        this.loginError = error.error?.message || 'Erro interno do servidor';
      } finally {
        this.isLoading = false;
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private redirectBasedOnUserType(userType: string): void {
     switch (userType) {
       case 'admin':
         this.router.navigate(['/admin/dashboard']);
         break;
       case 'hairdresser':
         this.router.navigate(['/hairdressers/dashboard']);
         break;
       case 'client':
         this.router.navigate(['/clients']);
         break;
       default:
         this.router.navigate(['/']);
     }
   }

  private markFormGroupTouched(): void {
    Object.keys(this.loginForm.controls).forEach(key => {
      const control = this.loginForm.get(key);
      control?.markAsTouched();
    });
  }

  get email() { return this.loginForm.get('email'); }
  get password() { return this.loginForm.get('password'); }

  // Demo credentials for testing
  setDemoCredentials(userType: string): void {
    switch (userType) {
      case 'admin':
        this.loginForm.patchValue({
          email: 'admin@teste.com',
          password: '123456'
        });
        break;
      case 'client':
        this.loginForm.patchValue({
          email: 'cliente@teste.com',
          password: '123456'
        });
        break;
      case 'hairdresser':
        this.loginForm.patchValue({
          email: 'cabeleireiro@teste.com',
          password: '123456'
        });
        break;
    }
  }
}
import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';

@Component({
  selector: 'app-hairdresser-creation',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule],
  templateUrl: './hairdresser-creation.component.html',
  styleUrls: ['./hairdresser-creation.component.scss']
})
export class HairdresserCreationComponent {
  @Output() closeModal = new EventEmitter<void>();
  @Output() hairdresserCreated = new EventEmitter<any>();

  hairdresserForm: FormGroup;
  isLoading = false;
  showSuccessMessage = false;
  errorMessage = '';

  constructor(private fb: FormBuilder) {
    this.hairdresserForm = this.fb.group({
      firstName: ['', [Validators.required, Validators.minLength(2)]],
      lastName: ['', [Validators.required, Validators.minLength(2)]],
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
      confirmPassword: ['', [Validators.required]],
      phone: ['', [Validators.required, Validators.pattern(/^[\+]?[1-9][\d]{0,15}$/)]],
      specialty: ['', [Validators.required]],
      experience: ['', [Validators.required, Validators.min(0)]],
      bio: ['', [Validators.maxLength(500)]]
    }, { validators: this.passwordMatchValidator });
  }

  passwordMatchValidator(form: FormGroup) {
    const password = form.get('password');
    const confirmPassword = form.get('confirmPassword');

    if (password && confirmPassword && password.value !== confirmPassword.value) {
      confirmPassword.setErrors({ passwordMismatch: true });
      return { passwordMismatch: true };
    }

    return null;
  }

  get formControls() {
    return this.hairdresserForm.controls;
  }

  async onSubmit() {
    if (this.hairdresserForm.valid) {
      this.isLoading = true;
      this.errorMessage = '';

      try {
        // Simulate API call delay
        await new Promise(resolve => setTimeout(resolve, 2000));

        const formData = this.hairdresserForm.value;

        // Prepare user data for registration
        const userData = {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          password: formData.password,
          userType: 'hairdresser',
          phone: formData.phone,
          specialty: formData.specialty,
          experience: formData.experience,
          bio: formData.bio,
          profileComplete: false
        };

        // Simulate successful registration
        this.showSuccessMessage = true;

        // Emit the created hairdresser data
        this.hairdresserCreated.emit({
          ...userData,
          id: Date.now().toString(),
          createdAt: new Date()
        });

        // Close modal after 2 seconds
        setTimeout(() => {
          this.closeModal.emit();
        }, 2000);

      } catch (error) {
        this.errorMessage = 'Erro interno do servidor. Tente novamente.';
        console.error('Error creating hairdresser:', error);
      } finally {
        this.isLoading = false;
      }
    } else {
      this.markFormGroupTouched();
    }
  }

  private markFormGroupTouched() {
    Object.keys(this.hairdresserForm.controls).forEach(key => {
      const control = this.hairdresserForm.get(key);
      control?.markAsTouched();
    });
  }

  onClose() {
    this.closeModal.emit();
  }

  getFieldError(fieldName: string): string {
    const control = this.hairdresserForm.get(fieldName);
    if (control?.errors && control.touched) {
      if (control.errors['required']) {
        return 'Este campo é obrigatório';
      }
      if (control.errors['email']) {
        return 'Email inválido';
      }
      if (control.errors['minlength']) {
        return `Mínimo ${control.errors['minlength'].requiredLength} caracteres`;
      }
      if (control.errors['maxlength']) {
        return `Máximo ${control.errors['maxlength'].requiredLength} caracteres`;
      }
      if (control.errors['pattern']) {
        return 'Formato inválido';
      }
      if (control.errors['passwordMismatch']) {
        return 'As senhas não coincidem';
      }
      if (control.errors['min']) {
        return 'Valor deve ser maior que 0';
      }
    }
    return '';
  }
}
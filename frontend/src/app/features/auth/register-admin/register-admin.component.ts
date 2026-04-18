import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ReactiveFormsModule,
  FormBuilder,
  FormGroup,
  Validators,
  FormsModule,
} from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

// Validador personalizado para confirmar contraseña
function MustMatch(controlName: string, matchingControlName: string) {
  return (formGroup: FormGroup) => {
    const control = formGroup.controls[controlName];
    const matchingControl = formGroup.controls[matchingControlName];

    if (matchingControl.errors && !matchingControl.errors['mustMatch']) {
      return;
    }

    if (control.value !== matchingControl.value) {
      matchingControl.setErrors({ mustMatch: true });
    } else {
      matchingControl.setErrors(null);
    }
  };
}

@Component({
  selector: 'app-register-admin',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, FormsModule, RouterModule],
  templateUrl: './register-admin.component.html',
  styleUrls: ['./register-admin.component.scss'],
})
export class RegisterAdminComponent implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  showPassword = false;
  showConfirmPassword = false;

  // Estados de verificación
  showVerificationModal = false;
  verificationEmail = '';
  solicitudId = '';
  verificationCode = '';
  verificationError = '';
  verificationLoading = false;
  verificationSuccess = false;
  successMessage = '';

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    this.registerForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        telefono: [''],
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
        mensaje: ['', [Validators.required, Validators.minLength(20)]],
      },
      {
        validator: MustMatch('password', 'confirmPassword'),
      }
    );
  }

  get f() {
    return this.registerForm.controls;
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  toggleConfirmPassword(): void {
    this.showConfirmPassword = !this.showConfirmPassword;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;

    const registerData = {
      nombre: this.f['nombre'].value,
      email: this.f['email'].value,
      telefono: this.f['telefono'].value || undefined,
      password: this.f['password'].value,
      mensaje: this.f['mensaje'].value,
    };

    console.log('📝 Registrando solicitud de administrador:', registerData);

    this.authService.registerAdmin(registerData).subscribe({
      next: (response) => {
        console.log('✅ Solicitud creada exitosamente:', response);
        this.loading = false;

        // Guardar datos para verificación
        this.verificationEmail = response.email;
        this.solicitudId = response.solicitudId;

        // Mostrar modal de verificación
        this.showVerificationModal = true;
      },
      error: (error) => {
        console.error('❌ Error al crear solicitud:', error);
        this.loading = false;
        this.error = error.error?.message || 'Error al procesar la solicitud. Intenta nuevamente.';
      },
    });
  }

  onVerifyCode(): void {
    if (!this.verificationCode || this.verificationCode.length !== 6) {
      this.verificationError = 'El código debe tener 6 dígitos';
      return;
    }

    this.verificationLoading = true;
    this.verificationError = '';

    const verifyData = {
      email: this.verificationEmail,
      code: this.verificationCode,
    };

    console.log('🔍 Verificando código:', verifyData);

    this.authService.verifyAdminEmail(verifyData).subscribe({
      next: (response) => {
        console.log('✅ Email verificado:', response);
        this.verificationLoading = false;
        this.verificationError = '';

        // Mostrar estado de éxito
        this.verificationSuccess = true;
        this.successMessage = response.message;
      },
      error: (error) => {
        console.error('❌ Error al verificar código:', error);
        this.verificationLoading = false;
        this.verificationError = error.error?.message || 'Código inválido o expirado';
      },
    });
  }

  onlyNumbers(event: KeyboardEvent): boolean {
    const charCode = event.which ? event.which : event.keyCode;
    if (charCode > 31 && (charCode < 48 || charCode > 57)) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  closeVerificationModal(): void {
    if (this.verificationSuccess) {
      // Si fue exitoso, redirigir a prelogin
      this.router.navigate(['/prelogin']);
    }
    this.showVerificationModal = false;
    this.verificationCode = '';
    this.verificationError = '';
    this.verificationSuccess = false;
  }

  goToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { type: 'admin' } });
  }
}

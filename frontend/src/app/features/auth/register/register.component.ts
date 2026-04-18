import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService, RegisterResponse } from '../../../core/services/auth.service';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './register.component.html',
  styleUrls: ['./register.component.scss'],
})
export class RegisterComponent implements OnInit {
  registerForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  success = '';
  userType: 'user' | 'admin' | 'company' = 'user'; // Tipo de usuario desde query params
  showPassword = false;
  showConfirmPassword = false;

  // Estados de verificación
  showVerificationModal = false;
  verificationEmail = '';
  verificationUserId = '';
  reenviosRestantes = 3;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Obtener tipo de usuario desde query params
    this.route.queryParams.subscribe((params) => {
      this.userType = params['type'] || 'user';
    });

    this.registerForm = this.formBuilder.group(
      {
        nombre: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        telefono: [''], // Opcional
        password: ['', [Validators.required, Validators.minLength(8)]],
        confirmPassword: ['', Validators.required],
      },
      {
        validator: this.mustMatch('password', 'confirmPassword'),
      }
    );
  }

  mustMatch(controlName: string, matchingControlName: string) {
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

  get f() {
    return this.registerForm.controls;
  }

  goBack(): void {
    // Regresar al selector de tipo de usuario
    this.router.navigate(['/prelogin']);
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
    this.success = '';

    if (this.registerForm.invalid) {
      return;
    }

    this.loading = true;

    // Preparar datos para enviar al backend
    const registerData = {
      nombre: this.f['nombre'].value,
      email: this.f['email'].value,
      password: this.f['password'].value,
      telefono: this.f['telefono'].value || undefined,
    };

    console.log('Registrando usuario:', registerData);

    // Llamar al servicio de registro
    this.authService.registerUser(registerData).subscribe({
      next: (response: RegisterResponse) => {
        this.loading = false;
        this.handleRegisterResponse(response);
      },
      error: (error) => {
        this.loading = false;
        console.error('Error en registro:', error);

        // Manejar respuesta de bloqueo (viene como error 400)
        if (error.error && error.error.blocked) {
          this.error = `${error.error.message} Bloqueado por ${error.error.hoursRemaining} horas.`;
        } else {
          this.error = error.error?.message || 'Error al registrar usuario. Intenta nuevamente.';
        }
      },
    });
  }

  /**
   * Maneja las diferentes respuestas del backend
   */
  private handleRegisterResponse(response: RegisterResponse): void {
    // Caso 1: Usuario nuevo - requiere verificación
    if (response.requiresVerification && response.userId) {
      this.success = response.message;
      this.verificationEmail = response.email;
      this.verificationUserId = response.userId;
      this.reenviosRestantes = response.reenviosRestantes || 3;
      this.showVerificationModal = true;
      return;
    }

    // Caso 2: Cuenta existente verificada - redirigir a login
    if (response.requiresLogin) {
      this.success = response.message;
      setTimeout(() => {
        this.router.navigate(['/login'], { queryParams: { type: 'user' } });
      }, 2000);
      return;
    }

    // Caso 3: Cuenta no verificada - código reenviado
    if (response.codeResent) {
      this.success = response.message;
      this.verificationEmail = response.email;
      this.verificationUserId = response.userId || '';
      this.reenviosRestantes = response.reenviosRestantes || 0;
      this.showVerificationModal = true;

      if (this.reenviosRestantes === 0) {
        this.error =
          'Este fue tu último intento. Tu cuenta será bloqueada si intentas reenviar nuevamente.';
      }
      return;
    }

    // Caso 4: Cuenta OAuth existente
    if (response.accountType === 'oauth') {
      this.error = `${response.message} Por favor, inicia sesión con ${response.proveedor}.`;
      return;
    }

    // Caso 5: Respuesta bloqueada (debería manejarse en error, pero por si acaso)
    if (response.blocked) {
      this.error = `${response.message} Bloqueado por ${response.hoursRemaining} horas.`;
      return;
    }

    // Caso por defecto
    this.success = response.message;
  }

  /**
   * Permite solo números en el input de código
   */
  onlyNumbers(event: KeyboardEvent): boolean {
    const charCode = event.charCode;
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
      return false;
    }
    return true;
  }

  /**
   * Verifica el código de 6 dígitos y hace login automático
   */
  verifyCode(code: string): void {
    if (!code || code.length !== 6) {
      this.error = 'Por favor, ingresa el código de 6 dígitos';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService
      .verifyEmail({
        email: this.verificationEmail,
        code: code,
      })
      .subscribe({
        next: (response) => {
          this.success = '✅ ' + response.message;

          // Ahora hacer login automático con la contraseña guardada
          const password = this.registerForm.get('password')?.value;

          if (password) {
            this.success += ' Iniciando sesión...';

            // Mapear userType a tipo_usuario
            const tipoUsuarioMap: { [key: string]: string } = {
              user: 'usuario',
              admin: 'admin',
              company: 'empresa',
            };
            const tipoUsuario = tipoUsuarioMap[this.userType] || 'usuario';

            // Login automático
            this.authService.login(this.verificationEmail, password, tipoUsuario).subscribe({
              next: (loginResponse) => {
                this.loading = false;
                this.success = '✅ Cuenta verificada e iniciada sesión exitosamente!';

                // Redirigir al dashboard del usuario después de 1 segundo
                setTimeout(() => {
                  this.showVerificationModal = false;

                  // Redirigir según tipo de usuario
                  let redirectUrl = '/usuario/dashboard';
                  if (this.userType === 'admin') {
                    redirectUrl = '/admin/dashboard';
                  } else if (this.userType === 'company') {
                    redirectUrl = '/empresa/dashboard';
                  }

                  this.router.navigate([redirectUrl]);
                }, 1000);
              },
              error: (loginError) => {
                this.loading = false;
                // Si falla el login automático, redirigir al login manual
                this.success = '✅ Email verificado. Redirigiendo al login...';
                setTimeout(() => {
                  this.showVerificationModal = false;
                  this.router.navigate(['/login'], { queryParams: { type: this.userType } });
                }, 2000);
              },
            });
          } else {
            // Si no hay contraseña guardada, redirigir al login manual
            this.loading = false;
            this.success = '✅ Email verificado. Redirigiendo al login...';
            setTimeout(() => {
              this.showVerificationModal = false;
              this.router.navigate(['/login'], { queryParams: { type: this.userType } });
            }, 2000);
          }
        },
        error: (error) => {
          this.loading = false;
          this.error = error.error?.message || 'Código inválido. Intenta nuevamente.';
        },
      });
  }

  /**
   * Reenvía el código de verificación
   */
  resendCode(): void {
    if (this.reenviosRestantes === 0) {
      this.error = 'Has excedido el límite de reenvíos. Tu cuenta está bloqueada.';
      return;
    }

    this.loading = true;
    this.error = '';
    this.success = '';

    this.authService
      .resendVerificationCode({
        email: this.verificationEmail,
      })
      .subscribe({
        next: (response) => {
          this.loading = false;
          this.success = '✅ ' + response.message;
          this.reenviosRestantes = response.reenviosRestantes || 0;

          if (response.warning) {
            this.error = '⚠️ ' + response.warning;
          }
        },
        error: (error) => {
          this.loading = false;

          // Manejar bloqueo
          if (error.error && error.error.blocked) {
            this.error = `${error.error.message} Bloqueado por ${error.error.hoursRemaining} horas.`;
            this.reenviosRestantes = 0;
          } else {
            this.error = error.error?.message || 'Error al reenviar código.';
          }
        },
      });
  }
}

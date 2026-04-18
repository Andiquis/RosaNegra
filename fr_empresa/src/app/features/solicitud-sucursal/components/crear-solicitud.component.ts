import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { SolicitudSucursalService } from '../services/solicitud-sucursal.service';
import { CrearSolicitudDto } from '../models/solicitud.model';

@Component({
  selector: 'app-crear-solicitud',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './crear-solicitud.component.html',
  styleUrls: ['./crear-solicitud.component.scss'],
})
export class CrearSolicitudComponent implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly router = inject(Router);
  private readonly authService = inject(AuthService);
  private readonly solicitudService = inject(SolicitudSucursalService);

  solicitudForm!: FormGroup;
  isAuthenticated = signal<boolean>(false);
  isLoading = signal<boolean>(false);
  errorMessage = signal<string>('');
  successMessage = signal<string>('');
  showAuthOptions = signal<boolean>(false);

  ngOnInit(): void {
    this.checkAuthentication();
    this.initForm();
  }

  private checkAuthentication(): void {
    const authenticated = this.authService.isAuthenticated();
    this.isAuthenticated.set(authenticated);

    if (!authenticated) {
      this.showAuthOptions.set(true);
    }
  }

  private initForm(): void {
    this.solicitudForm = this.fb.group({
      codigo_sucursal: ['', [Validators.required, Validators.maxLength(20)]],
      mensaje_usuario: ['', [Validators.maxLength(500)]],
    });
  }

  onSubmit(): void {
    if (this.solicitudForm.invalid) {
      this.markFormGroupTouched(this.solicitudForm);
      return;
    }

    if (!this.isAuthenticated()) {
      this.errorMessage.set('Debes iniciar sesión o registrarte para enviar una solicitud');
      this.showAuthOptions.set(true);
      return;
    }

    this.isLoading.set(true);
    this.errorMessage.set('');
    this.successMessage.set('');

    const dto: CrearSolicitudDto = this.solicitudForm.value;

    this.solicitudService.crearSolicitud(dto).subscribe({
      next: (response) => {
        this.isLoading.set(false);
        this.successMessage.set(
          '¡Solicitud enviada exitosamente! El administrador la revisará pronto.'
        );
        this.solicitudForm.reset();

        // Redirigir a mis solicitudes después de 3 segundos
        setTimeout(() => {
          this.router.navigate(['/solicitudes/mis-solicitudes']);
        }, 3000);
      },
      error: (error) => {
        this.isLoading.set(false);
        this.errorMessage.set(
          error.error?.message || 'Error al enviar la solicitud. Intenta nuevamente.'
        );
      },
    });
  }

  goToLogin(): void {
    // Guardar el código de sucursal en sessionStorage para recuperarlo después del login
    const codigoSucursal = this.solicitudForm.get('codigo_sucursal')?.value;
    if (codigoSucursal) {
      sessionStorage.setItem('pending_sucursal_code', codigoSucursal);
    }
    this.router.navigate(['/auth/login'], {
      queryParams: { returnUrl: '/solicitudes/crear' },
    });
  }

  goToRegister(): void {
    // Guardar el código de sucursal en sessionStorage para recuperarlo después del registro
    const codigoSucursal = this.solicitudForm.get('codigo_sucursal')?.value;
    if (codigoSucursal) {
      sessionStorage.setItem('pending_sucursal_code', codigoSucursal);
    }
    this.router.navigate(['/auth/register'], {
      queryParams: { returnUrl: '/solicitudes/crear' },
    });
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach((key) => {
      const control = formGroup.get(key);
      control?.markAsTouched();
    });
  }

  // Getters para validación
  get codigoSucursal() {
    return this.solicitudForm.get('codigo_sucursal');
  }

  get mensajeUsuario() {
    return this.solicitudForm.get('mensaje_usuario');
  }
}

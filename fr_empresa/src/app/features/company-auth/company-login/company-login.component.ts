import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CompanyAuthService } from '../../../core/services/company-auth.service';

@Component({
  selector: 'app-company-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './company-login.component.html',
  styleUrls: ['./company-login.component.scss'],
})
export class CompanyLoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  showPassword = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private companyAuthService: CompanyAuthService
  ) {}

  ngOnInit(): void {
    console.log('🏢 [CompanyLoginComponent] Inicializando...');

    // Verificar si ya hay una sesión activa
    if (this.companyAuthService.isCompanyAuthenticated()) {
      console.log('✅ [CompanyLoginComponent] Sesión activa, redirigiendo...');
      this.router.navigate(['/company-dashboard']);
      return;
    }

    // Crear formulario
    this.loginForm = this.formBuilder.group({
      codigoSucursal: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  goBack(): void {
    this.router.navigate(['/prelogin']);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    // Validar formulario
    if (this.loginForm.invalid) {
      console.warn('⚠️ [CompanyLoginComponent] Formulario inválido');
      return;
    }

    this.loading = true;
    const { codigoSucursal, password } = this.loginForm.value;

    console.log('🔐 [CompanyLoginComponent] Intentando login:', { codigoSucursal });

    this.companyAuthService.login(codigoSucursal, password).subscribe({
      next: (response) => {
        console.log('✅ [CompanyLoginComponent] Login exitoso:', response.company.nombreSucursal);
        this.loading = false;

        // Redirigir al dashboard de empresa
        this.router.navigate(['/company-dashboard']);
      },
      error: (error) => {
        console.error('❌ [CompanyLoginComponent] Error en login:', error);
        this.loading = false;

        // Manejar diferentes tipos de errores
        if (error.status === 401) {
          this.error = 'Código de sucursal o contraseña incorrectos';
        } else if (error.status === 403) {
          this.error = 'Sucursal no autorizada o inactiva';
        } else if (error.status === 0) {
          this.error = 'No se puede conectar con el servidor';
        } else {
          this.error =
            error.error?.message || 'Error al iniciar sesión. Por favor, intenta de nuevo.';
        }
      },
    });
  }
}

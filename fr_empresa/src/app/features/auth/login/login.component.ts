import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss'],
})
export class LoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  returnUrl = '';
  userType: 'admin' | 'company' | 'user' = 'admin'; // Tipo de usuario desde query params
  showPassword = false;

  // Para mostrar mensaje de aprobación pendiente
  showPendingApprovalMessage = false;
  pendingApprovalEmail = '';
  resendingApproval = false;
  resendSuccess = false;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    console.log('🔧 [LoginComponent] Inicializando...');

    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });

    // Obtener tipo de usuario desde query params
    this.route.queryParams.subscribe((params) => {
      console.log('📋 [LoginComponent] Query Params recibidos:', params);
      this.userType = params['type'] || 'admin';
      console.log('👤 [LoginComponent] User Type:', this.userType);
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
    console.log('🔗 [LoginComponent] Return URL:', this.returnUrl);
  }

  get f() {
    return this.loginForm.controls;
  }

  goBack(): void {
    // Regresar al selector de tipo de usuario
    this.router.navigate(['/prelogin']);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;

    // Mapear userType a tipo_usuario que espera el backend
    const tipoUsuarioMap: { [key: string]: string } = {
      admin: 'admin',
      company: 'empresa',
      user: 'usuario',
    };

    const tipoUsuario = tipoUsuarioMap[this.userType] || 'usuario';
    const email = this.f['username'].value;
    const password = this.f['password'].value;

    console.log('Iniciando sesión como:', tipoUsuario);

    this.authService.login(email, password, tipoUsuario).subscribe({
      next: (response) => {
        console.log('Login exitoso:', response);

        // Redirigir según el tipo de usuario
        let redirectUrl = this.returnUrl;
        if (redirectUrl === '/dashboard') {
          // Redirección por defecto según rol
          if (this.userType === 'admin') {
            redirectUrl = '/admin/dashboard';
          } else if (this.userType === 'company') {
            redirectUrl = '/empresa/dashboard';
          } else if (this.userType === 'user') {
            redirectUrl = '/usuario/dashboard';
          }
        }

        this.router.navigate([redirectUrl]);
      },
      error: (error) => {
        console.error('Error en login:', error);

        // Detectar si es un error de solicitud pendiente de aprobación
        if (error.status === 403 && error.error?.message?.includes('pendiente de aprobación')) {
          this.showPendingApprovalMessage = true;
          this.pendingApprovalEmail = email;
          this.error = '';
        } else {
          this.error =
            error.error?.message || 'Error al iniciar sesión. Verifica tus credenciales.';
          this.showPendingApprovalMessage = false;
        }

        this.loading = false;
      },
    });
  }

  /**
   * Reenviar solicitud de aprobación
   */
  resendApprovalRequest(): void {
    if (!this.pendingApprovalEmail) {
      return;
    }

    this.resendingApproval = true;
    this.resendSuccess = false;

    this.authService.resendAdminApprovalRequest(this.pendingApprovalEmail).subscribe({
      next: (response) => {
        console.log('✅ Solicitud reenviada:', response);
        this.resendSuccess = true;
        this.resendingApproval = false;
      },
      error: (error) => {
        console.error('❌ Error al reenviar solicitud:', error);
        this.error = error.error?.message || 'Error al reenviar la solicitud';
        this.resendingApproval = false;
      },
    });
  }
}

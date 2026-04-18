import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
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
  showPassword = false;

  // Para mostrar mensaje de aprobación pendiente (cuando superadmin debe aprobar a alguien)
  showPendingApprovalMessage = false;
  pendingApprovalEmail = '';
  resendingApproval = false;
  resendSuccess = false;

  // Para manejar aprobación pendiente desde email
  pendingAction: { action: string; token: string } | null = null;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('👑 [LoginComponent] Inicializando - Portal de Super Administrador');

    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });

    // Verificar si hay una acción pendiente (aprobar/rechazar admin desde email)
    this.route.queryParams.subscribe((params) => {
      console.log('📋 [LoginComponent] Query Params recibidos:', params);

      const action = params['action'];
      const token = params['token'];

      if (action && token) {
        this.pendingAction = { action, token };
        console.log('✅ [LoginComponent] Acción pendiente detectada:', this.pendingAction);

        // Verificar si el usuario ya está logueado
        this.authService.currentUser.subscribe((user: any) => {
          if (user && user.roles?.includes('superadmin')) {
            console.log('✅ [LoginComponent] Usuario ya logueado como superadmin, redirigiendo...');
            // Usuario ya está logueado, redirigir directamente a la aprobación
            setTimeout(() => {
              this.router.navigate([`/dashboard/approve-request/${token}`]);
            }, 300);
          }
        });
      } else {
        console.log('ℹ️ [LoginComponent] No hay acción pendiente');
      }
    });

    this.returnUrl = this.route.snapshot.queryParams['returnUrl'] || '/dashboard';
    console.log('🔗 [LoginComponent] Return URL:', this.returnUrl);
  }

  get f() {
    return this.loginForm.controls;
  }

  goBack(): void {
    // Regresar al home de superadmin
    this.router.navigate(['/home']);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    const startTime = Date.now();
    this.submitted = true;
    this.error = '';
    this.cdr.detectChanges();

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.cdr.detectChanges();

    const email = this.f['username'].value;
    const password = this.f['password'].value;

    console.log('👑 Iniciando sesión como superadmin');

    this.authService.login(email, password, 'superadmin').subscribe({
      next: (response: any) => {
        const duration = Date.now() - startTime;
        console.log(`✅ Login exitoso en ${duration}ms:`, response);

        // Si hay una acción pendiente, redirigir a la página de aprobación
        if (this.pendingAction) {
          const { action, token } = this.pendingAction;
          console.log('🔀 [LoginComponent] Redirigiendo a aprobación con token:', token);
          if (action === 'approve' || action === 'reject') {
            setTimeout(() => {
              this.router.navigate([`/dashboard/approve-request/${token}`]);
            }, 300);
            return;
          }
        }

        // Redirigir al dashboard de superadmin
        const redirectUrl = this.returnUrl === '/dashboard' ? '/dashboard' : this.returnUrl;

        this.router.navigate([redirectUrl]);
      },
      error: (error: any) => {
        const duration = Date.now() - startTime;
        console.error(`❌ Error en login después de ${duration}ms:`, error);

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
        this.cdr.detectChanges();
      },
    });
  }

  /**
   * Reenviar solicitud de aprobación a los superadmins
   */
  resendApprovalRequest(): void {
    if (!this.pendingApprovalEmail) {
      return;
    }

    this.resendingApproval = true;
    this.resendSuccess = false;

    this.authService.resendAdminApprovalRequest(this.pendingApprovalEmail).subscribe({
      next: (response: any) => {
        console.log('✅ Solicitud reenviada:', response);
        this.resendSuccess = true;
        this.resendingApproval = false;
        this.cdr.detectChanges();
      },
      error: (error: any) => {
        console.error('❌ Error al reenviar solicitud:', error);
        this.error = error.error?.message || 'Error al reenviar la solicitud';
        this.resendingApproval = false;
        this.cdr.detectChanges();
      },
    });
  }
}

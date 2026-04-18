import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-superadmin-approval-login',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule],
  templateUrl: './superadmin-approval-login.component.html',
  styleUrls: ['./superadmin-approval-login.component.scss'],
})
export class SuperadminApprovalLoginComponent implements OnInit {
  loginForm!: FormGroup;
  loading = false;
  submitted = false;
  error = '';
  showPassword = false;

  // Acción pendiente
  action: 'approve' | 'reject' = 'approve';
  token: string = '';
  requestInfo: any = null;

  constructor(
    private formBuilder: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    console.log('🔧 [SuperadminApprovalLogin] Inicializando...');

    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });

    // Obtener acción y token desde query params
    this.route.queryParams.subscribe((params) => {
      console.log('📋 [SuperadminApprovalLogin] Query Params:', params);

      this.action = params['action'] || 'approve';
      this.token = params['token'] || '';

      console.log('✅ [SuperadminApprovalLogin] Acción:', this.action);
      console.log('✅ [SuperadminApprovalLogin] Token:', this.token);

      if (!this.token) {
        this.error = 'Token no proporcionado. Por favor, usa el link del email.';
        console.error('❌ [SuperadminApprovalLogin] No hay token');
      }
    });
  }

  get f() {
    return this.loginForm.controls;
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

    if (!this.token) {
      this.error = 'Token no válido';
      return;
    }

    this.loading = true;

    const email = this.f['username'].value;
    const password = this.f['password'].value;

    console.log('🔐 [SuperadminApprovalLogin] Iniciando sesión como superadmin...');

    this.authService.login(email, password, 'superadmin').subscribe({
      next: (response) => {
        console.log('✅ [SuperadminApprovalLogin] Login exitoso');
        console.log('✅ [SuperadminApprovalLogin] Response:', response);

        // Esperar a que el AuthService termine de procesar y guardar
        // Aumentar el delay para asegurar que localStorage esté listo
        setTimeout(() => {
          const token = this.authService.getAccessToken();
          console.log(
            '🔑 [SuperadminApprovalLogin] Token después del delay:',
            token ? 'EXISTS' : 'NULL'
          );

          // Redirigir a la página de aprobación/rechazo
          if (this.action === 'approve') {
            console.log(
              '🔀 [SuperadminApprovalLogin] Navegando a:',
              `/superadmin/approve-request/${this.token}`
            );
            this.router.navigate([`/superadmin/approve-request/${this.token}`]);
          } else {
            console.log(
              '🔀 [SuperadminApprovalLogin] Navegando a:',
              `/superadmin/reject-request/${this.token}`
            );
            this.router.navigate([`/superadmin/reject-request/${this.token}`]);
          }
        }, 500); // Aumentado a 500ms
      },
      error: (error) => {
        console.error('❌ [SuperadminApprovalLogin] Error en login:', error);
        this.error = error.error?.message || 'Error al iniciar sesión. Verifica tus credenciales.';
        this.loading = false;
      },
    });
  }

  goBack(): void {
    this.router.navigate(['/']);
  }
}

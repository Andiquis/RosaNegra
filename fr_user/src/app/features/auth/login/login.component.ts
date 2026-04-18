import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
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
  showPassword = false;

  constructor(
    private formBuilder: FormBuilder,
    private router: Router,
    private authService: AuthService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    console.log('🔧 [LoginComponent] Inicializando - Portal de Usuario');

    this.loginForm = this.formBuilder.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  get f() {
    return this.loginForm.controls;
  }

  goBack(): void {
    // Regresar al home
    this.router.navigate(['/home']);
  }

  togglePassword(): void {
    this.showPassword = !this.showPassword;
  }

  onSubmit(): void {
    this.submitted = true;
    this.error = '';
    this.cdr.detectChanges(); // Forzar actualización

    if (this.loginForm.invalid) {
      return;
    }

    this.loading = true;
    this.cdr.detectChanges(); // Forzar actualización del spinner
    const startTime = Date.now();

    const email = this.f['username'].value;
    const password = this.f['password'].value;
    const tipoUsuario = 'usuario'; // Siempre usuario en fr_user

    console.log('🔐 Iniciando sesión como usuario...');

    this.authService.login(email, password, tipoUsuario).subscribe({
      next: (response: any) => {
        const duration = Date.now() - startTime;
        console.log(`✅ Login exitoso en ${duration}ms:`, response);
        this.loading = false;
        this.cdr.detectChanges(); // Forzar actualización
        this.router.navigate(['/dashboard']);
      },
      error: (error: any) => {
        const duration = Date.now() - startTime;
        console.error(`❌ Error en login después de ${duration}ms:`, error);
        this.error = error.error?.message || 'Credenciales inválidas';
        this.loading = false;
        this.cdr.detectChanges(); // Forzar actualización INMEDIATA del error
      },
    });
  }
}

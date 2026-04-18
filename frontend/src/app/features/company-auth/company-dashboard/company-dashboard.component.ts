import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CompanyAuthService, CompanyProfile } from '../../../core/services/company-auth.service';

@Component({
  selector: 'app-company-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './company-dashboard.component.html',
  styleUrls: ['./company-dashboard.component.scss'],
})
export class CompanyDashboardComponent implements OnInit {
  company: CompanyProfile | null = null;
  loading = true;

  constructor(private companyAuthService: CompanyAuthService, private router: Router) {}

  ngOnInit(): void {
    console.log('🏢 [CompanyDashboardComponent] Inicializando...');

    // Obtener perfil de empresa
    this.loadCompanyProfile();
  }

  loadCompanyProfile(): void {
    this.loading = true;

    this.companyAuthService.getCompanyProfile().subscribe({
      next: (profile) => {
        console.log('✅ [CompanyDashboardComponent] Perfil cargado:', profile);
        this.company = profile;
        this.loading = false;
      },
      error: (error) => {
        console.error('❌ [CompanyDashboardComponent] Error cargando perfil:', error);
        this.loading = false;
        // Si hay error de autenticación, redirigir al login
        if (error.status === 401) {
          this.router.navigate(['/company-login']);
        }
      },
    });
  }

  logout(): void {
    if (confirm('¿Estás seguro de que deseas cerrar sesión?')) {
      console.log('🚪 [CompanyDashboardComponent] Cerrando sesión...');
      this.companyAuthService.logout().subscribe({
        next: () => {
          console.log('✅ [CompanyDashboardComponent] Sesión cerrada');
        },
        error: (error) => {
          console.error('❌ [CompanyDashboardComponent] Error cerrando sesión:', error);
        },
      });
    }
  }
}

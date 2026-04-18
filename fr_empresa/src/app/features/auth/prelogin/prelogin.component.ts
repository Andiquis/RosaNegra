import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-prelogin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './prelogin.component.html',
  styleUrls: ['./prelogin.component.scss'],
})
export class PreloginComponent {
  constructor(private router: Router) {}

  selectUserType(type: 'admin' | 'company'): void {
    // Si es empresa, redirigir al login específico de empresas
    if (type === 'company') {
      this.router.navigate(['/company-login']);
    } else {
      // Para admin, navegar al login normal con query params
      this.router.navigate(['/login'], { queryParams: { type } });
    }
  }
}

import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';

@Component({
  selector: 'app-approval-redirect',
  standalone: true,
  template: `
    <div
      style="display: flex; justify-content: center; align-items: center; height: 100vh; background: linear-gradient(135deg, #FFD700 0%, #FFA500 100%);"
    >
      <div style="text-align: center; color: white;">
        <div style="font-size: 4rem; margin-bottom: 1rem;">👑</div>
        <h2>Redirigiendo...</h2>
        <p>Serás redirigido a la página de login en un momento</p>
      </div>
    </div>
  `,
})
export class ApprovalRedirectComponent implements OnInit {
  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    const token = this.route.snapshot.paramMap.get('token');
    const action = this.route.snapshot.url[1]?.path || 'approve'; // Obtener 'approve' o 'reject' de la URL

    console.log('🔀 [ApprovalRedirect] Token:', token);
    console.log('🔀 [ApprovalRedirect] Action:', action);

    if (token) {
      // Redirigir al login de aprobación con los parámetros correctos
      this.router.navigate(['/superadmin-approval-login'], {
        queryParams: {
          action: action,
          token: token,
        },
      });
    } else {
      // Si no hay token, ir a la página de error
      this.router.navigate(['/error'], {
        queryParams: {
          message: 'Token no válido',
        },
      });
    }
  }
}

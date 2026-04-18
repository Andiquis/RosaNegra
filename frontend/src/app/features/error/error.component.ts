import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';

@Component({
  selector: 'app-error',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="error-container">
      <div class="error-card">
        <div class="error-icon">❌</div>
        <h1>Error</h1>
        <p class="error-message">{{ errorMessage }}</p>
        <button class="btn-home" (click)="goHome()">Volver al Inicio</button>
      </div>
    </div>
  `,
  styles: [
    `
      .error-container {
        min-height: 100vh;
        display: flex;
        justify-content: center;
        align-items: center;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        padding: 2rem;
      }

      .error-card {
        background: white;
        border-radius: 15px;
        padding: 3rem;
        text-align: center;
        max-width: 500px;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
      }

      .error-icon {
        font-size: 5rem;
        margin-bottom: 1rem;
      }

      h1 {
        color: #dc3545;
        margin-bottom: 1rem;
        font-size: 2rem;
      }

      .error-message {
        color: #666;
        font-size: 1.1rem;
        margin-bottom: 2rem;
        line-height: 1.6;
      }

      .btn-home {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        border: none;
        padding: 1rem 2rem;
        border-radius: 10px;
        font-size: 1rem;
        font-weight: bold;
        cursor: pointer;
        transition: transform 0.3s ease;
      }

      .btn-home:hover {
        transform: translateY(-2px);
      }
    `,
  ],
})
export class ErrorComponent implements OnInit {
  errorMessage: string = 'Ha ocurrido un error';

  constructor(private route: ActivatedRoute, private router: Router) {}

  ngOnInit(): void {
    this.route.queryParams.subscribe((params) => {
      this.errorMessage = params['message'] || 'Ha ocurrido un error';
      console.log('❌ [ErrorComponent] Mensaje de error:', this.errorMessage);
    });
  }

  goHome(): void {
    this.router.navigate(['/']);
  }
}

import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss'],
})
export class DashboardComponent implements OnInit {
  userName = '';
  userEmail = '';
  currentTime = new Date();
  greeting = '';

  // Estadísticas simuladas
  stats = {
    asistencias: 23,
    horasTrabajadas: 184,
    puntualidad: 96,
    diasActivos: 23,
  };

  // Últimas asistencias simuladas
  recentAttendances = [
    { date: '2025-12-03', checkIn: '08:45', checkOut: '18:30', status: 'completo' },
    { date: '2025-12-02', checkIn: '08:50', checkOut: '18:25', status: 'completo' },
    { date: '2025-12-01', checkIn: '08:55', checkOut: '18:20', status: 'tarde' },
    { date: '2025-11-30', checkIn: '08:40', checkOut: '18:35', status: 'completo' },
  ];

  constructor(private authService: AuthService, private router: Router) {}

  ngOnInit(): void {
    const user = this.authService.currentUserValue;
    if (!user) {
      this.router.navigate(['/login']);
      return;
    }

    this.userName = user.username || 'Usuario';
    this.userEmail = user.email || '';

    // Actualizar hora cada segundo
    setInterval(() => {
      this.currentTime = new Date();
    }, 1000);

    // Determinar saludo según la hora
    const hour = this.currentTime.getHours();
    if (hour < 12) {
      this.greeting = 'Buenos días';
    } else if (hour < 18) {
      this.greeting = 'Buenas tardes';
    } else {
      this.greeting = 'Buenas noches';
    }
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/home']);
      },
      error: () => {
        this.router.navigate(['/home']);
      },
    });
  }

  checkIn(): void {
    alert('✅ Entrada registrada: ' + this.currentTime.toLocaleTimeString());
  }

  checkOut(): void {
    alert('👋 Salida registrada: ' + this.currentTime.toLocaleTimeString());
  }
}

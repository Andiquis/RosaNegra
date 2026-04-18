import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss'],
})
export class HomeComponent {
  appName = environment.appName;
  appRole = environment.appRole;
  appDescription = environment.appDescription;

  showFeatures = false;

  features = [
    {
      icon: 'fa-solid fa-clock',
      title: 'Registro Rápido',
      description: 'Marca tu entrada y salida en segundos desde cualquier dispositivo con acceso',
    },
    {
      icon: 'fa-solid fa-calendar-days',
      title: 'Historial de Asistencia',
      description:
        'Consulta tu historial completo de asistencias, entradas, salidas y horas trabajadas',
    },
    {
      icon: 'fa-solid fa-bell',
      title: 'Recordatorios',
      description: 'Recibe notificaciones para no olvidar registrar tu entrada o salida',
    },
    {
      icon: 'fa-solid fa-mobile-screen-button',
      title: 'Acceso Móvil',
      description: 'Usa el sistema desde tu smartphone, tablet o computadora en cualquier momento',
    },
    {
      icon: 'fa-solid fa-chart-simple',
      title: 'Estadísticas Personales',
      description: 'Visualiza tus horas trabajadas, puntualidad y rendimiento mensual',
    },
    {
      icon: 'fa-solid fa-user-check',
      title: 'Perfil Personal',
      description: 'Gestiona tu información personal, horarios asignados y datos de contacto',
    },
  ];

  stats = [
    { number: '100%', label: 'Confiable' },
    { number: '< 5s', label: 'Tiempo de Registro' },
    { number: '24/7', label: 'Disponibilidad' },
    { number: 'Fácil', label: 'De Usar' },
  ];

  steps = [
    {
      icon: 'fa-solid fa-user',
      title: 'Recibe tu Acceso',
      description: 'Tu empleador te proporcionará tus credenciales de acceso',
    },
    {
      icon: 'fa-solid fa-right-to-bracket',
      title: 'Inicia Sesión',
      description: 'Accede al sistema con tu usuario y contraseña',
    },
    {
      icon: 'fa-solid fa-clock-rotate-left',
      title: 'Registra tu Asistencia',
      description: 'Marca tu entrada al llegar y tu salida al terminar tu turno',
    },
    {
      icon: 'fa-solid fa-chart-line',
      title: 'Consulta tu Historial',
      description: 'Revisa tus registros, horas trabajadas y estadísticas personales',
    },
  ];

  benefits = [
    'Registro rápido y sencillo de asistencia',
    'Consulta tu historial en cualquier momento',
    'Visualiza tus horas trabajadas en tiempo real',
    'Recibe notificaciones importantes',
    'Accede desde cualquier dispositivo',
    'Mantén tu perfil actualizado',
  ];

  toggleFeatures() {
    this.showFeatures = !this.showFeatures;
  }
}

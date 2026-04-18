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
      icon: 'fa-solid fa-bolt',
      title: 'Registro Instantáneo',
      description:
        'Marca la entrada y salida de tu personal en segundos con nuestra interfaz intuitiva',
    },
    {
      icon: 'fa-solid fa-chart-line',
      title: 'Reportes Automáticos',
      description:
        'Genera reportes detallados de asistencia, horas trabajadas y estadísticas en tiempo real',
    },
    {
      icon: 'fa-solid fa-bell',
      title: 'Notificaciones',
      description: 'Recibe alertas sobre llegadas tardías, ausencias y eventos importantes',
    },
    {
      icon: 'fa-solid fa-mobile-screen-button',
      title: 'Multi-dispositivo',
      description: 'Accede desde cualquier dispositivo: computadora, tablet o smartphone',
    },
    {
      icon: 'fa-solid fa-shield-halved',
      title: 'Seguridad Total',
      description: 'Datos encriptados y protegidos con los más altos estándares de seguridad',
    },
    {
      icon: 'fa-solid fa-users',
      title: 'Gestión de Equipos',
      description: 'Organiza turnos, horarios y equipos de trabajo de manera eficiente',
    },
  ];

  stats = [
    { number: '500+', label: 'Empresas Activas' },
    { number: '10K+', label: 'Usuarios Registrados' },
    { number: '99.9%', label: 'Uptime' },
    { number: '24/7', label: 'Soporte' },
  ];

  steps = [
    {
      icon: 'fa-solid fa-user-plus',
      title: 'Regístrate',
      description: 'Crea tu cuenta y configura tu empresa en minutos',
    },
    {
      icon: 'fa-solid fa-users-gear',
      title: 'Añade tu Equipo',
      description: 'Invita a tus empleados y configura sus perfiles',
    },
    {
      icon: 'fa-solid fa-circle-check',
      title: 'Comienza a Registrar',
      description: 'Tu equipo puede empezar a marcar asistencia inmediatamente',
    },
    {
      icon: 'fa-solid fa-chart-simple',
      title: 'Analiza y Optimiza',
      description: 'Revisa reportes y mejora la gestión de tu personal',
    },
  ];

  benefits = [
    'Reduce errores en el control de asistencia',
    'Ahorra tiempo en la gestión administrativa',
    'Optimiza la planificación de turnos',
    'Mejora la productividad de tu equipo',
    'Acceso a datos en tiempo real',
    'Integración con sistemas de nómina',
  ];

  toggleFeatures() {
    this.showFeatures = !this.showFeatures;
  }
}

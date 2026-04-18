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
      icon: 'fa-solid fa-building',
      title: 'Gestión de Empresas',
      description:
        'Administra todas las empresas del sistema, crea, edita, elimina y controla sus configuraciones',
    },
    {
      icon: 'fa-solid fa-users-gear',
      title: 'Control de Usuarios',
      description:
        'Gestiona todos los usuarios del sistema, asigna roles, permisos y supervisa la actividad',
    },
    {
      icon: 'fa-solid fa-chart-line',
      title: 'Reportes Globales',
      description: 'Accede a reportes y estadísticas de todo el sistema con análisis detallados',
    },
    {
      icon: 'fa-solid fa-database',
      title: 'Gestión de Datos',
      description: 'Control total sobre la base de datos, backups, migraciones y mantenimiento',
    },
    {
      icon: 'fa-solid fa-shield-halved',
      title: 'Seguridad Avanzada',
      description: 'Monitoreo de seguridad, logs de auditoría y control de accesos del sistema',
    },
    {
      icon: 'fa-solid fa-gears',
      title: 'Configuración del Sistema',
      description: 'Ajusta parámetros globales, personaliza el sistema y gestiona integraciones',
    },
  ];

  stats = [
    { number: 'Total', label: 'Control del Sistema' },
    { number: 'Todas', label: 'Empresas' },
    { number: 'Global', label: 'Visibilidad' },
    { number: 'Root', label: 'Nivel de Acceso' },
  ];

  steps = [
    {
      icon: 'fa-solid fa-key',
      title: 'Acceso Root',
      description: 'Inicia sesión con credenciales de superadministrador',
    },
    {
      icon: 'fa-solid fa-building',
      title: 'Gestiona Empresas',
      description: 'Administra todas las empresas registradas en el sistema',
    },
    {
      icon: 'fa-solid fa-users-cog',
      title: 'Controla Usuarios',
      description: 'Supervisa y administra todos los usuarios del sistema',
    },
    {
      icon: 'fa-solid fa-chart-pie',
      title: 'Monitorea el Sistema',
      description: 'Revisa reportes globales y estadísticas en tiempo real',
    },
  ];

  benefits = [
    'Control total sobre todas las empresas',
    'Gestión centralizada de usuarios y permisos',
    'Acceso a reportes globales del sistema',
    'Configuración avanzada del sistema',
    'Monitoreo de seguridad y auditoría',
    'Backup y mantenimiento de datos',
  ];

  toggleFeatures() {
    this.showFeatures = !this.showFeatures;
  }
}

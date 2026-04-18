import { Component, signal, inject, OnInit, PLATFORM_ID } from '@angular/core';
import { RouterOutlet, Router } from '@angular/router';
import { App as CapacitorApp } from '@capacitor/app';
import { Location, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly title = signal('frontend');
  private router = inject(Router);
  private location = inject(Location);
  private platformId = inject(PLATFORM_ID);

  ngOnInit() {
    // Solo ejecutar Capacitor en el navegador (no en SSR)
    if (isPlatformBrowser(this.platformId)) {
      this.initializeCapacitor();
    }
  }

  private initializeCapacitor() {
    // Interceptar el botón back de Android
    CapacitorApp.addListener('backButton', ({ canGoBack }) => {
      // Si hay historial de navegación, retroceder
      if (canGoBack) {
        this.location.back();
      } else {
        // Si estamos en la ruta principal, salir de la app
        if (this.router.url === '/' || this.router.url === '/prelogin') {
          CapacitorApp.exitApp();
        } else {
          // Si no es la ruta principal, ir al home
          this.router.navigate(['/']);
        }
      }
    });
  }
}

import {
  Component,
  AfterViewInit,
  ViewEncapsulation,
  Inject,
  PLATFORM_ID,
  ElementRef,
  ViewChild,
  signal,
} from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [],
  templateUrl: './app.html',
  styleUrl: './app.css',
  encapsulation: ViewEncapsulation.None,
})
export class App implements AfterViewInit {
  @ViewChild('navMenu') navMenu!: ElementRef;
  @ViewChild('hamburger') hamburger!: ElementRef;
  protected readonly title = signal('public');

  constructor(@Inject(PLATFORM_ID) private platformId: Object) {}

  ngAfterViewInit(): void {
    if (isPlatformBrowser(this.platformId)) {
      this.initAnimations();
    }
  }

  private initAnimations(): void {
    this.createStars();
    this.createParticles();
    this.initNavbarScroll();
    this.initSmoothScroll();
    this.initHamburgerMenu();
    this.initParallax();
    this.createHackerGlow();
  }

  private createStars(): void {
    const starsContainer = document.getElementById('stars');
    if (!starsContainer) return;

    for (let i = 0; i < 200; i++) {
      const star = document.createElement('div');
      star.classList.add('star');

      // Variación de tamaño
      if (Math.random() > 0.8) {
        star.classList.add('large');
      }

      // Posición aleatoria
      const xy = Math.random() * 100;
      const duration = Math.random() * 3 + 2; // Entre 2 y 5 segundos
      const delay = Math.random() * 5;

      star.style.left = `${Math.random() * 100}%`;
      star.style.top = `${Math.random() * 100}%`;
      star.style.animationDuration = `${duration}s`;
      star.style.animationDelay = `${delay}s`;

      starsContainer.appendChild(star);
    }
  }

  private createParticles(): void {
    const particlesContainer = document.getElementById('particles');
    if (!particlesContainer) return;

    for (let i = 0; i < 50; i++) {
      const particle = document.createElement('div');
      particle.classList.add('particle');

      const size = Math.random() * 5 + 2;
      particle.style.width = `${size}px`;
      particle.style.height = `${size}px`;
      particle.style.left = `${Math.random() * 100}%`;

      const duration = Math.random() * 10 + 10;
      const delay = Math.random() * 5;

      particle.style.animationDuration = `${duration}s`;
      particle.style.animationDelay = `${delay}s`;
      particle.style.opacity = (Math.random() * 0.5 + 0.1).toString();

      particlesContainer.appendChild(particle);
    }
  }

  private initNavbarScroll(): void {
    const navbar = document.querySelector('.navbar');
    window.addEventListener('scroll', () => {
      if (window.scrollY > 50) {
        navbar?.classList.add('scrolled');
      } else {
        navbar?.classList.remove('scrolled');
      }
    });
  }

  private initSmoothScroll(): void {
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e: Event) => {
        e.preventDefault();
        const targetId = (anchor as HTMLAnchorElement).getAttribute('href');
        if (targetId) {
          const targetElement = document.querySelector(targetId);
          targetElement?.scrollIntoView({
            behavior: 'smooth',
          });

          // Cerrar menú móvil si está abierto
          if (window.innerWidth <= 768) {
            if (this.hamburger && this.hamburger.nativeElement) {
              this.hamburger.nativeElement.classList.remove('active');
            }
            if (this.navMenu && this.navMenu.nativeElement) {
              this.navMenu.nativeElement.classList.remove('active');
            }
          }
        }
      });
    });
  }

  private initHamburgerMenu(): void {
    const hamburgerEl = this.hamburger?.nativeElement;
    const navMenuEl = this.navMenu?.nativeElement;

    if (hamburgerEl && navMenuEl) {
      hamburgerEl.addEventListener('click', () => {
        hamburgerEl.classList.toggle('active');
        navMenuEl.classList.toggle('active');
      });
    }
  }

  private initParallax(): void {
    const hero = document.querySelector('.hero') as HTMLElement;
    window.addEventListener('scroll', () => {
      const scrolled = window.scrollY;
      if (hero) {
        hero.style.backgroundPositionY = `${scrolled * 0.5}px`;
      }
    });
  }

  private createHackerGlow(): void {
    const glowContainers = document.querySelectorAll('.hacker-glow');
    glowContainers.forEach((container) => {
      for (let i = 0; i < 20; i++) {
        // Puntos brillantes aleatorios
        const dot = document.createElement('div');
        dot.classList.add('glow-dot');
        dot.style.left = `${Math.random() * 100}%`;
        dot.style.top = `${Math.random() * 100}%`;
        dot.style.animationDelay = `${Math.random() * 5}s`;
        container.appendChild(dot);
      }
    });
  }
}

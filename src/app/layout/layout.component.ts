import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, RouterOutlet],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a class="skip-link" href="#contenido">Saltar al contenido</a>
    <header class="site-header">
      <div class="shell header-inner">
        <a class="brand" routerLink="/productos">
          <span class="brand-mark" aria-hidden="true">M</span>
          <span>Ferretería <strong>El Maestro</strong></span>
        </a>
        <nav aria-label="Menú principal">
          <a routerLink="/productos" routerLinkActive="selected"
             ariaCurrentWhenActive="page">Productos</a>
        </nav>
      </div>
    </header>
    <main id="contenido" class="shell app-main" tabindex="-1">
      <router-outlet />
    </main>
  `,
})
export class LayoutComponent {}

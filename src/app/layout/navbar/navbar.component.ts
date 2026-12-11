import {Component, ElementRef, HostListener, inject, signal, ViewChild} from '@angular/core';
import {AsyncPipe} from '@angular/common';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { ScrollService }        from '@core/services/scroll.service';
import { ContentService }      from '@core/services/content.service';
import { LocaleRoutingService, MarafisLocale } from '@core/services/locale-routing.service';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
  selector: 'mrf-navbar',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive, TranslatePipe],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent {
  private readonly router = inject(Router);
  @ViewChild('menuToggle') private menuToggle?: ElementRef<HTMLButtonElement>;

  protected readonly scroll   = inject(ScrollService);
  protected readonly content  = inject(ContentService);
  protected readonly localeRouting = inject(LocaleRoutingService);
  protected readonly currentLanguage = this.localeRouting.currentLocale;
  protected readonly menuOpen = signal(false);

  toggleMenu(): void {
    this.menuOpen.update(open => !open);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }

  @HostListener('document:keydown', ['$event'])
  onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Escape' || !this.menuOpen()) {
      return;
    }

    event.preventDefault();
    this.closeMenu();
    this.menuToggle?.nativeElement.focus();
  }

  switchLanguage(locale: MarafisLocale): void {
    this.closeMenu();
    void this.router.navigateByUrl(
      this.localeRouting.equivalentUrl(this.router.url, locale),
    );
  }
}

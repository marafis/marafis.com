import { Component, Input, inject } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { ContentService } from '@core/services/content.service';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { RevealDirective } from '@core/directives/reveal.directive';
import { ServiceCard } from '@shared/models/Service.model';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'mrf-services-section',
  standalone: true,
  imports: [RevealDirective, RouterLink, TranslatePipe],
  templateUrl: './services-section.component.html',
  styleUrls: ['./services-section.component.scss'],
})
export class ServicesSectionComponent {
  protected readonly content = inject(ContentService);
  protected readonly localeRouting = inject(LocaleRoutingService);
  private readonly sanitizer = inject(DomSanitizer);

  /** Hide the section header when a page hero already carries the heading. */
  @Input() showHeader = true;
  /** Show the "view all services" link (home-page teaser). */
  @Input() showLink = false;
  /** Render only the first N services. */
  @Input() limit?: number;

  get items(): ServiceCard[] {
    return this.limit ? this.content.services.slice(0, this.limit) : this.content.services;
  }

  safeIcon(service: ServiceCard): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(service.svgPath);
  }

  trackByNum(_: number, service: ServiceCard): string {
    return service.number;
  }
}

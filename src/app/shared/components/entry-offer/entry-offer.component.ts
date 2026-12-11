import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { RevealDirective } from '@core/directives/reveal.directive';

/** AI Architecture & Readiness — the advisory entry offer (no price, no duration). */
@Component({
  selector: 'mrf-entry-offer',
  standalone: true,
  imports: [RouterLink, TranslatePipe, RevealDirective],
  templateUrl: './entry-offer.component.html',
  styleUrl: './entry-offer.component.scss',
})
export class EntryOfferComponent {
  private readonly localeRouting = inject(LocaleRoutingService);

  protected readonly contactLink = this.localeRouting.equivalentUrl(
    '/contact',
    this.localeRouting.currentLocale(),
  );

  protected readonly points = ['scope', 'architecture', 'data', 'roadmap'] as const;
}

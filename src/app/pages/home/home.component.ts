import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { HeroComponent } from '@sections/hero/hero.component';
import { ProcessComponent } from '@sections/process/process.component';
import { CtaComponent } from '@sections/cta/cta.component';
import { DeliveryChainComponent } from '@shared/components/delivery-chain/delivery-chain.component';
import { EntryOfferComponent } from '@shared/components/entry-offer/entry-offer.component';
import { RevealDirective } from '@core/directives/reveal.directive';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { ArtefactId } from '@core/constants/service.registry';

interface ArtefactPreview {
  id: ArtefactId;
  serviceSlug: string;
}

/**
 * Home is a narrative, not a catalogue: positioning, the six-service chain,
 * the three production gaps, the delivery model, the entry offer and a
 * credibility preview — each signing to the page that carries the depth.
 */
@Component({
  selector: 'mrf-home',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    HeroComponent,
    ProcessComponent,
    CtaComponent,
    DeliveryChainComponent,
    EntryOfferComponent,
    RevealDirective,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.scss',
})
export class HomeComponent {
  private readonly localeRouting = inject(LocaleRoutingService);

  protected readonly gaps = ['production', 'integration', 'operation'] as const;

  protected readonly artefacts: ArtefactPreview[] = [
    { id: 'rag', serviceSlug: 'ai-application-engineering' },
    { id: 'agents', serviceSlug: 'ai-agents-automation' },
    { id: 'data-pipeline', serviceSlug: 'data-engineering' },
    { id: 'operations', serviceSlug: 'production-ai-operations' },
  ];

  link(path: string): string {
    return this.localeRouting.equivalentUrl(path, this.localeRouting.currentLocale());
  }
}

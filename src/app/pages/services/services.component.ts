import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { DeliveryChainComponent } from '@shared/components/delivery-chain/delivery-chain.component';
import { EntryOfferComponent } from '@shared/components/entry-offer/entry-offer.component';
import { CtaComponent } from '@sections/cta/cta.component';
import { RevealDirective } from '@core/directives/reveal.directive';
import { ContentService } from '@core/services/content.service';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { ServiceSlug } from '@core/constants/service.registry';

interface Symptom {
  id: string;
  /** null means "the advisory entry offer is the right next step". */
  service: ServiceSlug | null;
}

@Component({
  selector: 'mrf-services-page',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    PageHeroComponent,
    DeliveryChainComponent,
    EntryOfferComponent,
    CtaComponent,
    RevealDirective,
  ],
  templateUrl: './services.component.html',
  styleUrl: './services.component.scss',
})
export class ServicesPageComponent {
  protected readonly content = inject(ContentService);
  protected readonly localeRouting = inject(LocaleRoutingService);

  protected readonly symptoms: readonly Symptom[] = [
    { id: 'unsure', service: null },
    { id: 'prototype', service: 'ai-application-engineering' },
    { id: 'sprawl', service: 'ai-data-platforms' },
    { id: 'workflows', service: 'ai-agents-automation' },
    { id: 'platform', service: 'platform-modernisation' },
    { id: 'data', service: 'data-engineering' },
    { id: 'operations', service: 'production-ai-operations' },
  ];

  protected readonly selected = signal<string>(this.symptoms[0].id);

  protected readonly recommendation = computed(
    () => this.symptoms.find(symptom => symptom.id === this.selected()) ?? this.symptoms[0],
  );

  select(id: string): void {
    this.selected.set(id);
  }

  link(path: string): string {
    return this.localeRouting.equivalentUrl(path, this.localeRouting.currentLocale());
  }

  get recommendationLink(): string {
    const service = this.recommendation().service;
    return service ? this.link(`/services/${service}`) : this.link('/contact');
  }
}

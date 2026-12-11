import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { SERVICE_LIST } from '@core/constants/service.registry';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { RevealDirective } from '@core/directives/reveal.directive';

/** Shows how the six services compose into one end-to-end delivery chain. */
@Component({
  selector: 'mrf-delivery-chain',
  standalone: true,
  imports: [RouterLink, TranslatePipe, RevealDirective],
  templateUrl: './delivery-chain.component.html',
  styleUrl: './delivery-chain.component.scss',
})
export class DeliveryChainComponent {
  protected readonly localeRouting = inject(LocaleRoutingService);

  protected readonly groups = [
    {
      id: 'foundation',
      services: SERVICE_LIST.filter(service => service.group === 'foundation'),
    },
    {
      id: 'ai-layer',
      services: SERVICE_LIST.filter(service => service.group === 'ai-layer'),
    },
    {
      id: 'build',
      services: SERVICE_LIST.filter(service => service.group === 'build'),
    },
    {
      id: 'sustain',
      services: SERVICE_LIST.filter(service => service.group === 'sustain'),
    },
  ];

  link(slug: string): string {
    return this.localeRouting.equivalentUrl(
      `/services/${slug}`,
      this.localeRouting.currentLocale(),
    );
  }
}

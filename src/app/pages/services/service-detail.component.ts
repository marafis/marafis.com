import { Component, inject } from '@angular/core';
import { TitleCasePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';
import { SERVICE_REGISTRY, ServiceSlug } from '@core/constants/service.registry';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { RevealDirective } from '@core/directives/reveal.directive';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { DiagramComponent } from '@shared/components/diagram/diagram.component';
import { ServiceCopy } from '@shared/models/Service.model';

/**
 * One page component for all six services. Structure lives in the typed
 * registry; copy lives in `services.detail.<slug>` so translations stay in the
 * existing ngx-translate pipeline.
 */
@Component({
  selector: 'mrf-service-detail',
  standalone: true,
  imports: [
    RouterLink,
    TranslatePipe,
    PageHeroComponent,
    DiagramComponent,
    RevealDirective,
  ],
  templateUrl: './service-detail.component.html',
  styleUrl: './service-detail.component.scss',
})
export class ServiceDetailPageComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly translate = inject(TranslateService);
  protected readonly localeRouting = inject(LocaleRoutingService);

  protected readonly slug = this.route.snapshot.paramMap.get('slug') as ServiceSlug;
  protected readonly definition = SERVICE_REGISTRY[this.slug];

  protected readonly copy = toSignal(
    this.translate.stream(`services.detail.${this.slug}`),
    { initialValue: null as ServiceCopy | null },
  );

  protected readonly heroKeys = {
    eyebrow: `services.detail.${this.slug}.hero.eyebrow`,
    title: `services.detail.${this.slug}.hero.title`,
    emphasis: `services.detail.${this.slug}.hero.titleEmphasis`,
    sub: `services.detail.${this.slug}.hero.sub`,
  };

  protected readonly related = this.definition.related.map(slug => ({
    slug,
    nameKey: `services.detail.${slug}.name`,
    summaryKey: `services.detail.${slug}.summary`,
  }));

  protected readonly gcp = this.definition.gcp;

  link(slug: string): string {
    return this.localeRouting.equivalentUrl(
      `/services/${slug}`,
      this.localeRouting.currentLocale(),
    );
  }

  get contactLink(): string {
    return this.localeRouting.equivalentUrl(
      '/contact',
      this.localeRouting.currentLocale(),
    );
  }
}

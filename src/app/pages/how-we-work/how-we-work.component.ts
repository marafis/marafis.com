import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { ProcessComponent } from '@sections/process/process.component';
import { PrinciplesComponent } from '@shared/components/principles/principles.component';
import { EntryOfferComponent } from '@shared/components/entry-offer/entry-offer.component';
import { CtaComponent } from '@sections/cta/cta.component';
import { RevealDirective } from '@core/directives/reveal.directive';

@Component({
  selector: 'mrf-how-we-work-page',
  standalone: true,
  imports: [
    TranslatePipe,
    PageHeroComponent,
    ProcessComponent,
    PrinciplesComponent,
    EntryOfferComponent,
    CtaComponent,
    RevealDirective,
  ],
  templateUrl: './how-we-work.component.html',
  styleUrl: './how-we-work.component.scss',
})
export class HowWeWorkPageComponent {
  protected readonly fdePoints = ['embedded', 'direct', 'accountable'] as const;
}

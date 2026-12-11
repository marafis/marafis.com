import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { AboutComponent } from '@sections/about/about.component';
import { PrinciplesComponent } from '@shared/components/principles/principles.component';
import { CtaComponent } from '@sections/cta/cta.component';
import { RevealDirective } from '@core/directives/reveal.directive';

@Component({
  selector: 'mrf-about-page',
  standalone: true,
  imports: [
    TranslatePipe,
    PageHeroComponent,
    AboutComponent,
    PrinciplesComponent,
    CtaComponent,
    RevealDirective,
  ],
  templateUrl: './about.component.html',
  styleUrl: './about.component.scss',
})
export class AboutPageComponent {
  protected readonly practicePoints = ['led', 'specialists', 'access'] as const;
}

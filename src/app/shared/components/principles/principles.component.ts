import { Component, inject } from '@angular/core';
import { ContentService } from '@core/services/content.service';
import { RevealDirective } from '@core/directives/reveal.directive';
import { TranslatePipe } from '@ngx-translate/core';

/** Editorial list of operating principles, used on the How We Work page. */
@Component({
  selector: 'mrf-principles',
  standalone: true,
  imports: [RevealDirective, TranslatePipe],
  templateUrl: './principles.component.html',
  styleUrl: './principles.component.scss',
})
export class PrinciplesComponent {
  protected readonly content = inject(ContentService);
}

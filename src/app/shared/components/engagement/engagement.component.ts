import { Component, inject } from '@angular/core';
import { ContentService } from '@core/services/content.service';
import { RevealDirective } from '@core/directives/reveal.directive';
import { TranslatePipe } from '@ngx-translate/core';

/** The three commercial shapes an engagement can take. */
@Component({
  selector: 'mrf-engagement',
  standalone: true,
  imports: [RevealDirective, TranslatePipe],
  templateUrl: './engagement.component.html',
  styleUrl: './engagement.component.scss',
})
export class EngagementComponent {
  protected readonly content = inject(ContentService);
}

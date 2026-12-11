import { Component, inject } from '@angular/core';
import { ContentService } from '@core/services/content.service';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Compact track-record band: the stats formerly buried inside the About panel.
 * Reused on the home page and the About page so the numbers stay in one place.
 */
@Component({
  selector: 'mrf-proof-band',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './proof-band.component.html',
  styleUrl: './proof-band.component.scss',
})
export class ProofBandComponent {
  protected readonly content = inject(ContentService);
}

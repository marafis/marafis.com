import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/**
 * Shared opening band for every sub-page.
 * Inputs are ngx-translate keys, not literal copy.
 */
@Component({
  selector: 'mrf-page-hero',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './page-hero.component.html',
  styleUrl: './page-hero.component.scss',
})
export class PageHeroComponent {
  @Input({ required: true }) eyebrow = '';
  @Input({ required: true }) title = '';
  @Input({ required: true }) titleEmphasis = '';
  @Input({ required: true }) subtitle = '';
}

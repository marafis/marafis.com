import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ArtefactId } from '@core/constants/service.registry';

/**
 * Reference-architecture figure. Every diagram is explicitly labelled as
 * illustrative reference work, never as client work.
 */
@Component({
  selector: 'mrf-diagram',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './diagram.component.html',
  styleUrl: './diagram.component.scss',
})
export class DiagramComponent {
  @Input({ required: true }) artefact!: ArtefactId;

  get titleKey(): string {
    return `credibility.artefacts.${this.artefact}.title`;
  }

  get bodyKey(): string {
    return `credibility.artefacts.${this.artefact}.body`;
  }
}

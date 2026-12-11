import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import {TranslatePipe} from '@ngx-translate/core';
import {LocaleRoutingService} from '@core/services/locale-routing.service';

@Component({
  selector: 'mrf-hero',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './hero.component.html',
  styleUrls: ['./hero.component.scss'],
})
export class HeroComponent {
  protected readonly localeRouting = inject(LocaleRoutingService);
}

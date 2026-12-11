import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { RouterLink } from '@angular/router';
import { LocaleRoutingService } from '@core/services/locale-routing.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'mrf-not-found-page',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './not-found.component.html',
  styleUrl: './not-found.component.scss',
})
export class NotFoundPageComponent {
  protected readonly localeRouting = inject(LocaleRoutingService);

  constructor() {
    const responseInit = inject(RESPONSE_INIT, { optional: true });
    if (responseInit) {
      responseInit.status = 404;
    }
  }
}

import {Component, inject} from '@angular/core';
import {RouterLink} from '@angular/router';
import {ContentService} from '@core/services/content.service';
import {LocaleRoutingService} from '@core/services/locale-routing.service';
import {TranslatePipe} from '@ngx-translate/core';

@Component({
  selector: 'mrf-footer',
  standalone: true,
  imports: [RouterLink, TranslatePipe],
  templateUrl: './footer.component.html',
  styleUrls: ['./footer.component.scss'],
})
export class FooterComponent {
  protected readonly content = inject(ContentService);
  protected readonly localeRouting = inject(LocaleRoutingService);
  readonly year = new Date().getFullYear();
}

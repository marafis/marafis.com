import { Component, inject, RESPONSE_INIT } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'mrf-route-placeholder',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './route-placeholder.component.html',
  styleUrl: './route-placeholder.component.scss',
})
export class RoutePlaceholderComponent {
  protected readonly pageKey = inject(ActivatedRoute).snapshot.data['pageKey'] as string;

  constructor() {
    const responseInit = inject(RESPONSE_INIT, { optional: true });
    if (this.pageKey === 'notFound' && responseInit) {
      responseInit.status = 404;
    }
  }
}

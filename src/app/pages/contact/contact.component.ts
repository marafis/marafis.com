import { Component, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PageHeroComponent } from '@shared/components/page-hero/page-hero.component';
import { ContactFormComponent } from './contact-form.component';
import { RevealDirective } from '@core/directives/reveal.directive';

@Component({
  selector: 'mrf-contact-page',
  standalone: true,
  imports: [TranslatePipe, PageHeroComponent, ContactFormComponent, RevealDirective],
  templateUrl: './contact.component.html',
  styleUrl: './contact.component.scss',
})
export class ContactPageComponent {}

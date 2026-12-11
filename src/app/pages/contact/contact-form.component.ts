import { Component, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import {
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { SERVICE_LIST } from '@core/constants/service.registry';
import { environment } from '../../../environments/environment';

type FormState = 'idle' | 'sending' | 'sent' | 'mailto' | 'error';

/**
 * Contact form with a configurable submission endpoint and a mailto fallback.
 * No backend, CRM or calendar integration is assumed: when no endpoint is
 * configured the form hands the enquiry to the visitor's mail client.
 */
@Component({
  selector: 'mrf-contact-form',
  standalone: true,
  imports: [ReactiveFormsModule, TranslatePipe],
  templateUrl: './contact-form.component.html',
  styleUrl: './contact-form.component.scss',
})
export class ContactFormComponent {
  private readonly formBuilder = inject(NonNullableFormBuilder);
  private readonly http = inject(HttpClient);

  protected readonly services = SERVICE_LIST.map(definition => ({
    slug: definition.slug,
    nameKey: 'services.detail.' + definition.slug + '.name',
  }));
  protected readonly state = signal<FormState>('idle');
  protected readonly submitted = signal(false);

  private readonly endpoint = (environment.contactEndpoint ?? '').trim();

  protected readonly form = this.formBuilder.group({
    name: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email]],
    company: ['', [Validators.maxLength(120)]],
    service: ['unsure'],
    message: ['', [
      Validators.required,
      Validators.minLength(20),
      Validators.maxLength(4000),
    ]],
  });

  protected get hasEndpoint(): boolean {
    return this.endpoint.length > 0;
  }

  protected showError(control: string): boolean {
    const field = this.form.get(control);
    return !!field && field.invalid && (this.submitted() || field.touched);
  }

  protected get mailtoHref(): string {
    const value = this.form.getRawValue();
    const serviceLabel = value.service === 'unsure' ? 'not sure yet' : value.service;
    const subject = `Website enquiry — ${serviceLabel}`;
    const lines = [
      `Name: ${value.name}`,
      `Email: ${value.email}`,
      value.company ? `Company: ${value.company}` : '',
      `Service: ${serviceLabel}`,
      '',
      value.message,
    ].filter(Boolean);
    const body = lines.join('\n');
    return `mailto:hello@marafis.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  submit(): void {
    this.submitted.set(true);
    this.state.set('idle');

    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    if (!this.hasEndpoint) {
      window.location.href = this.mailtoHref;
      this.state.set('mailto');
      return;
    }

    this.state.set('sending');
    this.http.post(this.endpoint, this.form.getRawValue()).subscribe({
      next: () => {
        this.state.set('sent');
        this.submitted.set(false);
        this.form.reset({ name: '', email: '', company: '', service: 'unsure', message: '' });
      },
      error: () => this.state.set('error'),
    });
  }
}

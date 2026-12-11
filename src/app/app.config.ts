import {ApplicationConfig, inject, provideAppInitializer, provideZoneChangeDetection, REQUEST} from '@angular/core';
import {DOCUMENT} from '@angular/common';
import { provideRouter, withViewTransitions, withInMemoryScrolling } from '@angular/router';

import { routes } from './app.routes';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import {provideHttpClient, withFetch} from '@angular/common/http';
import {provideTranslateService} from '@ngx-translate/core';
import {provideTranslateHttpLoader} from '@ngx-translate/http-loader';
import {firstValueFrom} from 'rxjs';
import {LocaleRoutingService} from '@core/services/locale-routing.service';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withViewTransitions(),
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      })
    ),
    provideClientHydration(withEventReplay()),
    provideAppInitializer(() => {
      const localeRouting = inject(LocaleRoutingService);
      const request = inject(REQUEST, {optional: true});
      const document = inject(DOCUMENT);
      const initialUrl = request?.url ?? document.defaultView?.location.pathname ?? '/';
      return firstValueFrom(
        localeRouting.activate(localeRouting.localeFromUrl(initialUrl)),
      );
    }),
    // Strapi authentication is intentionally NOT registered here. A CMS token
    // must never be reachable from the browser bundle; CMS access belongs
    // server-side (SSR only) when publishing returns.
    provideHttpClient(
      withFetch()
    ),
    provideTranslateService({
      fallbackLang: 'en',
      // This automatically sets up the default /assets/i18n/*.json loader
      loader: provideTranslateHttpLoader()
    })
  ],
};

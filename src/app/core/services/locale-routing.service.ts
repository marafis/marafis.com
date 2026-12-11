import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { map, Observable, of, tap } from 'rxjs';

export type MarafisLocale = 'en' | 'nl' | 'de';

const SUPPORTED_LOCALES: readonly MarafisLocale[] = ['en', 'nl', 'de'];
const CANONICAL_ORIGIN = 'https://marafis.com';

@Injectable({ providedIn: 'root' })
export class LocaleRoutingService {
  private readonly translate = inject(TranslateService);
  private readonly document = inject(DOCUMENT);
  readonly currentLocale = signal<MarafisLocale>('en');
  private activatedLocale: MarafisLocale | null = null;

  activate(locale: MarafisLocale): Observable<void> {
    if (this.activatedLocale === locale) {
      this.currentLocale.set(locale);
      this.document.documentElement.lang = locale;
      return of(undefined);
    }

    return this.translate.use(locale).pipe(
      tap(() => {
        this.activatedLocale = locale;
        this.currentLocale.set(locale);
        this.document.documentElement.lang = locale;
      }),
      map(() => undefined),
    );
  }

  localeFromUrl(url: string): MarafisLocale {
    let pathname = url;
    try {
      pathname = new URL(url, 'https://marafis.com').pathname;
    } catch {
      // Fall back to the supplied path if it is not a valid URL.
    }
    const firstSegment = pathname.split('/').filter(Boolean)[0];
    return SUPPORTED_LOCALES.includes(firstSegment as MarafisLocale)
      ? firstSegment as MarafisLocale
      : 'en';
  }

  equivalentUrl(url: string, targetLocale: MarafisLocale): string {
    const suffixIndex = url.search(/[?#]/);
    const path = suffixIndex < 0 ? url : url.slice(0, suffixIndex);
    const suffix = suffixIndex < 0 ? '' : url.slice(suffixIndex);
    const segments = path.split('/').filter(Boolean);
    const currentLocale = this.localeFromUrl(path);

    if (currentLocale !== 'en') {
      segments.shift();
    }

    // Article detail pages are currently English-only. Keep the category when
    // switching away from English, and never manufacture a translated slug.
    const articleDetail = segments[0] === 'insights' && segments.length > 2;
    if (articleDetail && (currentLocale !== 'en' || targetLocale !== 'en')) {
      segments.splice(2);
    }

    const localizedPath = segments.length === 0
      ? (targetLocale === 'en' ? '/' : `/${targetLocale}/`)
      : `/${(targetLocale === 'en' ? segments : [targetLocale, ...segments]).join('/')}`;

    return `${localizedPath}${suffix}`;
  }
}

export const localeResolver: ResolveFn<boolean> = route => {
  const locale = route.data['locale'] as MarafisLocale;
  return inject(LocaleRoutingService).activate(locale).pipe(map(() => true));
};

export const pageMetadataResolver: ResolveFn<boolean> = route => {
  const document = inject(DOCUMENT);
  const translate = inject(TranslateService);
  const title = inject(Title);
  const meta = inject(Meta);
  const titleKey = route.data['titleKey'] as string;
  const descriptionKey = route.data['descriptionKey'] as string;

  return translate.get([titleKey, descriptionKey]).pipe(
    tap(translations => {
      const pageTitle = translations[titleKey] as string;
      const description = translations[descriptionKey] as string;
      title.setTitle(pageTitle);
      meta.updateTag({ name: 'description', content: description });
      meta.updateTag({ property: 'og:title', content: pageTitle });
      meta.updateTag({ property: 'og:description', content: description });
      meta.updateTag({ name: 'twitter:title', content: pageTitle });
      meta.updateTag({ name: 'twitter:description', content: description });

      if (route.data['pageKey'] === 'notFound') {
        document.head.querySelector('link[rel="canonical"]')?.remove();
        meta.removeTag('property="og:url"');
        meta.updateTag({ name: 'robots', content: 'noindex,follow' });
        return;
      }

      meta.removeTag('name="robots"');
      const pathSegments = route.pathFromRoot
        .flatMap(snapshot => snapshot.url.map(segment => segment.path))
        .filter(Boolean)
        .map(segment => encodeURIComponent(segment));
      const localizedHome = pathSegments.length === 1
        && (pathSegments[0] === 'nl' || pathSegments[0] === 'de');
      const canonicalPath = pathSegments.length === 0
        ? '/'
        : `/${pathSegments.join('/')}${localizedHome ? '/' : ''}`;
      const canonicalUrl = `${CANONICAL_ORIGIN}${canonicalPath}`;
      let canonicalLink = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
      if (!canonicalLink) {
        canonicalLink = document.createElement('link');
        canonicalLink.rel = 'canonical';
        document.head.appendChild(canonicalLink);
      }
      canonicalLink.href = canonicalUrl;
      meta.updateTag({ property: 'og:url', content: canonicalUrl });
    }),
    map(() => true),
  );
};

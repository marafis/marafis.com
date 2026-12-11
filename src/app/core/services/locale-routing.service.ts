import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { map, Observable, of, tap } from 'rxjs';

export type MarafisLocale = 'en' | 'nl' | 'de';

const SUPPORTED_LOCALES: readonly MarafisLocale[] = ['en', 'nl', 'de'];
const CANONICAL_ORIGIN = 'https://marafis.com';

/** Injection-context services, captured at resolver level and passed in. */
export interface MetadataContext {
  document: Document;
  meta: Meta;
  title: Title;
}

/** Absolute URLs for the same page in every supported locale. */
function alternateUrls(relativePath: string) {
  const path = relativePath === '/' ? '' : relativePath;
  return {
    en: path === '' ? '/' : path,
    nl: path === '' ? '/nl/' : `/nl${path}`,
    de: path === '' ? '/de/' : `/de${path}`,
  } as Record<MarafisLocale, string>;
}

/**
 * Writes title, description, social tags, canonical URL and hreflang
 * alternates for the current route. Shared by the static page resolver and the
 * service-page resolver so both behave identically.
 *
 * Takes its dependencies as arguments (rather than injecting) because it is
 * called from resolver callbacks, which run outside the injection context.
 */
export function applyPageMetadata(
  ctx: MetadataContext,
  options: {
    title: string;
    description: string;
    relativePath: string;
    locale: MarafisLocale;
    isNotFound?: boolean;
  },
): { canonicalUrl: string } {
  const { document, meta } = ctx;
  const { title, description, relativePath, locale, isNotFound } = options;

  ctx.title.setTitle(title);
  meta.updateTag({ name: 'description', content: description });
  meta.updateTag({ property: 'og:title', content: title });
  meta.updateTag({ property: 'og:description', content: description });
  meta.updateTag({ name: 'twitter:title', content: title });
  meta.updateTag({ name: 'twitter:description', content: description });

  const head = document.head;
  const clearTag = (selector: string) => head.querySelectorAll(selector).forEach(tag => tag.remove());

  if (isNotFound) {
    clearTag('link[rel="canonical"]');
    clearTag('link[rel="alternate"][hreflang]');
    meta.removeTag('property="og:url"');
    meta.updateTag({ name: 'robots', content: 'noindex,follow' });
    return { canonicalUrl: `${CANONICAL_ORIGIN}${relativePath}` };
  }

  meta.removeTag('name="robots"');

  const localizedHome = relativePath === '/' && locale !== 'en';
  const canonicalPath = localizedHome
    ? `/${locale}/`
    : locale === 'en'
      ? relativePath
      : `/${locale}${relativePath}`;
  const canonicalUrl = `${CANONICAL_ORIGIN}${canonicalPath}`;

  let canonicalLink = head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!canonicalLink) {
    canonicalLink = document.createElement('link');
    canonicalLink.rel = 'canonical';
    head.appendChild(canonicalLink);
  }
  canonicalLink.href = canonicalUrl;
  meta.updateTag({ property: 'og:url', content: canonicalUrl });

  // hreflang: identical slugs in every locale, so the mapping is mechanical.
  clearTag('link[rel="alternate"][hreflang]');
  const alternates = alternateUrls(relativePath);
  (['en', 'nl', 'de'] as MarafisLocale[]).forEach(code => {
    const link = document.createElement('link');
    link.rel = 'alternate';
    link.hreflang = code;
    link.href = `${CANONICAL_ORIGIN}${alternates[code]}`;
    head.appendChild(link);
  });
  const defaultLink = document.createElement('link');
  defaultLink.rel = 'alternate';
  defaultLink.hreflang = 'x-default';
  defaultLink.href = `${CANONICAL_ORIGIN}${alternates.en}`;
  head.appendChild(defaultLink);

  return { canonicalUrl };
}

/** Path segments relative to the locale root, e.g. `/services/ai-data-platforms`. */
export function relativePathFromRoute(segments: readonly string[]): {
  relativePath: string;
  locale: MarafisLocale;
} {
  const first = segments[0];
  const locale: MarafisLocale = first === 'nl' || first === 'de' ? first : 'en';
  const rest = locale === 'en' ? segments : segments.slice(1);
  const relativePath = rest.length === 0 ? '/' : `/${rest.join('/')}`;
  return { relativePath, locale };
}

export function metadataContext(): MetadataContext {
  return {
    document: inject(DOCUMENT),
    meta: inject(Meta),
    title: inject(Title),
  };
}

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
  // Captured here, while the injection context is still active.
  const ctx = metadataContext();
  const translate = inject(TranslateService);
  const titleKey = route.data['titleKey'] as string;
  const descriptionKey = route.data['descriptionKey'] as string;
  const isNotFound = route.data['pageKey'] === 'notFound';

  const segments = route.pathFromRoot
    .flatMap(snapshot => snapshot.url.map(segment => segment.path))
    .filter(Boolean);
  const { relativePath, locale } = relativePathFromRoute(segments);

  if (isNotFound) {
    applyPageMetadata(ctx, {
      title: 'Page Not Found | Marafis',
      description: '',
      relativePath,
      locale,
      isNotFound: true,
    });
    return of(true);
  }

  return translate.get([titleKey, descriptionKey]).pipe(
    tap(translations => {
      applyPageMetadata(ctx, {
        title: translations[titleKey] as string,
        description: translations[descriptionKey] as string,
        relativePath,
        locale,
      });
    }),
    map(() => true),
  );
};

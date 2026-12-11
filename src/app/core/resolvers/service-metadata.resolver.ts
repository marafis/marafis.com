import { ResolveFn } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { inject } from '@angular/core';
import { map, tap } from 'rxjs';
import { isServiceSlug, ServiceSlug } from '@core/constants/service.registry';
import {
  applyPageMetadata,
  metadataContext,
  relativePathFromRoute,
} from '@core/services/locale-routing.service';

const ORIGIN = 'https://marafis.com';

/** JSON-LD for a service page: Service + BreadcrumbList, nothing invented. */
function applyServiceSchema(
  context: { document: Document },
  options: {
    name: string;
    description: string;
    canonicalUrl: string;
    locale: 'en' | 'nl' | 'de';
  },
): void {
  const { document } = context;
  document.getElementById('service-schema')?.remove();

  const { canonicalUrl, locale } = options;
  const localePrefix = locale === 'en' ? '' : `/${locale}`;

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Service',
        '@id': `${canonicalUrl}#service`,
        name: options.name,
        serviceType: options.name,
        description: options.description,
        provider: { '@type': 'Organization', name: 'Marafis', url: ORIGIN },
        areaServed: 'Worldwide',
        url: canonicalUrl,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Marafis', item: `${ORIGIN}${localePrefix}/` },
          { '@type': 'ListItem', position: 2, name: 'Services', item: `${ORIGIN}${localePrefix}/services` },
          { '@type': 'ListItem', position: 3, name: options.name, item: canonicalUrl },
        ],
      },
    ],
  };

  const script = document.createElement('script');
  script.type = 'application/ld+json';
  script.id = 'service-schema';
  script.textContent = JSON.stringify(schema);
  document.head.appendChild(script);
}

/**
 * Slug-driven metadata for the six service pages. Unknown slugs never reach the
 * resolver: `serviceSlugGuard` rejects them before the chunk is loaded.
 */
export const serviceMetadataResolver: ResolveFn<boolean> = route => {
  const slug = route.paramMap.get('slug');

  // Everything that needs injection is captured here, synchronously.
  const ctx = metadataContext();
  const translate = inject(TranslateService);

  if (!isServiceSlug(slug)) {
    return map(() => false)(translate.get('pageMeta.notFound.title'));
  }

  const titleKey = `seo.services.${slug}.title`;
  const descriptionKey = `seo.services.${slug}.description`;
  const nameKey = `services.detail.${slug}.name`;
  const segments = route.pathFromRoot
    .flatMap(snapshot => snapshot.url.map(segment => segment.path))
    .filter(Boolean);
  const { relativePath, locale } = relativePathFromRoute(segments);

  return translate.get([titleKey, descriptionKey, nameKey]).pipe(
    tap(translations => {
      const description = translations[descriptionKey] as string;

      const metadata = applyPageMetadata(ctx, {
        title: translations[titleKey] as string,
        description,
        relativePath,
        locale,
      });

      applyServiceSchema(
        { document: ctx.document },
        {
          name: translations[nameKey] as string,
          description,
          canonicalUrl: metadata.canonicalUrl,
          locale,
        },
      );
    }),
    map(() => true),
  );
};

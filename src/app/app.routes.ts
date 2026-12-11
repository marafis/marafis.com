import { Route, Routes } from '@angular/router';
import { localeResolver, pageMetadataResolver } from '@core/services/locale-routing.service';
import { serviceMetadataResolver } from '@core/resolvers/service-metadata.resolver';
import { serviceSlugGuard } from '@core/guards/service-slug.guard';

type Locale = 'en' | 'nl' | 'de';
type PageKey = 'home' | 'services' | 'howWeWork' | 'about' | 'contact' | 'notFound';

/** Every localized page carries its own SEO metadata keys. */
function meta(pageKey: PageKey) {
  return {
    pageKey,
    titleKey: `pageMeta.${pageKey}.title`,
    descriptionKey: `pageMeta.${pageKey}.description`,
  };
}

function page(path: string, key: PageKey, component: Route['loadComponent']): Route {
  return {
    path,
    loadComponent: component,
    data: meta(key),
    resolve: { metadata: pageMetadataResolver },
  };
}

function localeRoutes(locale: Locale, prefix: string): Route {
  const children: Route[] = [
    page('', 'home', () =>
      import('@pages/home/home.component').then(module => module.HomeComponent),
    ),
    page('services', 'services', () =>
      import('@pages/services/services.component').then(module => module.ServicesPageComponent),
    ),
    {
      path: 'services/:slug',
      loadComponent: () =>
        import('@pages/services/service-detail.component')
          .then(module => module.ServiceDetailPageComponent),
      canMatch: [serviceSlugGuard],
      data: { pageKey: 'service' },
      resolve: { metadata: serviceMetadataResolver },
    },
    page('how-we-work', 'howWeWork', () =>
      import('@pages/how-we-work/how-we-work.component')
        .then(module => module.HowWeWorkPageComponent),
    ),
    page('about', 'about', () =>
      import('@pages/about/about.component').then(module => module.AboutPageComponent),
    ),
    page('contact', 'contact', () =>
      import('@pages/contact/contact.component').then(module => module.ContactPageComponent),
    ),
    page('**', 'notFound', () =>
      import('@pages/not-found/not-found.component').then(module => module.NotFoundPageComponent),
    ),
  ];

  return {
    path: prefix,
    data: { locale },
    resolve: { activeLocale: localeResolver },
    children,
  };
}

export const routes: Routes = [
  localeRoutes('nl', 'nl'),
  localeRoutes('de', 'de'),
  localeRoutes('en', ''),
];

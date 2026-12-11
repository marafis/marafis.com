import { Route, Routes } from '@angular/router';
import { localeResolver, pageMetadataResolver } from '@core/services/locale-routing.service';

type Locale = 'en' | 'nl' | 'de';
type PageKey = 'home' | 'services' | 'howWeWork' | 'about' | 'insights' | 'contact' | 'notFound';

function page(path: string, key: PageKey): Route {
  return {
    path,
    loadComponent: () => import('./pages/route-placeholder/route-placeholder.component')
      .then(module => module.RoutePlaceholderComponent),
    data: {
      pageKey: key,
      titleKey: `pageMeta.${key}.title`,
      descriptionKey: `pageMeta.${key}.description`,
    },
    resolve: { metadata: pageMetadataResolver },
  };
}

function localeRoutes(locale: Locale, prefix: string): Route {
  const children: Routes = [
    {
      path: '',
      pathMatch: 'full',
      loadComponent: () => import('./pages/home/home.component').then(module => module.HomeComponent),
      data: {
        pageKey: 'home',
        titleKey: 'pageMeta.home.title',
        descriptionKey: 'pageMeta.home.description',
      },
      resolve: { metadata: pageMetadataResolver },
    },
    page('services', 'services'),
    page('how-we-work', 'howWeWork'),
    page('about', 'about'),
    {
      path: 'insights',
      loadComponent: () => import('@pages/blog/blog-index.component')
        .then(module => module.BlogIndexComponent),
      data: {
        pageKey: 'insights',
        titleKey: 'pageMeta.insights.title',
        descriptionKey: 'pageMeta.insights.description',
      },
      resolve: { metadata: pageMetadataResolver },
    },
    {
      path: 'insights/:category',
      loadComponent: () => import('@pages/blog/blog-index.component')
        .then(module => module.BlogIndexComponent),
      data: {
        pageKey: 'insights',
        titleKey: 'pageMeta.insights.title',
        descriptionKey: 'pageMeta.insights.description',
      },
      resolve: { metadata: pageMetadataResolver },
    },
    // CMS article routes remain English-only until real translations are confirmed.
    ...(locale === 'en' ? [{
      path: 'insights/:category/:slug',
      loadComponent: () => import('@pages/blog/common/article-details/article-details')
        .then(module => module.ArticleDetails),
      data: {
        pageKey: 'insights',
        titleKey: 'pageMeta.insights.title',
        descriptionKey: 'pageMeta.insights.description',
      },
      resolve: { metadata: pageMetadataResolver },
    } satisfies Route] : []),
    page('contact', 'contact'),
    page('**', 'notFound'),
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

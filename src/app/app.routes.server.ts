import { RenderMode, ServerRoute } from '@angular/ssr';

const prerenderedPages = [
  '',
  'services',
  'how-we-work',
  'about',
  'insights',
  'contact',
  'nl',
  'nl/services',
  'nl/how-we-work',
  'nl/about',
  'nl/insights',
  'nl/contact',
  'de',
  'de/services',
  'de/how-we-work',
  'de/about',
  'de/insights',
  'de/contact',
];

const prerenderRoutes: ServerRoute[] = prerenderedPages.map(path => ({
  path,
  renderMode: RenderMode.Prerender,
}));

export const serverRoutes: ServerRoute[] = [
  ...prerenderRoutes,
  { path: 'insights/:category', renderMode: RenderMode.Server },
  { path: 'insights/:category/:slug', renderMode: RenderMode.Server },
  { path: 'nl/insights/:category', renderMode: RenderMode.Server },
  { path: 'de/insights/:category', renderMode: RenderMode.Server },
  // Unknown paths render the localized not-found route when Angular SSR runs.
  { path: '**', renderMode: RenderMode.Server },
];

import { RenderMode, ServerRoute } from '@angular/ssr';

export const SERVICE_SLUGS = [
  'ai-application-engineering',
  'ai-data-platforms',
  'ai-agents-automation',
  'platform-modernisation',
  'data-engineering',
  'production-ai-operations',
] as const;

const parameterisedPages = ['services', 'how-we-work', 'about', 'contact'];

/** Concrete, non-parameterised routes. */
const staticPages: string[] = [
  '',
  ...parameterisedPages,
  ...['nl', 'de'].flatMap(locale => [
    locale,
    ...parameterisedPages.map(page => `${locale}/${page}`),
  ]),
];

const staticRoutes: ServerRoute[] = staticPages.map(path => ({
  path,
  renderMode: RenderMode.Prerender,
}));

/**
 * `services/:slug` is a parameterised route, so Angular needs the concrete
 * parameter values rather than concrete paths. The registry list is the single
 * source of truth for what gets prerendered.
 */
const serviceDetailParams = async (): Promise<Record<string, string>[]> =>
  SERVICE_SLUGS.map(slug => ({ slug }));

const serviceDetailRoutes: ServerRoute[] = ['', 'nl/', 'de/'].map(prefix => ({
  path: `${prefix}services/:slug`,
  renderMode: RenderMode.Prerender,
  getPrerenderParams: serviceDetailParams,
}));

export const serverRoutes: ServerRoute[] = [
  ...staticRoutes,
  ...serviceDetailRoutes,
  // Unknown paths render the localized not-found route when Angular SSR runs.
  { path: '**', renderMode: RenderMode.Server },
];

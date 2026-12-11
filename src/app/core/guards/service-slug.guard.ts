import { inject } from '@angular/core';
import { CanMatchFn, Router, UrlSegment } from '@angular/router';
import { isServiceSlug } from '@core/constants/service.registry';

/**
 * Rejects unknown service slugs before the page chunk loads.
 *
 * In production every valid route is prerendered and nginx answers unknown
 * paths with a real 404; this guard keeps SSR/dev behaviour equivalent by
 * routing to the localized not-found page (which sets the 404 status).
 */
export const serviceSlugGuard: CanMatchFn = (_route, segments: UrlSegment[]) => {
  const slug = segments[segments.length - 1]?.path;
  if (isServiceSlug(slug)) {
    return true;
  }

  const router = inject(Router);
  const first = segments[0]?.path;
  const locale = first === 'nl' || first === 'de' ? first : '';
  return router.createUrlTree([locale ? `/${locale}/not-found` : '/not-found']);
};

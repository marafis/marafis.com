import { HttpInterceptorFn } from '@angular/common/http';

/**
 * Retired: this interceptor previously attached a CMS bearer token that was
 * shipped to the browser. It is intentionally a no-op now and must not be
 * re-registered. If CMS publishing returns, authenticate on the server.
 */
export const strapiInterceptor: HttpInterceptorFn = (req, next) => next(req);

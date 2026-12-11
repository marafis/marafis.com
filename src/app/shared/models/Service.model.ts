import { ServiceSlug } from '@core/constants/service.registry';

/** Legacy card model, still used by the preserved services-section component. */
export interface ServiceItem {
  number: string;
  name: string;
  description: string;
  svgPath: string;      // inline SVG markup string
}

/** One row of the Services hub index (and any service card elsewhere). */
export interface ServiceCard {
  number: string;
  slug: ServiceSlug;
  nameKey: string;
  summaryKey: string;
  svgPath: string;
}

/** Copy for a single service page, resolved from `services.detail.<slug>`. */
export interface ServiceCopy {
  name: string;
  summary: string;
  hero: { eyebrow: string; title: string; titleEmphasis: string; sub: string };
  problem: { heading: string; body: string; points: string[] };
  deliverables: { heading: string; intro: string; items: { title: string; body: string }[] };
  approach: { heading: string; body: string; points: string[] };
  integration: { heading: string; body: string; points: string[] };
  gcp: { heading: string; body: string };
  ext?: { heading: string; body: string; points: string[] };
  related: { heading: string };
  cta: { heading: string; body: string; label: string };
}

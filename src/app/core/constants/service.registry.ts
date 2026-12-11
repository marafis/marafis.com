/** Permanent service identifiers. These are URLs — never rename them. */
export const SERVICE_SLUGS = [
  'ai-application-engineering',
  'ai-data-platforms',
  'ai-agents-automation',
  'platform-modernisation',
  'data-engineering',
  'production-ai-operations',
] as const;

export type ServiceSlug = (typeof SERVICE_SLUGS)[number];

/** Position in the end-to-end delivery chain. */
export type ServiceGroup = 'foundation' | 'ai-layer' | 'build' | 'sustain';

export type ServiceIcon =
  | 'application'
  | 'platform'
  | 'agents'
  | 'modernisation'
  | 'data'
  | 'operations';

export type ArtefactId = 'rag' | 'agents' | 'data-pipeline' | 'operations';

export interface ServiceDefinition {
  readonly slug: ServiceSlug;
  readonly order: 1 | 2 | 3 | 4 | 5 | 6;
  readonly group: ServiceGroup;
  readonly icon: ServiceIcon;
  /** Reference architecture shown on the page, when one genuinely fits. */
  readonly artefact?: ArtefactId;
  /** Exactly two siblings: upstream and downstream in the chain. */
  readonly related: readonly [ServiceSlug, ServiceSlug];
  /** GCP products, only where they genuinely apply. Not translated. */
  readonly gcp: readonly string[];
}

export const SERVICE_REGISTRY: Record<ServiceSlug, ServiceDefinition> = {
  'ai-application-engineering': {
    slug: 'ai-application-engineering',
    order: 1,
    group: 'build',
    icon: 'application',
    artefact: 'rag',
    related: ['ai-data-platforms', 'production-ai-operations'],
    gcp: ['Vertex AI', 'Gemini', 'Vertex AI Search', 'Cloud Run', 'Cloud Storage'],
  },
  'ai-data-platforms': {
    slug: 'ai-data-platforms',
    order: 2,
    group: 'ai-layer',
    icon: 'platform',
    related: ['data-engineering', 'ai-application-engineering'],
    gcp: ['BigQuery', 'Vertex AI', 'Cloud Storage', 'Cloud IAM', 'Cloud Monitoring'],
  },
  'ai-agents-automation': {
    slug: 'ai-agents-automation',
    order: 3,
    group: 'build',
    icon: 'agents',
    artefact: 'agents',
    related: ['ai-application-engineering', 'production-ai-operations'],
    gcp: ['Gemini', 'Vertex AI', 'Cloud Run', 'Pub/Sub', 'Cloud Logging'],
  },
  'platform-modernisation': {
    slug: 'platform-modernisation',
    order: 4,
    group: 'foundation',
    icon: 'modernisation',
    related: ['data-engineering', 'ai-data-platforms'],
    gcp: ['Cloud Run', 'GKE', 'Cloud Build', 'Artifact Registry'],
  },
  'data-engineering': {
    slug: 'data-engineering',
    order: 5,
    group: 'foundation',
    icon: 'data',
    artefact: 'data-pipeline',
    related: ['platform-modernisation', 'ai-data-platforms'],
    gcp: ['BigQuery', 'Dataflow', 'Pub/Sub', 'Cloud Storage', 'Dataplex'],
  },
  'production-ai-operations': {
    slug: 'production-ai-operations',
    order: 6,
    group: 'sustain',
    icon: 'operations',
    artefact: 'operations',
    related: ['ai-application-engineering', 'ai-agents-automation'],
    gcp: ['Vertex AI', 'Cloud Monitoring', 'Cloud Logging', 'Cloud Trace', 'BigQuery'],
  },
};

export const SERVICE_LIST: readonly ServiceDefinition[] = SERVICE_SLUGS.map(
  slug => SERVICE_REGISTRY[slug],
).sort((a, b) => a.order - b.order);

export function isServiceSlug(value: string | null | undefined): value is ServiceSlug {
  return !!value && (SERVICE_SLUGS as readonly string[]).includes(value);
}

/** Abstract hairline marks, reused from the existing brand set. */
export const SERVICE_ICONS: Record<ServiceIcon, string> = {
  application: `
    <svg viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="1" y="1" width="40" height="40" stroke="#C9A84C" stroke-width="0.5"/>
      <circle cx="21" cy="21" r="8" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="21" y1="1"  x2="21" y2="13" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="21" y1="29" x2="21" y2="41" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="1"  y1="21" x2="13" y2="21" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="29" y1="21" x2="41" y2="21" stroke="#C9A84C" stroke-width="0.5"/>
      <circle cx="21" cy="21" r="2" fill="#C9A84C"/>
    </svg>`,
  platform: `
    <svg viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M4 32 L21 10 L38 32" stroke="#C9A84C" stroke-width="0.5"/>
      <path d="M10 26 L21 14 L32 26" stroke="#C9A84C" stroke-width="0.5" opacity="0.5"/>
      <circle cx="21" cy="10" r="2" fill="#C9A84C"/>
      <line x1="4" y1="32" x2="38" y2="32" stroke="#C9A84C" stroke-width="0.5"/>
    </svg>`,
  agents: `
    <svg viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6"  y="6"  width="12" height="12" stroke="#C9A84C" stroke-width="0.5"/>
      <rect x="24" y="6"  width="12" height="12" stroke="#C9A84C" stroke-width="0.5"/>
      <rect x="6"  y="24" width="12" height="12" stroke="#C9A84C" stroke-width="0.5"/>
      <rect x="24" y="24" width="12" height="12" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="18" y1="12" x2="24" y2="12" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="12" y1="18" x2="12" y2="24" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="30" y1="18" x2="30" y2="24" stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="18" y1="30" x2="24" y2="30" stroke="#C9A84C" stroke-width="0.5"/>
    </svg>`,
  modernisation: `
    <svg viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <polyline points="6,32 16,18 24,24 36,8" stroke="#C9A84C" stroke-width="0.5" fill="none"/>
      <circle cx="6"  cy="32" r="2" fill="#C9A84C"/>
      <circle cx="36" cy="8"  r="2" fill="#C9A84C"/>
      <rect x="1" y="36" width="40" height="0.5" fill="#C9A84C" opacity="0.3"/>
    </svg>`,
  data: `
    <svg viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="21" cy="21" r="14" stroke="#C9A84C" stroke-width="0.5" stroke-dasharray="3 3"/>
      <circle cx="21" cy="21" r="7"  stroke="#C9A84C" stroke-width="0.5"/>
      <line x1="21" y1="7"  x2="21" y2="35" stroke="#C9A84C" stroke-width="0.5" opacity="0.4"/>
      <line x1="7"  y1="21" x2="35" y2="21" stroke="#C9A84C" stroke-width="0.5" opacity="0.4"/>
      <circle cx="21" cy="21" r="2" fill="#C9A84C"/>
    </svg>`,
  operations: `
    <svg viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M21 4 L36 12 L36 28 L21 36 L6 28 L6 12 Z" stroke="#C9A84C" stroke-width="0.5"/>
      <path d="M21 12 L28 16 L28 24 L21 28 L14 24 L14 16 Z" stroke="#C9A84C" stroke-width="0.5" opacity="0.5"/>
      <circle cx="21" cy="20" r="2" fill="none" stroke="#C9A84C" stroke-width="0.5"/>
      <circle cx="21" cy="20" r="0.75" fill="#C9A84C"/>
    </svg>`,
};

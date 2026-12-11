import { inject, Injectable } from '@angular/core';
import {
  ContactItem,
  Industry,
  NavLink,
  ProcessStep,
  Stat,
} from '@shared/models/Content.model';
import { ServiceCard } from '@shared/models/Service.model';
import {
  SERVICE_ICONS,
  SERVICE_LIST,
  SERVICE_REGISTRY,
} from '@core/constants/service.registry';
import { TranslateService } from '@ngx-translate/core';

@Injectable({ providedIn: 'root' })
export class ContentService {
  private readonly translate = inject(TranslateService);

  categoryLabel(categoryName: string): string {
    if (categoryName === 'All') {
      return this.translate.instant('blog.allCategories') as string;
    }

    const slug = categoryName
      .toLowerCase()
      .replace(/&/g, '')
      .replace(/\s+/g, '-')
      .replace(/-{2,}/g, '-')
      .replace(/^-|-$/g, '');
    const translationKey = `insightsCategories.${slug}`;
    const translatedLabel = this.translate.instant(translationKey) as string;

    return translatedLabel === translationKey ? categoryName : translatedLabel;
  }

  // ── NAVIGATION ────────────────────────────────────────────────────
  readonly navLinks: NavLink[] = [
    { label: 'nav.home', route: '/' },
    { label: 'nav.services', route: '/services' },
    { label: 'nav.how-we-work', route: '/how-we-work' },
    { label: 'nav.about', route: '/about' },
    { label: 'nav.contact', route: '/contact' },
  ];

  // ── MARQUEE (retained: the preserved marquee component still reads this) ──
  readonly marqueeItems: string[] = [
    'marqueeItems.ai-architecture',
    'marqueeItems.retrieval-rag',
    'marqueeItems.agentic-workflows',
    'marqueeItems.enterprise-integration',
    'marqueeItems.ai-data-platforms',
    'marqueeItems.model-evaluation',
    'marqueeItems.mlops-observability',
    'marqueeItems.production-readiness',
  ];
  // ── SERVICES (single source of truth: the typed registry) ─────────
  readonly services: ServiceCard[] = SERVICE_LIST.map((definition, index) => ({
    number: String(index + 1).padStart(2, '0'),
    slug: definition.slug,
    nameKey: `services.detail.${definition.slug}.name`,
    summaryKey: `services.detail.${definition.slug}.summary`,
    svgPath: SERVICE_ICONS[definition.icon],
  }));

  readonly serviceDefinitions = SERVICE_REGISTRY;

  // ── DELIVERY CHAIN ────────────────────────────────────────────────
  readonly chainGroups = ['foundation', 'ai-layer', 'build', 'sustain'] as const;

  // ── PROCESS STEPS (six-stage delivery model) ──────────────────────
  readonly processSteps: ProcessStep[] = [
    {
      numeral: 'I',
      title: 'sections.approach.processSteps.discover.title',
      description: 'sections.approach.processSteps.discover.description',
    },
    {
      numeral: 'II',
      title: 'sections.approach.processSteps.frame.title',
      description: 'sections.approach.processSteps.frame.description',
    },
    {
      numeral: 'III',
      title: 'sections.approach.processSteps.prototype.title',
      description: 'sections.approach.processSteps.prototype.description',
    },
    {
      numeral: 'IV',
      title: 'sections.approach.processSteps.productionise.title',
      description: 'sections.approach.processSteps.productionise.description',
    },
    {
      numeral: 'V',
      title: 'sections.approach.processSteps.embed.title',
      description: 'sections.approach.processSteps.embed.description',
    },
    {
      numeral: 'VI',
      title: 'sections.approach.processSteps.transfer.title',
      description: 'sections.approach.processSteps.transfer.description',
    },
  ];

  // ── ENGAGEMENT MODELS (retained: the preserved engagement component reads this) ──
  readonly engagementModels: readonly string[] = ['advisory', 'build', 'embedded'];
  // ── OPERATING PRINCIPLES ──────────────────────────────────────────
  readonly principles: readonly string[] = ['evidence', 'scope', 'transfer', 'honesty'];

  // ── STATS ─────────────────────────────────────────────────────────
  // No longer rendered anywhere (unverified claims retired in Stage 0).
  // Kept only so the preserved proof-band component still type-checks.
  readonly stats: Stat[] = [
    { value: '20', suffix: '+', label: 'sections.about.years-experience' },
    { value: '50', suffix: '+', label: 'sections.about.projects-delivered' },
    { value: '6', label: 'sections.about.industry-sectors' },
    { value: '3', label: 'sections.about.cloud-platforms' },
  ];

  // ── INDUSTRIES ────────────────────────────────────────────────────
  readonly industries: Industry[] = [
    { name: 'industries.financial' },
    { name: 'industries.insurance' },
    { name: 'industries.e-commerce' },
    { name: 'industries.telecommunications' },
    { name: 'industries.cloud' },
    { name: 'industries.enterprise' },
  ];

  readonly techTags: string[] = [
    'Python', 'TypeScript', 'Java & Spring', 'Vertex AI', 'Gemini', 'BigQuery',
    'Cloud Run', 'GKE', 'Dataflow', 'Pub/Sub', 'Kubernetes', 'Terraform',
    'pgvector', 'Kafka', 'PostgreSQL', 'OpenSearch', 'CI/CD',
  ];

  // ── CONTACT ───────────────────────────────────────────────────────
  readonly contactItems: ContactItem[] = [
    { icon: 'email', label: 'hello@marafis.com', href: 'mailto:hello@marafis.com' },
    { icon: 'web', label: 'www.marafis.com', href: 'https://marafis.com' },
    { icon: 'linkedin', label: 'LinkedIn: marafis.com', href: 'https://www.linkedin.com/company/marafis' },
    { icon: 'facebook', label: 'Facebook: marafis.com', href: 'https://www.facebook.com/marafisconsultancy' },
  ];

  // ── FOOTER LINKS ──────────────────────────────────────────────────
  readonly footerServices: { label: string; route: string }[] =
    SERVICE_LIST.map(definition => ({
      label: `services.detail.${definition.slug}.name`,
      route: `/services/${definition.slug}`,
    }));

  readonly footerCompany: { label: string; route: string }[] = [
    { label: 'footer.about', route: '/about' },
    { label: 'footer.our-approach', route: '/how-we-work' },
    { label: 'footer.industries', route: '/about' },
    { label: 'footer.contact-us', route: '/contact' },
  ];
}

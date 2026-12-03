import { db } from './db';
import type {
  ActivePage,
  BrandItem,
  IndustryItem,
  NavMenuItem,
  NavbarConfig,
  PackageItem,
  ServiceItem,
  SocialLinks,
  SubMenuItem,
  WebsiteContent,
} from './types';

/* ------------------------------------------------------------------ */
/* Routing                                                             */
/* ------------------------------------------------------------------ */

/** Maps the legacy SPA page keys (still stored in the navbar config) to real URLs. */
export const PAGE_PATHS: Record<string, string> = {
  home: '/',
  about: '/about',
  services: '/services',
  brands: '/#brands-section',
  packages: '/pricing',
  refer: '/refer',
  contact: '/contact',
  demo: '/book-consultation',
  'schedule-demo': '/book-consultation',
  privacy: '/privacy',
  terms: '/terms',
  cookies: '/cookies',
  admin: '/admin',
  'store-portal': '/admin',
};

/** "srv-call-answering" -> "call-answering" (URL slug for /services/[slug]). */
export const serviceSlug = (id: string) => id.replace(/^srv-/, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-');

export function pagePath(page?: ActivePage | string): string {
  return (page && PAGE_PATHS[page]) || '/';
}

/** Resolve a navbar item (page / section / external) to an href. */
export function navHref(item: NavMenuItem | SubMenuItem): string {
  if (item.targetType === 'external' && item.externalUrl) return item.externalUrl;
  if (item.targetType === 'section' && item.sectionId) {
    // Service ids map to their own crawlable service page; other sections live on the home page.
    if (item.sectionId.startsWith('srv-')) return `/services/${serviceSlug(item.sectionId)}`;
    if (item.sectionId === 'services-section' && item.page === 'services') return '/services';
    return `/#${item.sectionId}`;
  }
  return pagePath(item.page);
}

/** Whether a top-level nav item matches the current URL path. */
export function isNavActive(item: NavMenuItem, currentPath: string): boolean {
  const href = navHref(item).split('#')[0] || '/';
  if (item.targetType === 'section' && item.page !== 'services') return false;
  if (href === '/') return currentPath === '/';
  return currentPath === href || currentPath.startsWith(`${href}/`);
}

/* ------------------------------------------------------------------ */
/* Defaults (used when the database is missing a value)               */
/* ------------------------------------------------------------------ */

export const DEFAULT_CONTACT: WebsiteContent['contactInfo'] = {
  companyName: 'Callingdesk Global',
  tagline: 'CONNECT • SUPPORT • GROW',
  email: 'Support-system@callingdesk.co.uk',
  phone: '+44 7836 725187',
  address: '263 Harrow Road, Wembley, HA9 6BJ, United Kingdom',
  hours: 'Monday – Sunday: 12:00 pm – 12:00 am | 24/7 Priority Emergency Handling Available',
  socials: [],
};

export const DEFAULT_HERO: WebsiteContent['hero'] = {
  mainHeading: 'YOUR BUSINESS, EVERYWHERE. OUR VOICE, WORLDWIDE.',
  supportingHeading: 'Connect with customers across borders.',
  description:
    'Connect with customers across borders. Deliver exceptional support, simplify operations, and grow your business globally with Callingdesk Global.',
  primaryCtaText: 'Schedule a Demo',
  secondaryCtaText: 'Explore Our Solutions',
};

/** Extra bullet points shown in each service's detail dialog. */
export const SERVICE_CAPABILITIES: Record<string, string[]> = {
  'srv-call-answering': [
    'Includes Dedicated Account Manager oversight',
    'Consistent call greeting aligned with your brand guidelines',
    'Daily Excel call logging and monthly summary reporting',
  ],
  'srv-customer-support': [
    'Supervised by your Dedicated Account Manager',
    'Escalation handling & structured customer feedback capture',
    'Seamless coordination across busy service hours',
  ],
  'srv-order-taking': [
    'Built for EPOS System & 3rd Party Integration workflows',
    'Thorough menu item, modifier, and allergy verification',
    'Menu Upselling & direct customer diversion support',
  ],
  'srv-upselling': [
    'Focused menu upselling during live telephone orders',
    'Promotional bundle & discount voucher awareness',
    'Natural customer-friendly conversion approach',
  ],
  'srv-marketing': [
    'Supports Graphic Designs & Menus updates',
    'Discount Vouchers, Postcard & Social Media Marketing support',
    'Coordinated with customer call campaigns',
  ],
  'srv-email-sms': [
    'Email Marketing & SMS Marketing campaign delivery',
    'Promotional offer announcements & repeat-customer follow-ups',
    'Unified with your telephone enquiry campaigns',
  ],
  'srv-data-reporting': [
    'Daily Excel Report & Monthly Progress Report delivery',
    'Structured customer data collection & Reviews & Feedback tracking',
    'Reviewed regularly with your Dedicated Account Manager',
  ],
};

export const DEFAULT_CAPABILITIES = [
  'Customised workflows aligned with your brand tone',
  'Structured call logging and operational reporting',
  'Dedicated account manager oversight',
];

/* ------------------------------------------------------------------ */
/* Data access                                                         */
/* ------------------------------------------------------------------ */

const byOrder = <T extends { order?: number }>(a: T, b: T) => (a.order || 0) - (b.order || 0);

export interface SiteData {
  content: WebsiteContent;
  contact: WebsiteContent['contactInfo'];
  hero: WebsiteContent['hero'];
  navbar: NavbarConfig;
  services: ServiceItem[];
  industries: IndustryItem[];
  packages: PackageItem[];
  brands: BrandItem[];
}

/** Everything a public page needs, read fresh from the database on each request. */
export function getSiteData(): SiteData {
  const content = db.getContent();
  return {
    content,
    contact: { ...DEFAULT_CONTACT, ...(content?.contactInfo || {}) },
    hero: { ...DEFAULT_HERO, ...(content?.hero || {}) },
    navbar: db.getNavbar() as unknown as NavbarConfig,
    services: db.getServices().filter((s) => s.enabled).sort(byOrder),
    industries: db.getIndustries().filter((i) => i.enabled).sort(byOrder),
    packages: db.getPackages().filter((p) => p.enabled).sort(byOrder),
    brands: db
      .getBrands()
      .filter((b) => b.enabled !== false && !`${b.name} ${b.logoText}`.toLowerCase().includes('calling desk'))
      .sort(byOrder),
  };
}

/* ------------------------------------------------------------------ */
/* Formatting helpers                                                  */
/* ------------------------------------------------------------------ */

export const telHref = (phone: string) => `tel:${(phone || '').replace(/[^\d+]/g, '')}`;

/** "CALL ANSWERING" -> "Call Answering" (keeps short acronyms like EPOS/SMS). */
export function titleCase(text: string): string {
  return (text || '')
    .toLowerCase()
    .replace(/\b([a-z])([a-z]*)/g, (_m, first: string, rest: string) => first.toUpperCase() + rest)
    .replace(/\b(Epos|Sms|Uk|3rd)\b/g, (m) => (m === '3rd' ? m : m.toUpperCase()));
}

export type SocialKey = keyof SocialLinks;

/** Merge socialLinks + legacy socials[] into a clean list of real profile URLs. */
export function getSocialList(contact: WebsiteContent['contactInfo']): { key: SocialKey; name: string; url: string }[] {
  const merged: Record<SocialKey, string> = {
    instagram: contact.socialLinks?.instagram || '',
    whatsapp: contact.socialLinks?.whatsapp || '',
    facebook: contact.socialLinks?.facebook || '',
    linkedin: contact.socialLinks?.linkedin || '',
  };
  for (const item of contact.socials || []) {
    const p = (item.platform || '').toLowerCase();
    if (!item.url) continue;
    if (p.includes('insta') && !merged.instagram) merged.instagram = item.url;
    else if (p.includes('whats') && !merged.whatsapp) merged.whatsapp = item.url;
    else if (p.includes('face') && !merged.facebook) merged.facebook = item.url;
    else if (p.includes('link') && !merged.linkedin) merged.linkedin = item.url;
  }

  const names: Record<SocialKey, string> = {
    instagram: 'Instagram',
    whatsapp: 'WhatsApp',
    facebook: 'Facebook',
    linkedin: 'LinkedIn',
  };

  const list: { key: SocialKey; name: string; url: string }[] = [];
  for (const key of Object.keys(names) as SocialKey[]) {
    let url = (merged[key] || '').trim();
    if (!url) continue;
    if (key === 'whatsapp' && !/^https?:\/\//i.test(url)) url = `https://wa.me/${url.replace(/\D/g, '')}`;
    else if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    // Skip placeholder links that only point at the platform's home page.
    try {
      const u = new URL(url);
      if ((u.pathname === '/' || u.pathname === '') && !u.search) continue;
    } catch {
      continue;
    }
    list.push({ key, name: names[key], url });
  }
  return list;
}

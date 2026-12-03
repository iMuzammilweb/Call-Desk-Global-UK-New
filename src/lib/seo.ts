/**
 * SEO: per-page titles/descriptions and schema.org structured data.
 *
 * Target searches (from keyword research, Dec 2026): "call answering service UK",
 * "telephone answering service", "virtual receptionist", "restaurant / takeaway
 * phone answering", "telephone order taking service", "customer support outsourcing".
 * Titles stay under ~60 characters and descriptions under ~160 so Google shows them in full.
 */
import { getSocialList, serviceSlug, type SiteData } from './site';
import type { ServiceItem } from './types';

export const SITE_URL = 'https://callingdesk.co.uk';
export const BRAND = 'Callingdesk Global';

export interface PageMeta {
  title: string;
  description: string;
}

export const PAGES: Record<string, PageMeta> = {
  home: {
    title: 'Call Answering & Order Taking Service | Callingdesk Global',
    description:
      'UK call answering, telephone order taking and customer support for restaurants, takeaways and growing businesses, with a dedicated account manager.',
  },
  about: {
    title: 'About Us | UK Call Answering Team | Callingdesk Global',
    description:
      'Callingdesk Global is a dedicated extension of your customer experience — human-first call handling, order capture and customer support from Wembley, London.',
  },
  services: {
    title: 'Call Answering & Support Services | Callingdesk Global',
    description:
      'Call answering, customer support, telephone order taking, upselling, marketing, email & SMS campaigns and reporting — one partner, multiple solutions.',
  },
  pricing: {
    title: 'Call Answering Pricing & Plans | Callingdesk Global',
    description:
      'Compare Call Answering, All-in-1 Solution and Customize plans — telephone answering and order taking packages quoted around your call volume.',
  },
  contact: {
    title: 'Contact Us | Call Answering Service London | Callingdesk Global',
    description:
      'Contact Callingdesk Global by phone, email or enquiry form. 263 Harrow Road, Wembley, London. Tailored call answering and customer support solutions.',
  },
  refer: {
    title: 'Refer & Earn Partner Programme | Callingdesk Global',
    description:
      'Refer a business that needs reliable call answering, customer support or telephone order handling and earn partner rewards with Callingdesk Global.',
  },
  book: {
    title: 'Book a Consultation | Call Answering Demo | Callingdesk Global',
    description:
      'Book a consultation or walkthrough with Callingdesk Global to review call handling, EPOS telephone order capture and reporting for your business.',
  },
};

export const serviceMeta = (s: ServiceItem): PageMeta => ({
  title: `${s.name} | ${BRAND}`.length <= 62 ? `${s.name} | ${BRAND}` : `${s.name} | Callingdesk`,
  description: (s.shortDescription || s.fullDescription || '').slice(0, 158),
});

export const abs = (path: string) => new URL(path, SITE_URL).href;

/** "Monday – Sunday: 12:00 pm – 12:00 am | …" -> opening hours spec (only for the pattern we know). */
function openingHours(hours: string) {
  const m = hours.match(/monday\s*[–-]\s*sunday:\s*(\d{1,2}):(\d{2})\s*(am|pm)\s*[–-]\s*(\d{1,2}):(\d{2})\s*(am|pm)/i);
  if (!m) return undefined;
  const to24 = (h: string, min: string, ap: string) => {
    let hh = Number(h) % 12;
    if (ap.toLowerCase() === 'pm') hh += 12;
    return `${String(hh).padStart(2, '0')}:${min}`;
  };
  const opens = to24(m[1], m[2], m[3]);
  let closes = to24(m[4], m[5], m[6]);
  if (closes === '00:00') closes = '23:59';
  return [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens,
      closes,
    },
  ];
}

/** Site-wide graph: Organization + LocalBusiness + WebSite (+ page-specific nodes). */
export function siteGraph(site: SiteData, extra: object[] = []) {
  const { contact, services } = site;
  // Profile URLs only (no chat links), without tracking parameters.
  const sameAs = getSocialList(contact)
    .filter((s) => s.key !== 'whatsapp')
    .map((s) => {
      const u = new URL(s.url);
      return `${u.origin}${u.pathname}`;
    });
  const orgId = `${SITE_URL}/#organization`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['Organization', 'ProfessionalService'],
        '@id': orgId,
        name: BRAND,
        alternateName: ['Callingdesk', 'Calling Desk Global', 'Callingdesk UK'],
        url: `${SITE_URL}/`,
        logo: { '@type': 'ImageObject', url: abs('/favicon-512x512.png'), width: 512, height: 512 },
        image: abs('/og-image.jpg'),
        slogan: 'Connect • Support • Grow',
        description:
          'Professional call answering, customer support, telephone order taking, marketing and business support solutions tailored to your business.',
        email: contact.email,
        telephone: contact.phone,
        address: {
          '@type': 'PostalAddress',
          streetAddress: '263 Harrow Road',
          addressLocality: 'Wembley',
          addressRegion: 'London',
          postalCode: 'HA9 6BJ',
          addressCountry: 'GB',
        },
        areaServed: [{ '@type': 'Country', name: 'United Kingdom' }, 'Worldwide'],
        openingHoursSpecification: openingHours(contact.hours || ''),
        contactPoint: {
          '@type': 'ContactPoint',
          telephone: contact.phone,
          email: contact.email,
          contactType: 'customer service',
          areaServed: 'GB',
          availableLanguage: ['English'],
        },
        sameAs: sameAs.length ? sameAs : undefined,
        knowsAbout: ['Call answering', 'Telephone answering service', 'Virtual receptionist', 'Telephone order taking', 'Customer support outsourcing', 'EPOS order entry'],
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: 'Call answering and customer support services',
          itemListElement: services.map((s) => ({
            '@type': 'Offer',
            itemOffered: { '@type': 'Service', name: s.name, url: abs(`/services/${serviceSlug(s.id)}`) },
          })),
        },
      },
      {
        '@type': 'WebSite',
        '@id': `${SITE_URL}/#website`,
        url: `${SITE_URL}/`,
        name: BRAND,
        inLanguage: 'en-GB',
        publisher: { '@id': orgId },
      },
      ...extra,
    ],
  };
}

export function breadcrumbNode(items: { name: string; path: string }[]) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export function serviceNode(s: ServiceItem) {
  return {
    '@type': 'Service',
    '@id': abs(`/services/${serviceSlug(s.id)}#service`),
    name: s.name,
    serviceType: s.name,
    description: s.fullDescription || s.shortDescription,
    url: abs(`/services/${serviceSlug(s.id)}`),
    provider: { '@id': `${SITE_URL}/#organization` },
    areaServed: [{ '@type': 'Country', name: 'United Kingdom' }, 'Worldwide'],
  };
}

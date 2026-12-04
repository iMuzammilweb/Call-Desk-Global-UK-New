/**
 * Seasonal offer popup (src/components/PromoPopup.astro).
 *
 * - enabled: set to false to switch the popup off.
 * - id: change it for a new campaign so visitors see the new popup.
 * - endsAt: the popup stops showing automatically after this moment (UK time).
 * - delayMs: how long after the page appears the popup opens.
 *
 * Visitors see it once per visit (browser tab session). Add ?promo=1 to any URL
 * to show it again for testing.
 */
export const PROMO = {
  enabled: true,
  id: 'winter-2026',
  endsAt: '2027-01-06T00:00:00Z',
  delayMs: 2500,
  image: 'promo_winter',
  alt: 'CallingDesk Global Winter Christmas special offer: £200, was £400. 50% off, limited-time winter discount.',
  cta: 'Claim 50% off',
  /** Pre-filled into the consultation form so the team knows the lead came from the offer. */
  message: 'I would like the Winter Christmas special offer (£200, was £400).',
};

export function promoActive(now = new Date()): boolean {
  return PROMO.enabled && now < new Date(PROMO.endsAt);
}

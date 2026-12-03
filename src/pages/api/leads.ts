import type { APIRoute } from 'astro';
import { db } from '../../lib/db';
import { json, requireAdmin } from '../../lib/http';
import { tx } from '../../lib/tx';

/** Lead data contains customer PII: admin only. */
const GET_handler: APIRoute = ({ request }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const allLeads = db.getLeads();
  return json({
    success: true,
    allLeads,
    packageEnquiries: allLeads.filter((l) => l.type === 'package_enquiry'),
    demoBookings: allLeads.filter((l) => l.type === 'demo_request'),
    referrals: allLeads
      .filter((l) => l.type === 'referral')
      // The admin UI reads referral.name; leads are stored with fullName.
      .map((l) => ({ ...l, name: l.fullName })),
    contactMessages: allLeads.filter((l) => l.type === 'contact'),
  });
};

export const GET = tx(GET_handler);

import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean, isEmail, rateLimited } from '../../../lib/http';
import { tx } from '../../../lib/tx';

/**
 * Public enquiry endpoints:
 *   POST /api/enquiries/package | demo | referral | contact
 * Accepts JSON or form-encoded bodies (so forms also work without JavaScript).
 */
const POST_handler: APIRoute = async ({ request, params, clientAddress }) => {
  const type = params.type;
  if (!['package', 'demo', 'referral', 'contact'].includes(String(type))) {
    return json({ error: 'Unknown enquiry type' }, 404);
  }

  const contentType = request.headers.get('content-type') || '';
  let body: Record<string, unknown> | null;
  if (contentType.includes('application/json')) {
    body = await readJson(request);
  } else {
    const form = await request.formData().catch(() => null);
    body = form ? Object.fromEntries(form.entries()) : null;
  }
  if (!body) return badRequest('Invalid request body');

  // Honeypot: real visitors never see or fill the "website" field.
  if (clean(body.website)) return json({ success: true });

  let ip = 'unknown';
  try {
    ip = clientAddress || 'unknown';
  } catch {
    /* clientAddress unavailable in some runtimes */
  }
  if (rateLimited(`${type}:${ip}`)) {
    return json({ error: 'Too many submissions. Please try again in a few minutes.' }, 429);
  }

  const email = clean(body.email, 200);
  if (email && !isEmail(email)) return badRequest('Please enter a valid email address');

  if (type === 'package') {
    const fullName = clean(body.fullName, 120);
    const selectedPackage = clean(body.selectedPackage, 120);
    if (!fullName || !email || !selectedPackage) {
      return badRequest('Full name, email and selected package are required');
    }
    const lead = db.addLead({
      type: 'package_enquiry',
      fullName,
      email,
      companyName: clean(body.companyName, 160),
      phone: clean(body.phone, 40),
      selectedPackage,
      message: clean(body.message, 3000),
    });
    return json({ success: true, message: 'Package enquiry submitted successfully', leadId: lead.id });
  }

  if (type === 'demo') {
    const fullName = clean(body.fullName, 120);
    const companyName = clean(body.companyName, 160);
    if (!fullName || !email || !companyName) {
      return badRequest('Full name, company name and email are required');
    }
    const lead = db.addLead({
      type: 'demo_request',
      fullName,
      companyName,
      email,
      phone: clean(body.phone, 40),
      preferredDate: clean(body.preferredDate, 20),
      preferredTime: clean(body.preferredTime, 60),
      numberOfEmployees: clean(body.numberOfEmployees, 60),
      serviceRequired: clean(body.serviceRequired, 120),
      message: clean(body.message, 3000),
    });
    return json({ success: true, message: 'Consultation request received successfully', leadId: lead.id });
  }

  if (type === 'referral') {
    const name = clean(body.name, 120);
    const referredBusinessName = clean(body.referredBusinessName, 160);
    const referredBusinessEmail = clean(body.referredBusinessEmail, 200);
    if (!name || !email || !referredBusinessName) {
      return badRequest('Your name, email, and referred business name are required');
    }
    if (referredBusinessEmail && !isEmail(referredBusinessEmail)) {
      return badRequest('Please enter a valid email for the referred business');
    }
    const lead = db.addLead({
      type: 'referral',
      fullName: name,
      email,
      companyName: clean(body.companyName, 160),
      phone: clean(body.phone, 40),
      referredBusinessName,
      referredBusinessEmail,
      message: clean(body.message, 3000),
    });
    return json({ success: true, message: 'Referral submitted successfully', leadId: lead.id });
  }

  // contact
  const fullName = clean(body.fullName, 120);
  const message = clean(body.message, 5000);
  if (!fullName || !email || !message) {
    return badRequest('Full name, email, and message are required');
  }
  const lead = db.addLead({
    type: 'contact',
    fullName,
    email,
    companyName: clean(body.companyName, 160),
    phone: clean(body.phone, 40),
    serviceInterestedIn: clean(body.serviceInterestedIn, 120),
    message,
  });
  return json({ success: true, message: 'Message sent successfully', leadId: lead.id });
};

export const POST = tx(POST_handler);

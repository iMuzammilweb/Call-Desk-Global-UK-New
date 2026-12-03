import type { APIRoute } from 'astro';
import { db } from '../../../lib/db';
import { json, readJson, badRequest, clean, isEmail, rateLimited } from '../../../lib/http';
import { tx } from '../../../lib/tx';

const TYPES = ['Restaurant', 'Takeaway', 'Retail', 'Corporate', 'Clinic', 'Hospitality', 'Other'] as const;

/**
 * Public business sign-up. Creates the store (status "Onboarding") and its owner
 * login (status "Pending"). Nothing is visible or usable until an admin approves
 * the account in the portal dashboard.
 */
const POST_handler: APIRoute = async ({ request, clientAddress }) => {
  let ip = 'unknown';
  try {
    ip = clientAddress || 'unknown';
  } catch {
    /* ignore */
  }
  if (rateLimited(`signup:${ip}`, 5, 60 * 60 * 1000)) {
    return json({ error: 'Too many sign-ups from this connection. Please try again later.' }, 429);
  }

  const body = (await readJson(request)) || {};
  // Honeypot: real visitors never fill this hidden field.
  if (clean(body.website, 200)) return json({ success: true });

  const businessName = clean(body.businessName, 160);
  const ownerName = clean(body.ownerName, 120);
  const email = clean(body.email, 200).toLowerCase();
  const phone = clean(body.phone, 40);
  const address = clean(body.address, 300);
  const businessType = TYPES.includes(body.businessType) ? body.businessType : 'Restaurant';
  const password = typeof body.password === 'string' ? body.password : '';

  if (!businessName || !ownerName || !phone) return badRequest('Business name, your name and a phone number are required');
  if (!isEmail(email)) return badRequest('Please enter a valid email address');
  if (password.length < 8 || password.length > 200) return badRequest('Password must be at least 8 characters');
  if (db.getUserByEmail(email)) return json({ error: 'An account with this email already exists. Please sign in instead.' }, 409);

  const store = db.addStore({
    name: businessName,
    businessType,
    ownerName,
    email,
    phone,
    address,
    status: 'Onboarding',
  });
  db.addUser({
    email,
    passwordHash: password, // hashed by addUser
    name: ownerName,
    role: 'store',
    storeId: store.id,
    storeName: store.name,
    phone,
    status: 'Pending',
  });

  return json({ success: true, message: 'Thank you. Your account has been created and is waiting for approval.' });
};

export const POST = tx(POST_handler);

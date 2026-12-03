import type { APIRoute } from 'astro';
import { db, type LeadItem } from '../../../../../lib/db';

type LeadStatus = LeadItem['status'];
const ALLOWED: LeadStatus[] = ['New', 'Contacted', 'Confirmed', 'In Progress', 'Completed', 'Cancelled'];
import { json, readJson, requireAdmin, badRequest, clean } from '../../../../../lib/http';
import { tx } from '../../../../../lib/tx';

const PATCH_handler: APIRoute = async ({ request, params }) => {
  const auth = requireAdmin(request);
  if (auth instanceof Response) return auth;
  const body = await readJson(request);
  const status = clean(body?.status, 40);
  if (!ALLOWED.includes(status as LeadStatus)) return badRequest(`Status must be one of: ${ALLOWED.join(', ')}`);
  const updated = db.updateLeadStatus(String(params.id), status as LeadStatus);
  if (!updated) return json({ error: 'Lead not found' }, 404);
  return json({ success: true, lead: updated });
};

export const PATCH = tx(PATCH_handler);

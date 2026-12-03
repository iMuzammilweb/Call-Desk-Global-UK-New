import type { APIRoute } from 'astro';
import { json } from '../../lib/http';

export const GET: APIRoute = () => json({ status: 'ok', brand: 'Callingdesk Global', time: new Date().toISOString() });

import type { APIRoute } from 'astro';
import { json } from '../../lib/http';
import { tx } from '../../lib/tx';

const GET_handler: APIRoute = () => json({ status: 'ok', brand: 'Callingdesk Global', time: new Date().toISOString() });

export const GET = tx(GET_handler);

import type { IncomingMessage, ServerResponse } from 'http';
import { getSql, hasDatabaseUrl } from './_lib/neon';

type ApiReq = IncomingMessage & { body?: Record<string, unknown> };
type ApiRes = ServerResponse & {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

const VALID_ROLES = new Set(['Student', 'Employee', 'Partner']);

export default async function handler(req: ApiReq, res: ApiRes) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!hasDatabaseUrl()) {
    return res.status(503).json({
      error: 'DATABASE_URL is not configured yet. Connect Neon in Vercel Environment Variables.',
    });
  }

  const body = req.body || {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const requestedEntityId = typeof body.requestedEntityId === 'string' ? body.requestedEntityId.trim() : '';
  const requestedRole = typeof body.requestedRole === 'string' ? body.requestedRole : 'Student';
  const motivation = typeof body.motivation === 'string' ? body.motivation.trim() : '';

  if (!name || name.length > 120 || !email.includes('@') || email.length > 180 || !motivation || motivation.length > 1000) {
    return res.status(400).json({ error: 'Please provide valid name, email, and motivation fields.' });
  }

  if (!VALID_ROLES.has(requestedRole)) {
    return res.status(400).json({ error: 'Invalid requested role.' });
  }

  try {
    const sql = getSql();
    const rows = await sql`
      INSERT INTO pending_requests (name, email, requested_entity_id, requested_role, motivation)
      VALUES (${name}, ${email}, ${requestedEntityId}, ${requestedRole}, ${motivation})
      RETURNING id, name, email, requested_entity_id, requested_role, status, submitted_at
    `;
    return res.status(201).json({ request: rows[0] });
  } catch (err) {
    console.error('Failed to store pending request:', err);
    return res.status(500).json({ error: 'Unable to save request right now.' });
  }
}

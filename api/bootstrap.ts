import type { IncomingMessage, ServerResponse } from 'http';
import { getSql, hasDatabaseUrl } from './_lib/neon';

type ApiRes = ServerResponse & {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default async function handler(req: IncomingMessage, res: ApiRes) {
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!hasDatabaseUrl()) {
    return res.status(503).json({
      error: 'DATABASE_URL is not configured yet. Connect Neon in Vercel Environment Variables.',
    });
  }

  try {
    const sql = getSql();
    const [siteRows, entities, team, courses, lessons, publications, newsEvents] = await Promise.all([
      sql`SELECT * FROM site_content WHERE id = 1 LIMIT 1`,
      sql`SELECT * FROM entities WHERE visible_publicly = true ORDER BY established ASC`,
      sql`SELECT * FROM team_members WHERE visible_publicly = true ORDER BY sort_order ASC, name ASC`,
      sql`SELECT * FROM courses WHERE publicly_listed = true ORDER BY created_at DESC`,
      sql`SELECT * FROM course_lessons ORDER BY sort_order ASC`,
      sql`SELECT * FROM publications ORDER BY published_at DESC LIMIT 50`,
      sql`SELECT * FROM news_events WHERE published = true ORDER BY event_date ASC LIMIT 50`,
    ]);

    return res.status(200).json({
      siteContent: siteRows[0] || null,
      entities,
      team,
      courses,
      lessons,
      publications,
      newsEvents,
    });
  } catch (err) {
    console.error('Bootstrap query failed:', err);
    return res.status(500).json({ error: 'Failed to load ecosystem data from Neon.' });
  }
}

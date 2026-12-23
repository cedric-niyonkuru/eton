import type { IncomingMessage, ServerResponse } from 'http';
import { getSql, hasDatabaseUrl } from './_lib/neon';
import { hasR2Config } from './_lib/r2';

type ApiRes = ServerResponse & {
  status: (code: number) => ApiRes;
  json: (body: unknown) => void;
};

export default async function handler(_req: IncomingMessage, res: ApiRes) {
  const neonConfigured = hasDatabaseUrl();
  const r2Configured = hasR2Config();
  let neonReachable = false;

  if (neonConfigured) {
    try {
      const sql = getSql();
      await sql`SELECT 1 AS ok`;
      neonReachable = true;
    } catch {
      neonReachable = false;
    }
  }

  return res.status(200).json({
    ok: true,
    services: {
      neon: { configured: neonConfigured, reachable: neonReachable },
      r2: { configured: r2Configured },
    },
  });
}

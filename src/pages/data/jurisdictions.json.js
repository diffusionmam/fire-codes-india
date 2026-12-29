import { jurisdictions } from '../../lib/data.mjs';
import { site } from '../../site.config.mjs';

export function GET() {
  const rows = jurisdictions.map(({ tile, short, dutyKey, stdKey, verKey, againstKey, genKey, dutyLabel, ...r }) => r);
  return new Response(JSON.stringify({ name: site.name, audited: site.updated, count: rows.length, jurisdictions: rows }, null, 2), {
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

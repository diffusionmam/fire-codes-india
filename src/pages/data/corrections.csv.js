import { corrections } from '../../lib/data.mjs';
import { toCSV } from '../../lib/csv.mjs';

const columns = [['no', 'No.'], ['where', 'Place in the first reading'], ['said', 'First reading'], ['text', 'Statute or gazette text'], ['fix', 'Correction'], ['status', 'Status']];

export function GET() {
  return new Response(toCSV(corrections, columns), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}

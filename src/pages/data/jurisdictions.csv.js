import { jurisdictions } from '../../lib/data.mjs';
import { toCSV } from '../../lib/csv.mjs';

const columns = [
  ['name', 'Jurisdiction'], ['type', 'Type'], ['code', 'Code'], ['law', 'Fire law in force'], ['year', 'Year the law was made'],
  ['genLabel', 'Generation'], ['trigger', 'Certificate trigger'], ['heightM', 'Height trigger (m)'], ['heightBasis', 'Height trigger: basis'],
  ['validity', 'Certificate validity'], ['issuer', 'Issuing authority'], ['penalty', 'Maximum penalty'], ['maxFine', 'Highest fine (rupees)'],
  ['fineBasis', 'Highest fine: basis'], [(r) => (r.maxFine == null ? '' : r.fineVerified ? 'Yes' : 'No'), 'Highest fine verified against statute'],
  ['standard', 'Standard the law names'], ['standardClass', 'Standard class'], ['dutySits', 'Where the certificate duty sits'],
  ['verification', 'Verification'], ['againstBriefing', 'Result of the audit'], ['track', 'Adoption track'], ['notes', 'Not verified, and notes'],
  ['source', 'Source'], [(r) => r.extraSources.map((s) => `${s.label}: ${s.url}`).join(' | '), 'Further sources'],
];

export function GET() {
  return new Response(toCSV(jurisdictions, columns), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}

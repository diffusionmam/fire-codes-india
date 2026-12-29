import { jurisdictions, LABELS } from '../../lib/data.mjs';
import { toCSV } from '../../lib/csv.mjs';

const columns = [
  ['name', 'Jurisdiction'], ['type', 'Type'], ['code', 'Code'], ['law', LABELS.law], ['year', 'Year of the law'],
  ['genLabel', LABELS.generation], ['trigger', LABELS.trigger], ['heightM', 'Height threshold (m)'], ['heightBasis', 'Height threshold: basis'],
  ['validity', LABELS.validity], ['issuer', LABELS.issuer], ['penalty', LABELS.penalty], ['maxFine', 'Maximum fine (rupees)'],
  ['fineBasis', 'Maximum fine: basis'], [(r) => (r.maxFine == null ? '' : r.fineVerified ? 'Yes' : 'No'), 'Maximum fine verified against the statute'],
  ['standard', LABELS.standard], ['standardClass', LABELS.standardClass], ['dutySits', LABELS.dutySits],
  ['verification', LABELS.verification], ['againstBriefing', LABELS.againstBriefing], ['track', LABELS.track], ['notes', LABELS.notes],
  ['source', 'Source'], [(r) => r.extraSources.map((s) => `${s.label}: ${s.url}`).join(' | '), 'Further sources'],
];

export function GET() {
  return new Response(toCSV(jurisdictions, columns), { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}

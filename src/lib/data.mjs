import raw from '../data/jurisdictions.json';
import correctionsRaw from '../data/corrections.json';
import documents from '../data/documents.json';

export const GENERATIONS = {
  1: { key: '1', label: 'Fire-service Act', plural: 'Fire-service Acts', period: '1950–1999', track: 'C' },
  2: { key: '2', label: 'Fire-prevention Act', plural: 'Fire-prevention Acts', period: '2006–2018', track: 'B' },
  3: { key: '3', label: 'Fire and Emergency Services Act', plural: 'Fire and Emergency Services Acts', period: '2021–2026', track: 'A' },
  0: { key: '0', label: 'No fire Act', plural: 'No fire Act', period: '', track: 'C' },
};

export const TRACKS = {
  A: { name: 'Track A', who: 'Acts or Regulations made since 2021', route: 'Adopt the code through rules under the existing Act, and amend the definition that refers to the Building Code' },
  B: { name: 'Track B', who: 'Fire-prevention Acts of 2006 to 2018', route: 'Amend the Act to insert the adoption clause, and replace the rules' },
  C: { name: 'Track C', who: 'Fire-service Acts of 1950 to 1999, or no fire Act', route: 'Enact a new Act on the Model Bill of 2019, with the adoption clause' },
};

// The name of each field as the site prints it. The workbook's column names differ in places;
// the Definitions page records the difference.
export const LABELS = {
  law: 'Fire law in force',
  trigger: 'Application of the certificate requirement',
  validity: 'Period of validity',
  issuer: 'Issuing authority',
  penalty: 'Maximum penalty',
  standard: 'Standard referred to',
  dutySits: 'Source of the certificate requirement',
  standardClass: 'Class of standard',
  verification: 'Verification',
  againstBriefing: 'Result of the audit',
  notes: 'Matters not verified, and notes',
  generation: 'Generation of the law',
  height: 'Height threshold',
  fine: 'Maximum fine',
  track: 'Adoption track',
};

const DUTY_LABEL = { act: 'Act or Regulation', rules: 'Rules, bye-laws or an order', none: 'No building certificate in the law' };

const DUTY = { 'Act': 'act', 'Rules or orders': 'rules', 'No building certificate': 'none' };
const STD = { 'Building Code': 'code', 'State rules or bye-laws': 'state', '2026 Standards': 's2026', 'No standard': 'none', 'Other or not confirmed': 'other' };
const VER = { 'Statute read': 'read', 'Partly read': 'part', 'Secondary only': 'secondary' };
const AGAINST = { 'No change': 'same', 'Addition': 'addition', 'Correction': 'correction' };

const LAW_SHORT = {
  CH: 'Haryana Fire and Emergency Services Act, 2022, as extended to Chandigarh',
  LA: 'Jammu and Kashmir Fire Force Act, 1967, as applied',
  RJ: 'No fire Act; Rajasthan Municipalities Act, 2009 and orders',
  PY: 'No fire Act; Government Order of 10 September 2025',
};

export function formatINR(n) {
  if (n == null) return '';
  if (n >= 100000 && n % 100000 === 0) return `₹${n / 100000} lakh`;
  return '₹' + n.toLocaleString('en-IN');
}

function lawShort(r) {
  if (LAW_SHORT[r.code]) return LAW_SHORT[r.code];
  let s = r.law;
  const cut = [s.indexOf(' ('), s.indexOf(';')].filter((i) => i > 0);
  if (cut.length) s = s.slice(0, Math.min(...cut));
  return s.trim();
}

function firstClause(s) {
  const cut = [s.indexOf(';'), s.indexOf('. ')].filter((i) => i > 0);
  return (cut.length ? s.slice(0, Math.min(...cut)) : s).trim();
}

function validityShort(r) {
  const v = r.validityYears;
  if (!v) return firstClause(r.validity);
  if (v.noExpiry) return 'No expiry';
  if (v.max == null) return `${v.min} years or more`;
  if (v.min === v.max) return `${v.min} years`;
  return `${v.min} to ${v.max} years`;
}

function heightShort(r) {
  if (r.heightM != null) return `${r.heightM} m`;
  if (/^Not read/.test(r.trigger)) return 'Not read';
  return 'No single figure';
}

const slugOf = (r) => r.slug;

// Texts filed for the Union as a whole (src/data/documents.json, key "national").
export const nationalDocuments = documents.national ?? [];

export const jurisdictions = raw.map((r) => {
  const gen = GENERATIONS[r.generation];
  return {
    ...r,
    lawShort: lawShort(r),
    dutyKey: DUTY[r.dutySits],
    stdKey: STD[r.standardClass],
    verKey: VER[r.verification],
    againstKey: AGAINST[r.againstBriefing],
    genKey: String(r.generation),
    genLabel: gen.label,
    genPeriod: gen.period,
    track: gen.track,
    validityShort: validityShort(r),
    heightShort: heightShort(r),
    fineShort: r.maxFine != null ? formatINR(r.maxFine) : 'No fine prescribed',
    dutyLabel: DUTY_LABEL[DUTY[r.dutySits]],
    isUT: r.type !== 'State',
    documents: documents[slugOf(r)] ?? [],
  };
});

export const bySlug = Object.fromEntries(jurisdictions.map((r) => [r.slug, r]));

export const corrections = correctionsRaw;

export function count(key, value) {
  return jurisdictions.filter((r) => r[key] === value).length;
}

// Corrections that name a jurisdiction in the place, the old text or the statute text.
export function correctionsFor(r) {
  const names = [r.name];
  return corrections.filter((c) => names.some((n) => `${c.where} ${c.said} ${c.text}`.includes(n)));
}

// The four fixed ways to classify the tile map. `style` picks the fill class.
// The fifth, the height test, is worked out in the browser (see components/Explorer.astro).
export const LENSES = [
  {
    id: 'duty',
    label: 'Source of requirement',
    question: 'Which instrument imposes the requirement to hold a fire certificate?',
    field: 'dutyKey',
    title: (n, total) => `${n.act} of ${total} jurisdictions place the certificate requirement in the Act or Regulation`,
    cats: [
      { key: 'act', label: DUTY_LABEL.act, style: 'c1' },
      { key: 'rules', label: DUTY_LABEL.rules, style: 'c2' },
      { key: 'none', label: DUTY_LABEL.none, style: 'c3' },
    ],
  },
  {
    id: 'gen',
    label: 'Generation of law',
    question: 'In which period was the law made, and on which model?',
    field: 'genKey',
    title: (n) => `${n['3']} jurisdictions apply a law made in 2021 or later; ${n['1']} apply a fire-service Act made before 2000`,
    cats: [
      { key: '1', label: 'Fire-service Acts, 1950–1999', style: 's1' },
      { key: '2', label: 'Fire-prevention Acts, 2006–2018', style: 's2' },
      { key: '3', label: 'Fire and Emergency Services Acts, 2021–2026', style: 's3' },
      { key: '0', label: 'No fire Act', style: 'outline' },
    ],
  },
  {
    id: 'std',
    label: 'Standard referred to',
    question: 'To which technical standard does the law refer?',
    field: 'stdKey',
    title: (n) => `In ${n.code} jurisdictions the law refers to the Building Code withdrawn in April 2026; in ${n.none} it refers to no standard`,
    cats: [
      { key: 'code', label: 'National Building Code', style: 'c1' },
      { key: 'state', label: 'State rules or bye-laws', style: 'c2' },
      { key: 's2026', label: '2026 Standards', style: 'c3' },
      { key: 'none', label: 'No standard', style: 'outline' },
      { key: 'other', label: 'Other or not confirmed', style: 'hatch' },
    ],
  },
  {
    id: 'ver',
    label: 'Verification',
    question: 'How far did the audit verify the entry against statute or gazette text?',
    field: 'verKey',
    title: (n, total) => `The audit read ${n.read} of ${total} entries in full against statute text, and ${n.part} in part`,
    cats: [
      { key: 'read', label: 'Statute read', style: 'neutral' },
      { key: 'part', label: 'Partly read', style: 'hatch' },
    ],
  },
];

export function lensCounts(lens) {
  const n = {};
  for (const c of lens.cats) n[c.key] = 0;
  for (const r of jurisdictions) n[r[lens.field]] = (n[r[lens.field]] || 0) + 1;
  return n;
}

export function longDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return `${d} ${months[m - 1]} ${y}`;
}

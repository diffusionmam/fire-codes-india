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
  A: { name: 'Track A', who: 'Acts or Regulations made since 2021', route: 'Adopt through rules under the existing Act; amend the definition that points to the Building Code' },
  B: { name: 'Track B', who: 'Fire-prevention Acts of 2006 to 2018', route: 'Amend the Act to insert the adoption clause; replace the rules' },
  C: { name: 'Track C', who: 'Fire-service Acts of 1950 to 1999, or no fire Act', route: 'Enact a new Act on the 2019 Model Bill with the adoption clause' },
};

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
  return 'No single height';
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
    fineShort: r.maxFine != null ? formatINR(r.maxFine) : 'No fine',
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

// The four ways to colour the tile map. `style` picks the fill class.
export const LENSES = [
  {
    id: 'duty',
    label: 'Certificate duty',
    question: 'Where does the law put the duty to hold a fire certificate?',
    field: 'dutyKey',
    title: (n) => `${n.act} of 36 put the certificate duty in the Act or Regulation itself`,
    cats: [
      { key: 'act', label: 'In the Act or Regulation', style: 'c1' },
      { key: 'rules', label: 'In rules, bye-laws or an order', style: 'c2' },
      { key: 'none', label: 'No building certificate in the law', style: 'c3' },
    ],
  },
  {
    id: 'gen',
    label: 'Generation',
    question: 'When was the law made, and on which model?',
    field: 'genKey',
    title: (n) => `${n['3']} laws date from 2021 or later; ${n['1']} are fire-service Acts of the last century`,
    cats: [
      { key: '1', label: 'Fire-service Acts, 1950–1999', style: 's1' },
      { key: '2', label: 'Fire-prevention Acts, 2006–2018', style: 's2' },
      { key: '3', label: 'Fire and Emergency Services Acts, 2021–2026', style: 's3' },
      { key: '0', label: 'No fire Act', style: 'outline' },
    ],
  },
  {
    id: 'std',
    label: 'Standard named',
    question: 'Which technical standard does the law name?',
    field: 'stdKey',
    title: (n) => `${n.code} laws name the Building Code withdrawn in April 2026; ${n.none} name no standard`,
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
    question: 'How far has this row been read against statute or gazette text?',
    field: 'verKey',
    title: (n) => `${n.read} of 36 rows are read in full against statute text; ${n.part} in part`,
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

// Change these values to rebrand the site or point it at your own domain.
export const site = {
  name: 'Fire Codes of India',
  line: 'A register of the fire laws in force in 28 States and 8 Union Territories',
  description:
    'A register of the fire law in force in each of the 28 States and 8 Union Territories of India, verified against statute text, with the national instruments, the enforcement record, a proposed unified code and recommendations.',
  // The public address of the deployed site, with no slash at the end.
  // Used for canonical links, the sitemap and robots.txt. Set it before you deploy.
  url: 'https://fire-codes-india.example',
  // Date of the last statute audit, in ISO form.
  updated: '2026-12-29',
};

export const nav = [
  { href: '/register/', label: 'Register' },
  { href: '/national/', label: 'National law' },
  { href: '/compare/', label: 'Comparison' },
  { href: '/enforcement/', label: 'Enforcement' },
  { href: '/ontology/', label: 'Ontology' },
  { href: '/unified-code/', label: 'Unified code' },
  { href: '/recommendations/', label: 'Recommendations' },
  { href: '/audit/', label: 'Audit and data' },
  { href: '/definitions/', label: 'Definitions' },
];

export const routes = [
  { href: '/register/', label: 'Register of fire laws', text: 'The fire law in force in each of the 36 jurisdictions: the application of the certificate requirement, the period of validity, the issuing authority, the maximum penalty and the standard referred to.' },
  { href: '/national/', label: 'National law and standards', text: 'The instruments of the Union: a voluntary standard, a model Bill, sector laws and funds. None prescribes a binding fire rule for buildings.' },
  { href: '/compare/', label: 'Comparison of State laws', text: 'Up to three jurisdictions side by side, with the range of height thresholds, periods of validity and maximum fines.' },
  { href: '/enforcement/', label: 'Enforcement record', text: 'Certificate coverage as counted in audits, Assembly replies and court filings; the capacity of fire services; recorded deaths; action taken after major fires.' },
  { href: '/ontology/', label: 'Ontology of fire regulation', text: 'The classes and relations common to every State fire law, and the points at which the structure fails.' },
  { href: '/unified-code/', label: 'Proposed unified code', text: 'The International Fire Code 2021 set against the Indian instruments, and a proposed Unified Fire Code of India in seven Parts.' },
  { href: '/recommendations/', label: 'Recommendations', text: 'Five routes to a common code, ten recommendations in sequence, and the adoption track of each jurisdiction.' },
  { href: '/audit/', label: 'Audit, method and data', text: 'The method, the verification of each entry, the corrections made on reading the statutes, the limits of the evidence, and the data files.' },
  { href: '/definitions/', label: 'Definitions', text: 'The meaning of each term used in this register.' },
];

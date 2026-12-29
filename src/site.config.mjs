// Change these values to rebrand the site or point it at your own domain.
export const site = {
  name: 'Fire Codes of India',
  line: 'Fire law in 28 States and 8 Union Territories, read against statute text',
  description:
    'A register of fire law in India’s 28 States and 8 Union Territories, read against statute text, with the national layer, the enforcement record, a proposed unified code and recommendations.',
  // The public address of the deployed site, with no slash at the end.
  // Used for canonical links, the sitemap and robots.txt. Set it before you deploy.
  url: 'https://fire-codes-india.example',
  // Date of the last statute audit, in ISO form.
  updated: '2026-12-29',
};

export const nav = [
  { href: '/register/', label: 'Register' },
  { href: '/national/', label: 'National layer' },
  { href: '/compare/', label: 'Compare' },
  { href: '/enforcement/', label: 'Enforcement' },
  { href: '/ontology/', label: 'Ontology' },
  { href: '/unified-code/', label: 'Unified code' },
  { href: '/recommendations/', label: 'Recommendations' },
  { href: '/audit/', label: 'Audit and data' },
];

export const routes = [
  { href: '/register/', label: 'Register', text: 'All 36 jurisdictions: the law in force, the certificate trigger, validity, issuing authority, penalty and named standard. Search, filter and sort.' },
  { href: '/national/', label: 'National layer', text: 'What the Union supplies: a voluntary standard, a model Bill, sector laws and money. It sets no binding fire rule for buildings.' },
  { href: '/compare/', label: 'Compare', text: 'Up to three jurisdictions side by side, and the spread of height triggers, validity terms and fines across the country.' },
  { href: '/enforcement/', label: 'Enforcement', text: 'Certificate coverage where an audit, an Assembly reply or a court filing counted it; capacity; recorded deaths; sanctions after major fires.' },
  { href: '/ontology/', label: 'Ontology', text: 'The classes and relations that every State regime shares, and the points where the structure breaks.' },
  { href: '/unified-code/', label: 'Unified code', text: 'IFC 2021 set against the Indian instruments, and a proposed Unified Fire Code of India in seven Parts.' },
  { href: '/recommendations/', label: 'Recommendations', text: 'Five routes to a common code, ten steps in sequence, and the adoption track for each jurisdiction.' },
  { href: '/audit/', label: 'Audit and data', text: 'Method, verification status, the corrections made after reading the statutes, evidence limits and the data files.' },
];

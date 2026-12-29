"""Split the briefing into the site's content files.

Usage:  python3 tools/build_content.py source/briefing.md src/content src/data

Reads the Markdown export of the briefing and writes one .mdx file per page
into src/content, plus src/data/code-structure.json and src/data/findings.json. Each file carries only
the notes it cites. Running this overwrites hand edits made in src/content.
"""
import json, re, sys

src = open(sys.argv[1], encoding='utf-8').read()
out = sys.argv[2]
data_dir = sys.argv[3] if len(sys.argv) > 3 else out + '/../data'
lines = src.split('\n')
# footnote definitions
defs = {}
body_lines = []
for ln in lines:
    m = re.match(r'^\[\^(\d+)\]:\s*(.*)$', ln)
    if m: defs[m.group(1)] = m.group(2)
    else: body_lines.append(ln)
text = '\n'.join(body_lines)
# fixes that the site needs
# the content the site relies on must be present
for needle in ['One year to no expiry', 'Height of 9, 15, 21 or 24 m', 'Validity runs from one year to no expiry']:
    assert needle in text, needle
# split into level-2 sections
parts = re.split(r'\n(?=## )', text)
sec = {}
for p in parts:
    m = re.match(r'## (.+)\n', p)
    if m: sec[m.group(1).strip()] = p[m.end():].strip('\n')
def find(prefix):
    for k in sec:
        if k.startswith(prefix): return sec[k]
    raise KeyError(prefix)
def strip_num(s):
    return re.sub(r'^(#+ )\d+(\.\d+)?\.? ', r'\1', s, flags=re.M)
def promote(s):  # ### -> ##
    return re.sub(r'^### ', '## ', s, flags=re.M)
def with_notes(s):
    used = []
    for n in re.findall(r'\[\^(\d+)\]', s):
        if n not in used: used.append(n)
    tail = '\n\n'.join(f'[^{n}]: {defs[n]}' for n in used)
    return s.rstrip() + ('\n\n' + tail if tail else '') + '\n'
def write(name, s, imports=''):
    s = strip_num(s).replace('this briefing', 'this register')
    s = s.replace('\n\nClaude, an AI model made by Anthropic,', '\n\n## AI disclosure\n\nClaude, an AI model made by Anthropic,')
    open(f'{out}/{name}.mdx', 'w', encoding='utf-8').write((imports + '\n\n' if imports else '') + with_notes(s))
    print('wrote', f'{out}/{name}.mdx')

# findings (Executive Summary, B)
es = find('Executive Summary')
b = es.split('**B. Key findings**')[1].split('**C. Policy recommendations**')[0].strip()
d = es.split('**D. Conclusion**')[1].strip()
# Each finding carries a marginal note (a short heading in the margin, as in an Act)
# and a link to the page that holds its evidence.
FINDING_NOTES = {
    1: ('Separate fire laws', 'Register', '/register/'),
    2: ('Withdrawal of the Building Code', 'National law and standards', '/national/#the-building-standard'),
    3: ('Divergence between State laws', 'Comparison', '/compare/#divergence'),
    4: ('No published rate of enforcement', 'Enforcement record', '/enforcement/#certificate-coverage-where-counted'),
    5: ('Effect of court supervision', 'Enforcement record', '/enforcement/#certificate-coverage-where-counted'),
    6: ('Capacity of fire services', 'Enforcement record', '/enforcement/#capacity'),
    7: ('Enforcement after fatal fires', 'Enforcement record', '/enforcement/#enforcement-action-after-major-fires'),
    8: ('Recorded deaths', 'Enforcement record', '/enforcement/#recorded-deaths'),
    9: ('Model Bill and the Supreme Court', 'National law and standards', '/national/#the-model-bills'),
}
findings = []
for m in re.finditer(r'^(\d+)\. (.*)$', b, flags=re.M):
    n = int(m.group(1)); note, label, href = FINDING_NOTES[n]
    findings.append({'no': n, 'note': note, 'text': m.group(2).strip(), 'evidence': {'label': label, 'href': href}})
assert len(findings) == 9
json.dump(findings, open(data_dir + '/findings.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('wrote', data_dir + '/findings.json')

# ontology
o = find('2. Ontology')
intro, rest = o.split('*Diagram:', 1)
rest = rest.split('Dashed arrows: texts that bind only where a State adopts or names them. Solid arrows: binding links.', 1)[1].strip()
o2 = intro.strip() + '\n\n<OntologyDiagram />\n\n' + rest
write('ontology', promote(o2), "import OntologyDiagram from '../components/OntologyDiagram.astro';")

# national
write('national', promote(find('3. National law')).rstrip() + '\n\n## Timeline\n\n<Timeline />\n', "import Timeline from '../components/Timeline.astro';")

# enforcement
e = find('5. Enforcement record')
e = promote(e)
e = e.replace('## 5.1 Certificate coverage, where counted\n', '## Certificate coverage, where counted\n\n<CoverageChart />\n')
e = re.sub(r'\*Chart: Recorded fire deaths.*?\*\n\nDeaths in fire accidents, India, National Crime Records Bureau\n', '<DeathsChart />\n', e, flags=re.S)
assert '<DeathsChart />' in e and '<CoverageChart />' in e
write('enforcement', e, "import CoverageChart from '../components/CoverageChart.astro';\nimport DeathsChart from '../components/DeathsChart.astro';")

# divergence
write('divergence', promote(find('6. Divergence across States')))

# unified code = sections 7 and 8, keeping two levels
s8 = find('8. Proposed structure')
m8 = re.search(r'### Parts and chapters\n\n(\|.*?\n)\n', s8, flags=re.S)
rows = [ [c.strip() for c in r.strip().strip('|').split('|')] for r in m8.group(1).strip().split('\n')[2:] ]
parts = []
for part, ch, subj, basis in rows:
    if part: parts.append({'part': part, 'chapters': []})
    parts[-1]['chapters'].append({'chapter': ch, 'subject': subj, 'basis': basis})
json.dump(parts, open(data_dir + '/code-structure.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
s8 = s8.replace(m8.group(1), '<CodeStructure />\n')
u = '## IFC 2021 and the Indian instruments\n\n' + find('7. IFC 2021') + '\n\n## Proposed structure: Unified Fire Code of India\n\n' + s8
u = u.rstrip() + '\n\nThe [recommendations](/recommendations/) set out the legislative route and the sequence.\n'
write('unified-code', u, "import CodeStructure from '../components/CodeStructure.astro';")

# recommendations
r = promote(find('9. Recommendations'))
r = r.rstrip() + '\n\n## Three adoption tracks\n\n<AdoptionTracks />\n'
r += '''
## Adoption clause and State Schedule

The [State adoption template](/unified-code/#state-adoption-template) has seven elements: an adoption clause, a State Schedule, a national minimum that the Schedule cannot lower, three certificates in place of the single no-objection certificate, risk classes, a district register with quarterly reporting, and revision every three years.

## Conclusion

''' + d + '''

The evidence for these recommendations has limits. The [audit page](/audit/#evidence-limits) sets them out.
'''
write('recommendations', r, "import AdoptionTracks from '../components/AdoptionTracks.astro';")

# method and limits
m = find('1. Research question and method')
l = find('10. Evidence limits and AI disclosure')
mm = ('## Research question and method\n\n' + m + '\n\n## Evidence limits\n\n' + l)
k = 'records its last check against them in October 2026.[^1]'
assert k in mm
mm = mm.replace(k, 'records its last check against them in October 2026 ([Flamekite, *Fire safety norms in India*](https://flamekite.com/fire-safety-norms); [*Penalty for no fire NOC in India 2026*](https://flamekite.com/fire-noc/penalties)).')
assert '[^' not in mm
write('method', mm)

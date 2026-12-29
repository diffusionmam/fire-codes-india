"""Turn the statute audit workbook into the site's data files.

Usage:  python3 tools/build_data.py source/fire-law-statute-audit.xlsx src/data

Needs openpyxl (pip install openpyxl). Writes jurisdictions.json and
corrections.json. The workbook holds the text of each row. The values that
drive the map and the charts (map position, year, generation, height trigger,
validity term, highest fine) are not columns of the workbook: they sit in the
EXTRA table below. Change them there when a row changes.
Running this overwrites hand edits made in the two JSON files.
"""
import json, re, sys

import openpyxl

src = sys.argv[1]; out = sys.argv[2]
wb = openpyxl.load_workbook(src)
ws = wb['Statute audit']
rows = list(ws.iter_rows(values_only=True))
keys = ['name','law','trigger','validity','issuer','penalty','standard','dutySits','verification','againstBriefing','notes','source','type','standardClass']
EXTRA = {
 # code, tile(col,row), year, generation, heightM, heightBasis, validity(min,max,noExpiry,basis), maxFine, fineBasis, fineVerified
 'Andhra Pradesh': ('AP',(3,6),1999,1,18,'s.13(1), residential buildings',None,25000,'s.31',True),
 'Arunachal Pradesh': ('AR',(6,3),2026,3,None,None,None,10000,'s.50',True),
 'Assam': ('AS',(6,4),2025,3,None,None,(None,None,True,'s.23(1)'),500000,'s.26(4), high vulnerability',True),
 'Bihar': ('BR',(3,3),2014,2,15,'rule 15(a)',(2,5,False,'rule 15(j)'),50000,'s.37',True),
 'Chhattisgarh': ('CG',(2,4),2018,2,None,None,None,50000,'s.35',True),
 'Goa': ('GA',(1,6),1986,1,None,None,None,10000,'s.21',True),
 'Gujarat': ('GJ',(0,4),2013,2,None,None,None,100000,'s.39(1)',True),
 'Haryana': ('HR',(1,2),2022,3,16.5,'s.18(2), residential buildings',(3,5,False,'ss.19 and 20'),50000,'s.25',True),
 'Himachal Pradesh': ('HP',(3,1),1984,1,15,'s.15-A',None,None,'No penalty for a certificate breach',True),
 'Jharkhand': ('JH',(3,4),2024,3,None,None,None,50000,'s.37',True),
 'Karnataka': ('KA',(2,6),1964,1,21,'s.13(3)',None,500,'s.25',True),
 'Kerala': ('KL',(1,7),1962,1,None,None,None,500,'s.13 precautions',True),
 'Madhya Pradesh': ('MP',(1,4),2026,3,None,None,None,500000,'s.18(8)',True),
 'Maharashtra': ('MH',(1,5),2006,2,None,None,None,50000,'s.36(1)',True),
 'Manipur': ('MN',(7,5),2026,3,15,'s.24(3)',(3,5,False,'s.25(2)'),50000,'s.30',True),
 'Meghalaya': ('ML',(5,4),2012,2,None,None,None,100000,'s.20(1)',True),
 'Mizoram': ('MZ',(6,5),2013,2,None,None,None,5000,'s.22',True),
 'Nagaland': ('NL',(7,4),2021,3,15,'s.24(3)',(2,2,False,'s.25'),500000,'false certificate',True),
 'Odisha': ('OD',(3,5),1993,1,15,'rule 9(1)',None,300000,'s.17 as amended',True),
 'Punjab': ('PB',(1,1),2024,3,None,None,(3,None,False,'s.23(4), floor of three years'),50000,'breaking a seal',True),
 'Rajasthan': ('RJ',(1,3),None,0,None,None,None,5000,'municipal law, per a trade compilation',False),
 'Sikkim': ('SK',(4,3),2023,3,15,'s.24(3)',None,50000,'s.30',True),
 'Tamil Nadu': ('TN',(2,7),2025,3,None,None,(3,3,False,'s.28(4) of the 2025 Act, not yet notified'),500,'1985 Act, per a trade compilation',False),
 'Telangana': ('TS',(2,5),1999,1,18,'s.13(1), residential buildings',None,25000,'s.31',True),
 'Tripura': ('TR',(5,5),2022,3,None,None,None,500000,'false self-certificate, per a trade compilation',False),
 'Uttar Pradesh': ('UP',(2,3),2022,3,15,'s.26(3)',None,50000,'s.31',True),
 'Uttarakhand': ('UK',(3,2),2016,2,12,'s.15(4), residential buildings',None,100000,'s.21',True),
 'West Bengal': ('WB',(4,4),1950,1,14.5,'s.11C',None,500000,'s.11J',True),
 'Andaman and Nicobar Islands': ('AN',(7,7),2026,3,15,'s.26(2)',(5,5,False,'s.26(4)'),50000,'s.39',True),
 'Chandigarh': ('CH',(2,1),2026,3,16.5,'s.18 as extended',(5,5,False,'s.19 as extended'),200000,'s.25',True),
 'Dadra and Nagar Haveli and Daman and Diu': ('DD',(0,5),2026,3,15,'s.29',(5,5,False,'s.29(4)'),50000,'s.41',True),
 'Delhi': ('DL',(2,2),2007,2,15,'rule 27',(3,5,False,'rule 36'),50000,'s.37',True),
 'Jammu and Kashmir': ('JK',(2,0),1967,1,None,None,None,500,'s.22',True),
 'Ladakh': ('LA',(3,0),1967,1,None,None,None,500,'s.22',True),
 'Lakshadweep': ('LD',(0,7),2026,3,15,'s.29',(5,5,False,'s.29'),50000,'s.41',True),
 'Puducherry': ('PY',(3,7),None,0,17,'G.O. Ms. No. 61, Category A apartments',(1,3,False,'G.O. Ms. No. 61'),None,'The order sets no fine',True),
}
shortnames = {'Andaman and Nicobar Islands':'Andaman and Nicobar','Dadra and Nagar Haveli and Daman and Diu':'DNH and Daman and Diu'}
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
url_re = re.compile(r'https?://\S+')
data=[]
for r in rows[1:]:
    d = dict(zip(keys, r))
    if not d['name']: continue
    e = EXTRA[d['name']]
    d['slug']=slug(d['name']); d['code']=e[0]; d['tile']=list(e[1]); d['year']=e[2]; d['generation']=e[3]
    d['short']=shortnames.get(d['name'], d['name'])
    d['heightM']=e[4]; d['heightBasis']=e[5]
    v=e[6]
    d['validityYears']= None if v is None else {'min':v[0],'max':v[1],'noExpiry':v[2],'basis':v[3]}
    d['maxFine']=e[7]; d['fineBasis']=e[8]; d['fineVerified']=e[9]
    # split trailing "Label: URL" items out of notes into extraSources
    notes = d['notes'] or ''
    extras=[]
    for m in re.finditer(r'([A-Z][^.:]*?):\s*(https?://\S+?)(?=\.?\s|\.?$)', notes):
        extras.append({'label':m.group(1).strip(), 'url':m.group(2).rstrip('.')})
    notes = re.sub(r'\s*[A-Z][^.:]*?:\s*https?://\S+', '', notes).strip()
    d['notes']=notes; d['extraSources']=extras
    data.append(d)
assert len(data)==36, len(data)
json.dump(data, open(out+'/jurisdictions.json','w', encoding='utf-8'), ensure_ascii=False, indent=2)
# corrections
ws = wb['Corrections']
cr=[]
for r in list(ws.iter_rows(values_only=True))[1:]:
    if r[0] is None: continue
    cr.append({'no':int(r[0]),'where':r[1],'said':r[2],'text':r[3],'fix':r[4],'status':r[5]})
json.dump(cr, open(out+'/corrections.json','w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('wrote', len(data), 'jurisdictions and', len(cr), 'corrections to', out)

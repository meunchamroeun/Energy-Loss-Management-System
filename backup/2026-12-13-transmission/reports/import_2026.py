"""Rebuild the two static 2026 report datasets from the repo root using openpyxl and Node.
Reads the original workbooks without editing. Run only against the Jan–Oct 2026 layout.
Review sheet positions and totals before using a new revision of the spreadsheets.
"""
from openpyxl import load_workbook
from glob import glob
from pathlib import Path
import json, re, os, warnings,collections
warnings.simplefilter('ignore')
root=Path.cwd()
os.chdir(root/'Doc/Study Requirements/នាយកដ្ឋានបញ្ជូន/ELMSS/ELMSS')
def book(p,cache=True):return load_workbook(glob(p)[0],read_only=True,data_only=cache)
def rows(w,n=18):return list(w.iter_rows(max_col=n,values_only=True))
def num(x):
 if type(x) not in [int,float]:return None
 return round(x,6)
def label(x):return str(x or '').replace('\u200b','').strip()
D={}
b=book('2*/II*/I_*')
r=rows(b['I.Import Energy'])
D['sources']=[]
for i,a in enumerate(r[7:61],8):
 if not a[2]:continue
 g=next(j for j,stop in enumerate([10,20,25,33,35,61]) if i<=stop)
 if 53<=i<=58:g=6
 D['sources'].append([g,label(a[2]),*map(num,a[3:13])])
for k,name,start,end in [('hv','II.115-230kV.2026',6,99),('inc','II.Inc.22kV.2026',4,97),('out','III.22kV.Out.2026',4,98),('imp','III.22kV.-.import loss',4,16)]:
 r=rows(b[name])
 D[k]=[[label(x[1]),*map(num,x[2:12])]for x in r[start-1:end] if x[1]]
 D[k+'Total']=list(map(num,r[end][2:12]))
r=rows(book('2*/II*/VI. MD*').worksheets[0])
D['years']={str(y):[list(map(num,x[c:c+3])) for x in r[start-1:start-1+n]]for y,start,c,n in [(2024,27,6,12),(2025,27,13,12),(2026,46,13,10)]}
print('history',[(y,rows[0],rows[-1])for y,rows in D['years'].items()])
for i,(a,s,l) in enumerate(D['years']['2026']):
 assert abs(sum(r[i+2] or 0 for r in D['sources'] if r[0]!=6)-a)<0.01
 assert abs(s-D['outTotal'][i])<0.01 and abs(a-s-l)<0.01
D['border']=[[[num(r[j])for j in (1,2,5)]for r in rows(w)[7:17]]for w in book('2*/II*/X.*')]
p='2*/I.*/b,*'
a=rows(book(p)['Total Auxilary'],86)
af=rows(book(p,False)['Total Auxilary'],86)
D['aux']=[]
for c in range(1,85):
 f=next((str(row[c])for row in af[9:19] if row[c]),'')
 m=re.search(r'GS *(\d+)',f)
 D['aux'].append([int(m[1]) if m else (38 if label(a[7][c])=="GS_RMD" else None),label(a[7][c]),*[num(x[c])for x in a[9:19]]])
print('aux gaps',[(x[1],x[2])for x in D['aux'] if not x[0]])
D['auxTotal']=[num(r[85])for r in a[9:19]]
D['lines']=[];D['tr']=[]
l=book('2*/II*/III*');t=book('2*/II*/IV*')
for mo in ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct']:
 def tab(b):return next(w for w in b if w.title.lower().strip()==mo.lower())
 lr=rows(tab(l),8)
 D['lines'].append([[label(r[1]),label(r[2]),r[3],num(r[4]),num(r[5]),num(r[6])]for r in lr[6:]if r[3] in [115,230] and r[1]])
 D['tr'].append([[label(r[1]),label(r[2]),num(r[3]),num(r[4]),num(r[5])]for r in rows(tab(t),8)[6:]if r[1] and r[2] and isinstance(r[0],int)])
print('counts',list(map(len,D['lines'])),list(map(len,D['tr'])))
for i,ls in enumerate(D['lines']):
 print(i+1,sum(1 for r in ls if None in r[3:]),round(sum((r[3] or 0)-(r[4] or 0)-(r[5] or 0)for r in ls)),round(sum((r[5]or 0) for r in ls)))
def write():
 (root/'js/services/trn-report-data.js').write_text("'use strict';\n// Cached departmental report tables, 2024–2026. Null denotes unavailable data. See backup/2026-12-13-transmission/reports.\nconst TrnReportData = "+json.dumps(D,ensure_ascii=False,separators=(',',':'),allow_nan=False)+";\n")
assert len(D["lines"][9])==192 and len(D["tr"][9])==92
write()
import subprocess
master=json.loads(subprocess.check_output(['node','-e',"""eval(require('fs').readFileSync('js/services/data-trn-doc.js','utf8')+';console.log(JSON.stringify(TrnDoc.ROWS))')"""],cwd=root))
def serial(x):return ''.join(label(x).split()).lstrip('0')
D={};summary={}
for site in sorted(set(r[0] for r in master) | {'GS'+str(i) for i in range(1,96)}):
 keys=collections.Counter(serial(r[7]) for r in master if r[0]==site)
 paths=glob('1*/i. GS/'+site[2:]+'-*') if site.startswith('GS') else glob('1*/'+{'SNTD':'ii.*/*SNTD*','SNTS(PST)':'ii.*/*Pursat*','ENEG 100MW':'ii.*/*Enegeen*','SNTL 300MW':'iii.*/*300MW*'}[site])
 if len(paths)!=1:print(site,paths);continue
 formulas=load_workbook(paths[0],read_only=True,data_only=False)
 wb=load_workbook(paths[0],read_only=True,data_only=True)
 for i,mo in enumerate('Jan Feb Mar Apr May Jun Jul Aug Sep Oct'.split()):
  for w in wb:
   if w.title.lower().strip()!=mo.lower():continue
   key=None
   data=rows(w,21)
   raw=rows(formulas[w.title],21) if keys else []
   refs={}
   for n,r in enumerate(data if keys else [],1):
    j=next((j for j in range(7,14) if label(r[j]) in ['1.8.0','2.8.0','3.8.0','4.8.0']),None)
    if not j:continue
    reg=int(label(r[j])[0])-1
    matches=set(serial(x)for x in r[3:7] if serial(x) and keys[serial(x)]==1)
    if reg==0 or matches:key=next(iter(matches)) if len(matches)==1 else None
    if not key:continue
    mult,new,old=map(num,r[j+2:j+5])
    if None in (mult,new,old) or mult<=0 or new<old:continue
    refs[n]=[key,reg]
    a=D.setdefault(site+'|'+key,[[None]*4 for _ in range(10)])[i]
    v=[old,new,mult]
    a[reg]=v if a[reg] is None or a[reg]==v else False
   def terms(n,j):
    if not raw:return None
    from openpyxl.utils import get_column_letter
    col=get_column_letter(j+1)
    expr=str(raw[n][j]).replace('$','').replace(' ','').upper()
    if not re.fullmatch('=[+-]?'+col+r'\d+(?:[+-]'+col+r'\d+)*',expr):return None
    parts=[]
    for sign,k in re.findall('([+-]?)'+col+r'(\d+)',expr):
     if int(k) not in refs:return None
     parts.append([*refs[int(k)],-1 if sign=='-' else 1])
    return parts
   for n,r in enumerate(data[:-3]):
    title=' '.join(label(r[0]).split())
    if not re.search('bus *bar|out *going|transformer',title,re.I) or 'ចូល' not in str(r[1:6]):continue
    for j in range(12,19):
     a,b,l,c=[num(data[n+k][j]) for k in range(4)]
     if None in (a,b,l):continue
     aux=None
     if c!=None and abs(a-b-l-c)<0.01 and '22' in str(r[1:6]) and 'កំហាត' not in str(data[n+2][:6]) and re.search('out *going|22 *kv',title,re.I):aux,l=l,c
     if abs(a-b-(aux or 0)-l)>0.01:continue
     summary.setdefault(site,{}).setdefault(i,[]).append([title,a,b,aux,l,terms(n,j),terms(n+1,j),terms(n+2,j) if aux!=None else None])
     break
 wb.close();formulas.close()
 print(site,len(keys),sum(k.startswith(site+'|') for k in D))
(root/'js/services/trn-reading-data.js').write_text("'use strict';\n// Site and serial -> month -> OBIS register -> previous, current, multiplier\nconst TrnReadingData = "+json.dumps(D,separators=(',',':'))+";\n")
with (root/'js/services/trn-reading-data.js').open('a') as f:f.write("const TrnReadingTotals = "+json.dumps(summary,ensure_ascii=False,separators=(',',':'))+";\n")
print(len(summary),[x[:5] for x in summary['GS4'][9]])

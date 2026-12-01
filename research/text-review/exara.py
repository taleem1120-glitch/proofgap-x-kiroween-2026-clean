"""ExAra external document-pair diagnostic; raw corpus never committed.
Archive is checksum verified before extraction by CI. Only annotated links
are positives; cross-pair negatives are provisional, not certified unrelated.
"""
import sys, pathlib, hashlib, json, random, re
from xml.etree import ElementTree as ET
root=pathlib.Path(sys.argv[1]); files=[p for p in root.rglob('*') if p.is_file() and not p.is_symlink()]
lookup={}
for p in files:
 if p.suffix.lower()=='.txt':lookup.setdefault(p.name,[]).append(p)
def resolve(name):
 candidates=lookup.get(pathlib.PurePosixPath(name.replace('\\','/')).name,[])
 return candidates[0] if len(candidates)==1 else None
def read(p):
 if p.stat().st_size>1000000:raise ValueError('text exceeds limit')
 data=p.read_bytes()
 for encoding in ('utf-8-sig','utf-16') if data.startswith((b'\xff\xfe',b'\xfe\xff')) else ('utf-8-sig',):
  try:return data.decode(encoding)
  except UnicodeError:pass
 raise ValueError('unknown encoding')
pairs=set()
for p in files:
 if p.suffix.lower()!='.xml' or p.stat().st_size>2000000:continue
 raw=p.read_bytes()
 if b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper():continue
 try:tree=ET.fromstring(raw)
 except ET.ParseError:continue
 a=resolve(tree.get('reference',p.with_suffix('.txt').name))
 if not a:continue
 for f in tree.iter():
  source=f.get('source_reference') or f.get('source-reference')
  if source:
   b=resolve(source)
   if b and a!=b:pairs.add((a,b))
if not pairs:raise RuntimeError('No unambiguous annotated links; archive suffixes '+str(sorted({p.suffix for p in files})))
pool=[]
for a,b in sorted(pairs):
 try:x,y=read(a),read(b)
 except ValueError:continue
 if not all(re.search('[\u0600-\u06ff]',s) for s in (x,y)):continue
 pool.append((a,b,x,y))
rng=random.Random(20261202);rng.shuffle(pool)
chosen=[];used=set()
for a,b,x,y in pool:
 h={hashlib.sha256(s.encode()).hexdigest() for s in (x,y)}
 if used & h:continue
 used.update(h);chosen.append((a,b,x,y))
 if len(chosen)==100:break
rows=[]
for a,b,x,y in chosen:
 other=next((v for c,d,u,v in chosen if d!=b and (a,d) not in pairs and v!=y),None)
 if other is not None:rows.extend([dict(a=x,b=y,label=True),dict(a=x,b=other,label=False)])
if len(rows)<20:raise RuntimeError('Insufficient unambiguous Arabic pairs')
with open(sys.argv[2],'w',encoding='utf8') as out:
 for row in rows:out.write(json.dumps(row,ensure_ascii=False)+'\n')
print('ExAra pairs',len(rows),'annotated positives and provisional cross-pair negatives; corpus split not asserted')

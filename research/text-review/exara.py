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
def resolve(name,context):
 key=pathlib.PurePosixPath(name.replace('\\','/')).name
 candidates=lookup.get(key,[])
 if not candidates:return None
 if len(candidates)==1:return candidates[0]
 # Resolve duplicate basenames only when directory proximity uniquely identifies a candidate.
 def score(p):
  return len(pathlib.Path(__import__('os').path.commonpath([p.parent,context.parent])).parts)
 ranked=sorted(((score(p),p) for p in candidates),reverse=True)
 return ranked[0][1] if ranked[0][0]>ranked[1][0] else None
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
 a=resolve(tree.get('reference',p.with_suffix('.txt').name),p)
 if not a:continue
 for f in tree.iter():
  source=f.get('source_reference') or f.get('source-reference')
  if source:
   b=resolve(source,p)
   if b and a!=b:pairs.add((a,b))
if not pairs:
 from collections import Counter
 tags=Counter(); attributes=Counter(); sample=[]
 for p in sorted(files):
  if p.suffix.lower()!='.xml' or p.stat().st_size>2000000:continue
  raw=p.read_bytes()
  if b'<!DOCTYPE' in raw.upper() or b'<!ENTITY' in raw.upper():continue
  try:t=ET.fromstring(raw)
  except ET.ParseError:continue
  for elem in t.iter():
   tags[elem.tag]+=1;attributes.update(elem.attrib.keys())
  if len(sample)<5:sample.append({'path':str(p.relative_to(root)),'root':t.tag,'root_keys':sorted(t.attrib.keys())})
 print('Corpus layout diagnostics:',json.dumps({'text_files':sum(len(v) for v in lookup.values()),'duplicate_basenames':sum(len(v)>1 for v in lookup.values()),'tags':tags.most_common(20),'attribute_names':attributes.most_common(20),'xml_samples':sample},ensure_ascii=True))
 raise RuntimeError('No unambiguous annotated links; inspect schema diagnostics')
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

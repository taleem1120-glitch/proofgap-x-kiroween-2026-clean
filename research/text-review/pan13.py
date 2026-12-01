"""PAN13 test-only document-pair diagnostic. No raw text is published."""
import sys,zipfile,hashlib,json,random,posixpath
from xml.etree import ElementTree as ET
from pathlib import Path
p=Path(sys.argv[1]); assert hashlib.md5(p.read_bytes()).hexdigest()=='fec7fca7a82193a97fbb97cde7781b63'
with zipfile.ZipFile(p) as z:
 names=z.namelist()
 # Support nested corpus ZIPs without extracting paths to disk.
 import io
 archives=[(z,'')]
 for n in names:
  if n.lower().endswith('.zip') and 'test' in n.lower() and z.getinfo(n).file_size<80_000_000:
   archives.append((zipfile.ZipFile(io.BytesIO(z.read(n))),n))
 rows=[];seen=set()
 for arc,prefix in archives:
  ns=arc.namelist(); lookup={}
  for n in ns:
   if n.endswith('.txt'):lookup.setdefault(posixpath.basename(n),[]).append(n)
  for n in sorted(ns):
   if not n.endswith('.xml') or 'test' not in (prefix+'/'+n).lower() or 'train' in (prefix+'/'+n).lower():continue
   root=ET.fromstring(arc.read(n))
   a=root.get('reference')
   if not a:continue
   for f in root.iter('feature'):
    b=f.get('source_reference')
    if not b:continue
    if len(lookup.get(a,[]))!=1 or len(lookup.get(b,[]))!=1:continue
    key=(a,b)
    if key in seen:continue
    seen.add(key)
    aa=arc.read(lookup[a][0]).decode('utf-8-sig');bb=arc.read(lookup[b][0]).decode('utf-8-sig')
    rows.append((key,aa,bb,True))
 if not rows:raise RuntimeError('No unambiguous test annotations; archive layout: '+str(names[:20]))
 # Negatives are unannotated cross-pairs, not proven unrelated. Exclude every known annotated pair.
 rng=random.Random(20261201);rng.shuffle(rows)
 positive=rows[:100]; negatives=[]
 for key,a,b,_ in positive:
  for other,_,candidate,_ in rows:
   if other[1]!=key[1] and (key[0],other[1]) not in seen and key[0]!=other[0]:
    negatives.append((key,a,candidate,False));break
 if len(positive)<10 or len(negative:=negatives)!=len(positive):raise RuntimeError('Insufficient balanced pairs')
 with open(sys.argv[2],'w',encoding='utf8') as out:
  for _,a,b,label in positive+negative:out.write(json.dumps(dict(a=a,b=b,label=label),ensure_ascii=False)+'\n')
 print('PAN13 test pairs:',len(positive),len(negative),'negative labels are unannotated cross-pairs')
 # Reserve a genuinely document-disjoint diagnostic from the remaining corpus.
 # Exclude filenames and exact content hashes seen in ALL exploratory pairs.
 def digest(s):return hashlib.sha256(s.encode('utf8')).hexdigest()
 used_names={k[0] for k,_,_,_ in positive+negative}|{k[1] for k,_,_,_ in positive}
 used_hashes={digest(s) for _,a,b,_ in positive+negative for s in (a,b)}
 pool=[(k,a,b,l) for k,a,b,l in rows[100:] if not (set(k)&used_names) and not ({digest(a),digest(b)}&used_hashes)]
 chosen=[];occupied=set()
 for k,a,b,l in pool:
  if set(k)&occupied:continue
  chosen.append((k,a,b,l));occupied.update(k)
  if len(chosen)>=100:break
 # Negative pairing is deterministic, without reusing sources from exploration.
 fresh=[]
 for k,a,b,l in chosen:
  candidates=[(other,bb) for other,_,bb,_ in chosen if other[1]!=k[1] and (k[0],other[1]) not in seen and digest(bb)!=digest(b)]
  if not candidates:continue
  other,bb=candidates[0];fresh.extend([dict(a=a,b=b,label=True),dict(a=a,b=bb,label=False)])
 if len(fresh)<20:raise RuntimeError('Insufficient document-disjoint pairs')
 with open(sys.argv[2]+'.fresh','w',encoding='utf8') as out:
  for row in fresh:out.write(json.dumps(row,ensure_ascii=False)+'\n')
 print('Document-disjoint diagnostic pairs:',len(fresh))

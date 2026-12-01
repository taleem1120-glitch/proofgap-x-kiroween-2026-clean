"""Experimental local-only extraction; use a sandbox without network for untrusted files."""
import argparse, io, json, os, stat, subprocess, tempfile, zipfile
from pathlib import Path
from xml.etree import ElementTree
MAX_INPUT=4*1024*1024
MAX_XML=2*1024*1024
MAX_OUTPUT=200000
def extract(path):
    fd=os.open(path,os.O_RDONLY|os.O_NOFOLLOW|os.O_NONBLOCK)
    with os.fdopen(fd,'rb') as f:
        s=os.fstat(f.fileno())
        if not stat.S_ISREG(s.st_mode) or s.st_nlink!=1 or s.st_size>MAX_INPUT: raise ValueError('unsafe input')
        data=f.read(MAX_INPUT+1)
    if len(data)>MAX_INPUT: raise ValueError('input limit')
    ext=Path(path).suffix.lower()
    if ext=='.docx':
        with zipfile.ZipFile(io.BytesIO(data)) as z:
            infos=z.infolist()
            if len(infos)>256 or sum(i.file_size for i in infos)>16*1024*1024: raise ValueError('archive limits')
            if len({i.filename for i in infos})!=len(infos): raise ValueError('duplicate archive members')
            info=z.getinfo('word/document.xml')
            if info.file_size>MAX_XML or info.flag_bits&1: raise ValueError('XML limits')
            xml=z.read(info).decode('utf-8','strict')
            if '<!DOCTYPE' in xml.upper() or '<!ENTITY' in xml.upper(): raise ValueError('DTD prohibited')
            root=ElementTree.fromstring(xml)
            ns='{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
            text='\n'.join(''.join(t.text or '' for t in p.iter(ns+'t')) for p in root.iter(ns+'p'))
    elif ext=='.pdf':
        if not data.startswith(b'%PDF-'): raise ValueError('invalid PDF')
        import resource
        def limits():
            resource.setrlimit(resource.RLIMIT_CPU,(5,5))
            resource.setrlimit(resource.RLIMIT_AS,(512*1024*1024,512*1024*1024))
            resource.setrlimit(resource.RLIMIT_FSIZE,(1024*1024,1024*1024))
        with tempfile.TemporaryDirectory() as d:
            inp=Path(d)/'input.pdf'; out=Path(d)/'output.txt'; inp.write_bytes(data)
            subprocess.run(['pdftotext','-f','1','-l','20','-enc','UTF-8',str(inp),str(out)],check=True,timeout=8,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL,preexec_fn=limits,env={'PATH':'/usr/bin:/bin','LANG':'C.UTF-8'})
            text=out.read_text(encoding='utf-8')
        # First 20 pages only: never claim complete extraction.
    else: raise ValueError('unsupported extension')
    return {'text':text[:MAX_OUTPUT],'incomplete':ext=='.pdf' or len(text)>MAX_OUTPUT or not text.strip(),'basis':'experimental_extraction_not_authentication'}
if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('file');a=p.parse_args()
    try: print(json.dumps(extract(a.file),ensure_ascii=False))
    except Exception as e: p.exit(1,'Extraction rejected or failed: '+type(e).__name__+'\n')

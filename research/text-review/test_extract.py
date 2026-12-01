import unittest,tempfile,zipfile,os
from pathlib import Path
from importlib.machinery import SourceFileLoader
extract=SourceFileLoader('extract_office',str(Path(__file__).with_name('extract-office.py'))).load_module().extract
class Tests(unittest.TestCase):
 def test_docx(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'a.docx'
   with zipfile.ZipFile(p,'w') as z:z.writestr('word/document.xml','<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:p><w:r><w:t>Evidence</w:t></w:r></w:p></w:document>')
   self.assertEqual(extract(p)['text'],'Evidence')
   self.assertTrue(extract(p)['incomplete'])
 def test_dtd(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'a.docx'
   with zipfile.ZipFile(p,'w') as z:z.writestr('word/document.xml','<!DOCTYPE x [<!ENTITY y "bad">]><x>&y;</x>')
   with self.assertRaises(ValueError):extract(p)
 def test_symlink(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'a.docx';p.write_bytes(b'x');q=Path(d)/'b.docx';q.symlink_to(p)
   with self.assertRaises(OSError):extract(q)
 def test_bad_pdf(self):
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'a.pdf';p.write_bytes(b'bad')
   with self.assertRaises(ValueError):extract(p)
 def test_valid_pdf(self):
  # Minimal real PDF with correct byte offsets, not a mocked converter.
  import shutil
  self.assertIsNotNone(shutil.which('pdftotext'))
  stream=b'BT /F1 12 Tf 50 700 Td (Evidence verification) Tj ET'
  objects=[b'<< /Type /Catalog /Pages 2 0 R >>',b'<< /Type /Pages /Kids [3 0 R] /Count 1 >>',b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>',b'<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',b'<< /Length '+str(len(stream)).encode()+b' >>\nstream\n'+stream+b'\nendstream']
  data=b'%PDF-1.4\n';offsets=[]
  for i,obj in enumerate(objects,1):
   offsets.append(len(data));data+=str(i).encode()+b' 0 obj\n'+obj+b'\nendobj\n'
  xref=len(data);data+=b'xref\n0 6\n0000000000 65535 f \n'
  for offset in offsets:data+=f'{offset:010d} 00000 n \n'.encode()
  data+=f'trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n{xref}\n%%EOF\n'.encode()
  with tempfile.TemporaryDirectory() as d:
   p=Path(d)/'valid.pdf';p.write_bytes(data);result=extract(p)
   self.assertIn('Evidence verification',result['text'])
   self.assertTrue(result['incomplete'])
if __name__=='__main__':unittest.main()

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
if __name__=='__main__':unittest.main()

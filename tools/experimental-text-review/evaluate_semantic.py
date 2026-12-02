"""Small synthetic diagnostic; not independent or representative validation."""
import json, os, re
from sentence_transformers import SentenceTransformer
from huggingface_hub import snapshot_download
MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"
revision = os.environ["MODEL_REVISION"]
if not re.fullmatch(r"[a-f0-9]{40}", revision):
    raise ValueError("Pin an immutable model revision")
path = snapshot_download(MODEL, revision=revision, allow_patterns=["*.json","*.safetensors","*.model","*.txt"])
model = SentenceTransformer(path, device="cpu", local_files_only=True, trust_remote_code=False)
rows = [
("ar",1,"أغلق البنك حساب العميل بسبب الاشتباه بالاحتيال","جمّد المصرف حساب الزبون للاشتباه في عملية احتيالية"),
("ar",1,"حفظ المحقق نسخة من الدليل الرقمي قبل تحليله","أنشأ الفاحص نسخة احتياطية من الأدلة الإلكترونية قبل الفحص"),
("ar",0,"أغلق البنك حساب العميل بسبب الاشتباه بالاحتيال","افتتح المتحف معرضا للفن الحديث"),
("ar",0,"أثبت التقرير أن الوثيقة أصلية","لم يثبت التقرير أن الوثيقة أصلية"),
("en",1,"The investigator preserved a copy before examining the evidence.","A duplicate was retained before the forensic examination."),
("en",1,"The bank froze the account after detecting suspicious payments.","Suspicious transactions prompted the financial institution to restrict the account."),
("en",0,"The bank froze the account after detecting suspicious payments.","The museum opened a new exhibition."),
("en",0,"The report confirmed the document was authentic.","The report did not confirm the document was authentic."),
("cross",1,"The bank froze the account after suspicious transfers.","جمّد المصرف الحساب بعد حوالات مشبوهة"),
("cross",0,"The bank froze the account after suspicious transfers.","افتتح المتحف معرضا جديدا"),
]
threshold = 0.8
results = []
for lang,label,a,b in rows:
    vectors = model.encode([a,b],normalize_embeddings=True,show_progress_bar=False)
    score = float(vectors[0] @ vectors[1])
    results.append({"language":lang,"label":label,"similarity":score,"cue":score>=threshold})
metrics={}
for lang in ["ar","en","cross","all"]:
    subset=[r for r in results if lang=="all" or r["language"]==lang]
    tp=sum(r["cue"] and r["label"]==1 for r in subset)
    fp=sum(r["cue"] and r["label"]==0 for r in subset)
    p=sum(r["label"]==1 for r in subset)
    n=len(subset)-p
    metrics[lang]={"n":len(subset),"tp":tp,"fp":fp,"recall":tp/p,"fpr":fp/n}
print(json.dumps({"model":MODEL,"revision":revision,"threshold":threshold,"scope":"synthetic diagnostic only; no provenance inference","metrics":metrics,"rows":results},indent=2))

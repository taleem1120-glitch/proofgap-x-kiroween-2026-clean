# External text-review research — December 1, 2026
This is additional research evidence, NOT functionality in the competition application. Frozen research revision [1e34a01](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/commit/1e34a01bb2b71695d0643b246be1a055ae60f4c1).
 
| PAN13 diagnostic | TP | FP | TN | FN | Coverage |
|---|---:|---:|---:|---:|---:|
| Expanded hybrid, exploratory | 66 | 0 | 100 | 34 | 100% |
| Expanded hybrid, fresh document-disjoint sample | 69 | 0 | 100 | 31 | 100% |
 
Fresh sample: recall 69%, precision 100% observed, F1 81.66%. Zero observed false positives in 100 provisional negatives does not establish zero population FPR (one-sided 95% binomial upper bound about 2.95%, assuming independent trials; repeated negative sources may violate this assumption).
 
[Exploratory run](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46720927038) · [Fresh diagnostic run](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46721386005).
 
PAN13 data: https://zenodo.org/records/3715980. Negative pairs are unannotated cross-pairs, not certified unrelated. Exact file/name overlap with exploratory data excluded; underlying works may overlap. This is text retrieval, not provenance verification. No independent human validation, Arabic external results, semantic translation detection, or production approval. PDF/DOCX extraction prototypes passed research tests but are not integrated into the application. PDF limited to first 20 pages and marked incomplete. Do not use them on hostile documents outside an isolated sandbox.
 
Competition application revision [dd11ac1](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/commit/dd11ac151968ee877e66ddcb2c56869e5c1114ab) passed [CI](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000124), [published byte verification](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000090), [multilingual browser smoke](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000224) and [security/browser audit](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000255). Research is intentionally isolated. For commercial pilot requirements see FINAL_RELEASE_GATE_AND_OPERATOR_RUNBOOK.md; no gate is waived.

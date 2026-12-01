# External text-review research — December 1, 2026
This is additional research evidence, NOT functionality in the competition application. Frozen research revision [1e34a01](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/commit/1e34a01bb2b71695d0643b246be1a055ae60f4c1).
 
| PAN13 diagnostic | TP | FP | TN | FN | Coverage |
|---|---:|---:|---:|---:|---:|
| Expanded hybrid, exploratory | 66 | 0 | 100 | 34 | 100% |
| Expanded hybrid, fresh document-disjoint sample | 69 | 0 | 100 | 31 | 100% |
 
Fresh sample: recall 69%, precision 100% observed, F1 81.66%. Zero observed false positives in 100 provisional negatives does not establish zero population FPR (one-sided 95% binomial upper bound about 2.95%, assuming independent trials; repeated negative sources may violate this assumption).
 
[Exploratory run](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46720927038) · [Fresh diagnostic run](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46721386005).
 
PAN13 data: https://zenodo.org/records/3715980. Negative pairs are unannotated cross-pairs, not certified unrelated. Exact file/name overlap with exploratory data excluded; underlying works may overlap. This is text retrieval, not provenance verification. No independent human validation, semantic translation detection, or production approval. PDF/DOCX extraction prototypes passed research tests but are not integrated into the application. PDF limited to first 20 pages and marked incomplete. Do not use them on hostile documents outside an isolated sandbox.
 
Competition application revision [dd11ac1](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/commit/dd11ac151968ee877e66ddcb2c56869e5c1114ab) passed [CI](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000124), [published byte verification](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000090), [multilingual browser smoke](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000224) and [security/browser audit](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46663000255). Research is intentionally isolated. For commercial pilot requirements see FINAL_RELEASE_GATE_AND_OPERATOR_RUNBOOK.md; no gate is waived.

## Arabic external diagnostic (ExAra)
[Research revision 47419f7](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/commit/47419f7babf86c6d4b45863b45f040f52e81b8c9) · [Successful run 46723783212](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46723783212).

| Corpus | TP | FP | TN | FN | Recall | F1 | Coverage |
|---|---:|---:|---:|---:|---:|---:|---:|
| PAN13 fresh diagnostic | 69 | 0 | 100 | 31 | 69% | 81.66% | 100% |
| ExAra | 89 | 0 | 100 | 11 | 89% | 94.18% | 100% |
| Pooled descriptive counts | 158 | 0 | 200 | 42 | 79% | 88.27% | 100% |

ExAra source: https://zenodo.org/records/6607799. Generated pair-file SHA-256: 027d24971f07a679940198f8bb98a4ac5e1a07c22ba4392d3d247c7c2ea3efba. Archive checksum verified during CI. Duplicate filenames resolved using unique directory proximity; this is a heuristic requiring manual annotation validation, not a proof of correct pairing. Corpus split is not asserted. Negatives are unannotated cross-pairs and sources may repeat. Arabic folding did not increase recall in this sample. Pooled numbers are descriptive, not population estimates or cross-language translation accuracy. All observed false positives are zero, not guaranteed zero risk. The frozen research detector is not deployed. 42 annotated positive pairs were missed; do not represent absence of a cue as independence.

## Latest exploratory candidate — frozen 58af8f8
[Exact research revision](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/commit/58af8f8ae96dede64d4c8011c8f0169a1e85567e) · [Successful bilingual run](https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/46725919033).

| Previously inspected corpus | TP | FP | TN | FN | Recall | Coverage |
|---|---:|---:|---:|---:|---:|---:|
| PAN13 second sample | 74 | 0 | 100 | 26 | 74% | 100% |
| ExAra | 91 | 0 | 100 | 9 | 91% | 100% |
| Pooled descriptive counts | 165 | 0 | 200 | 35 | 82.5% | 100% |

Observed precision 100%; pooled F1 90.41%. These are reused diagnostics, not fresh holdout estimates. Freeze the research candidate rather than continue tuning on these samples. No semantic equivalence or translation detection has been established. No automatic source merging or production deployment is authorized. The competition release remains the stable application; the experimental branch can be reproduced separately. Next research gate: independently adjudicated hard negatives and previously unseen corpora, with source/work-level disjointness. Next commercial gate: independent security, privacy, accessibility and representative-user reviews under the operator runbook. No gate waived.

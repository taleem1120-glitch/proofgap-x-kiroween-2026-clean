# Optional experimental local text review
This candidate packages the frozen lexical research engine as a separate command; it does not change ProofGap X or Cite provenance scores, browser demos or existing CLI behavior. Research source 2bce5020bf59db89768aa2572d3a37976523b463, successful run 46730292768. Linux Node 20/22 target; other platforms not validated.

Run npm run review:experimental -- first.txt second.txt. For extracted or incomplete text use --partial before paths. Output is deterministic JSON with hashes of supplied UTF-8 bytes, not original document hashes; no raw text or filenames. REVIEW_CUE requires human review; INCOMPLETE means coverage is limited; NO_CUE_NOT_INDEPENDENCE never establishes independence. No signed evidence, authentication, OCR, semantic equivalence or translation detection. Use authorized copies in a trusted directory; final-component symlinks/hardlinks rejected, parent-directory races not fully mitigated. Maximum 1 MB per input. No network calls. PDF/DOCX converters deliberately excluded pending sandbox and independent review.

82.5% pooled recall (165/200 annotated positives, 0/200 provisional negatives flagged) on previously inspected research data is not independent validation of this integration. Production deployment remains blocked by the documented independent security, privacy, human accessibility and representative pilot gates. No paid services required.

The optional command resides under tools/experimental-text-review, outside the two-application boundary. Existing application separation checks remain unchanged.

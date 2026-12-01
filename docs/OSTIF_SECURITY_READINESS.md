# Security readiness — OSTIF / Least Authority guidance
Status: maintainer preparation, not an independent audit or OSTIF endorsement. OSTIF declined direct assistance at present. Reference: https://github.com/ostif-org/best-practices-guide (chapters 01–07); audit process: https://ostif.org/get-an-audit/.

| Guidance | Evidence / action | Status |
|---|---|---|
| Private reporting | SECURITY.md; owner is designated intake role; actual private reporting setting must be verified | Partial |
| Internal response | Incident procedure below | Documented, not exercised |
| Development/build | CI Node 20/22, fuzz, security, reproducible showcase, pinned actions, read-only permissions | Automated evidence on 8ce3d63, runs 46727275167 and 46727275703 |
| Security updates | Dependabot GitHub Actions/npm weekly proposals; human approval and exact-SHA retest | Configured; service operation unverified |
| Knowledge base | Threat model, privacy, reviewer packet; inventory below | Partial |
| Milestones | Release gate and mandatory reassessment below | Documented |

## Incident response
Owner handles private intake; restrict access to authorized maintainers. Acknowledge when available, agree a communication schedule; no staffed SLA. Create a confidential record with identifier, UTC timestamps, affected SHA, impact, prerequisites, status and owner. Reproduce with synthetic data in isolation; avoid live evidence. Prioritize unauthorized disclosure, code execution, compromised builds and integrity errors; stop affected publication, preserve logs and rotate compromised credentials via provider controls. Investigate root cause, prepare a separate remediation PR, add regression tests, verify exact release SHA and coordinate retest with reporter. Notify affected users with actionable mitigation, versions and remaining risk; coordinate advisory publication and legal notification with appropriate counsel where required. Record closure and lessons. Never place private report contents in public issues.

## Inventory and access
Application package-lock.json declares zero external runtime packages; Node built-ins and browser APIs remain trust dependencies. Node, npm, GitHub Actions checkout/setup-node, isolated Playwright 1.56.1 and axe-core/playwright 4.10.2, browser binaries, OS packages and hosting are separate supply-chain components. This inventory is not a complete transitive SBOM. Owner must review repository collaborators, branch protection, private-report permissions, tokens, MFA, deploy credentials, Pages and billing settings privately; no claim these settings have been verified. Revoke unused privileges. Subscribe to Node and relevant browser/tool advisories; Dependabot proposes updates, never auto-merge without review.

## Audit triggers
New PDF/DOCX parsers, external AI models, network endpoints, persistence, permissions, authentication, cryptography or material data-flow changes require updated threat model, targeted regression tests, dependency inventory and independent review before production use. Freeze competition application until evidence supports changes. Research detectors remain isolated; no cue is not proof of independence. No paid audit or funding commitment. Funding discovery reference supplied by OSTIF: https://github.com/mechko/awesome-maintainer-funding ; eligibility must be checked individually.

## Open acceptance gates
Private reporting activation and confidential incident exercise; independently reviewed source and build; complete toolchain SBOM; access control verification; external human accessibility and privacy review; new held-out text evaluation and representative pilot. No production approval, no invented audit score.

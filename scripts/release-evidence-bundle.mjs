#!/usr/bin/env node
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync, lstatSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const git = (args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 }).trim();
const hash = (data) => createHash('sha256').update(data).digest('hex');
const fail = (message) => { console.error('RELEASE EVIDENCE ERROR: ' + message); process.exit(1); };

function validateEvidence(evidence, commit) {
  if (!Array.isArray(evidence)) fail('automatedEvidence must be an array');
  const required = ['CI', 'Cross-browser compatibility and security audit', 'Regenerate ProofGap Cite showcase'];
  const byName = new Map();
  const runIds = new Set();
  for (const item of evidence) {
    if (!item || item.result !== 'success' || item.validatedCommit !== commit ||
        typeof item.url !== 'string' || !item.url.startsWith('https://') ||
        !Number.isSafeInteger(item.runId) || item.runId <= 0) {
      fail('automated evidence must be successful, linked, and bound to the exact source commit');
    }
    if (item.url !== 'https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/' + item.runId) fail('workflow URL does not match run ID and repository');
    if (byName.has(item.name)) fail('duplicate automated evidence workflow: ' + item.name);
    if (!required.includes(item.name) || runIds.has(item.runId)) fail('unexpected workflow or duplicate run ID');
    runIds.add(item.runId);
    byName.set(item.name, item);
  }
  for (const name of required) {
    if (!byName.has(name)) fail('missing required automated evidence: ' + name);
  }
  return required;
}

function verify(dir) {
  const folder = resolve(dir);
  const sumsFile = join(folder, 'SHA256SUMS');
  if (!existsSync(sumsFile) || !lstatSync(sumsFile).isFile()) fail('SHA256SUMS is missing or not a regular file');
  if (lstatSync(sumsFile).size > 4096) fail('checksum file too large');
  const lines = readFileSync(sumsFile, 'utf8').trim().split(/\r?\n/).filter(Boolean);
  if (lines.length !== 2) fail('checksum list must contain exactly two entries');
  const seen = new Set();
  for (const line of lines) {
    const match = /^([a-f0-9]{64})  ([A-Za-z0-9._-]+)$/.exec(line);
    if (!match) fail('invalid checksum line: ' + line);
    if (!['manifest.json', 'source.tar'].includes(match[2]) || seen.has(match[2])) fail('unexpected or duplicate checksum entry');
    seen.add(match[2]);
    const file = join(folder, match[2]);
    if (!existsSync(file)) fail('missing file: ' + match[2]);
    if (!lstatSync(file).isFile()) fail('not a regular file: ' + match[2]);
    const limit = match[2] === 'manifest.json' ? 1024 * 1024 : 256 * 1024 * 1024;
    if (lstatSync(file).size > limit) fail('bundle file too large: ' + match[2]);
    const actual = hash(readFileSync(file));
    if (actual !== match[1]) fail('checksum mismatch: ' + match[2]);
    console.log('OK ' + match[2] + ' ' + actual);
  }
  if (seen.size !== 2) fail('checksum list must cover manifest.json and source.tar');
  let manifest;
  try { manifest = JSON.parse(readFileSync(join(folder, 'manifest.json'), 'utf8')); }
  catch { fail('invalid manifest JSON'); }
  if (!manifest || typeof manifest !== 'object' || Array.isArray(manifest)) fail('invalid manifest object');
  if (manifest.schema !== 'proofgap-release-evidence/v1') fail('unsupported manifest schema');
  if (!manifest.source || typeof manifest.source.commit !== 'string' || !/^[a-f0-9]{40}$/.test(manifest.source.commit)) fail('manifest source commit is missing or invalid');
  const sourceLine = lines.find((line) => line.endsWith('  source.tar'));
  if (!sourceLine || manifest.sourceArchiveSha256 !== sourceLine.slice(0, 64)) fail('manifest/source archive checksum mismatch');
  if (manifest.repository !== 'https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean') fail('unexpected manifest repository');
  const required = validateEvidence(manifest.automatedEvidence, manifest.source.commit);
  console.log('STRUCTURALLY CONSISTENT exact-SHA workflow references (remote results not queried): ' + required.join(', '));
  console.log('DECLARED source commit ' + manifest.source.commit + ' (not independently authenticated)');
  console.log('Checksum verification proves byte integrity only; it is not production approval.');
}

function build(outputArg) {
  if (git(['status', '--porcelain'])) fail('working tree is not clean');
  const commit = git(['rev-parse', 'HEAD']);
  const branch = process.env.GITHUB_REF_NAME || git(['branch', '--show-current']);
  let automatedEvidence = [];
  if (process.env.PROOFGAP_AUTOMATED_EVIDENCE_JSON) {
    try { automatedEvidence = JSON.parse(process.env.PROOFGAP_AUTOMATED_EVIDENCE_JSON); }
    catch { fail('PROOFGAP_AUTOMATED_EVIDENCE_JSON is not valid JSON'); }
    validateEvidence(automatedEvidence, commit);
  }
  const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
  const output = resolve(outputArg || join(root, '..', 'proofgap-release-evidence-' + commit.slice(0, 12)));
  if (output === root || output.startsWith(root + '/')) fail('output must be outside the repository');
  if (existsSync(output) && readdirSync(output).length) fail('output directory is not empty');
  mkdirSync(output, { recursive: true });
  const archive = execFileSync('git', ['archive', '--format=tar', '--prefix=source/', commit], { cwd: root, maxBuffer: 256 * 1024 * 1024 });
  writeFileSync(join(output, 'source.tar'), archive, { flag: 'wx' });
  const archiveHash = hash(archive);
  const manifest = {
    schema: 'proofgap-release-evidence/v1',
    repository: 'https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean',
    pullRequest: 'https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/pull/44',
    source: { commit, branch, version: pkg.version, archive: 'source.tar' },
    sourceArchiveSha256: archiveHash,
    generatedAt: new Date().toISOString(),
    evidenceBoundary: automatedEvidence.length
      ? 'Every listed automated workflow run is required to have conclusion success and validatedCommit equal to this source commit. Automated checks are not independent assurance.'
      : 'No automated workflow evidence was embedded. Obtain successful exact-SHA CI, cross-browser/security, and showcase runs before treating this bundle as validation evidence.',
    automatedEvidence,
    independentAssurance: {
      securityAudit: 'OPEN_NOT_PERFORMED',
      humanAccessibilityReview: 'OPEN_NOT_PERFORMED',
      deploymentPrivacyOwnerApproval: 'OPEN_NOT_GRANTED',
      productionApproval: 'NO_GO'
    },
    limitations: [
      'CI is automated evidence, not an independent security audit.',
      'Automated accessibility scans are not human assistive-technology testing.',
      'Synthetic benchmark results are not real-world accuracy validation.',
      'SHA-256 proves byte integrity only, not authenticity, provenance or chain of custody.',
      'No signed reviewer report or production release signature is included.'
    ]
  };
  writeFileSync(join(output, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n', { flag: 'wx' });
  const manifestHash = hash(readFileSync(join(output, 'manifest.json')));
  writeFileSync(join(output, 'SHA256SUMS'), manifestHash + '  manifest.json\n' + archiveHash + '  source.tar\n', { flag: 'wx' });
  console.log('Created: ' + output);
  console.log('Commit: ' + commit);
  console.log('SHA256 source.tar: ' + archiveHash);
  console.log('Review bundle only; not a production release.');
}

const args = process.argv.slice(2);
if (args[0] === '--verify') {
  if (!args[1]) fail('usage: --verify <bundle-directory>');
  verify(args[1]);
} else {
  if (args.length > 1) fail('usage: [output-directory] OR --verify <bundle-directory>');
  build(args[0]);
}

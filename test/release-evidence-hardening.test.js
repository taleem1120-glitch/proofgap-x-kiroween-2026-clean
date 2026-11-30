import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { mkdtempSync, writeFileSync, rmSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/release-evidence-bundle.mjs', import.meta.url));
const hash = data => createHash('sha256').update(data).digest('hex');
const commit = 'a'.repeat(40);
const base = 'https://github.com/taleem1120-glitch/proofgap-x-kiroween-2026-clean/actions/runs/';
const names = ['CI', 'Cross-browser compatibility and security audit', 'Regenerate ProofGap Cite showcase'];

function fixture(t) {
  const dir = mkdtempSync(join(tmpdir(), 'proofgap-bundle-'));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const archive = Buffer.from('synthetic archive fixture, not a real release');
  const manifest = { schema: 'proofgap-release-evidence/v1', repository: base.split('/actions/')[0], source: { commit },
    sourceArchiveSha256: hash(archive), automatedEvidence: names.map((name,i) =>
      ({ name, runId: i+1, result: 'success', validatedCommit: commit, url: base+(i+1) })) };
  const save = () => {
    const data = JSON.stringify(manifest);
    writeFileSync(join(dir,'manifest.json'),data);
    writeFileSync(join(dir,'source.tar'),archive);
    const sums = hash(data)+'  manifest.json\n'+hash(archive)+'  source.tar\n';
    writeFileSync(join(dir,'SHA256SUMS'),sums);
    return sums;
  };
  const sums = save();
  const verify = () => spawnSync(process.execPath,[script,'--verify',dir],{encoding:'utf8',timeout:10000});
  return { dir, manifest, save, sums, verify };
}

test('complete synthetic bundle passes structural verification only',t=>{
  const f=fixture(t), result=f.verify();
  assert.equal(result.status,0,result.stderr);
  assert.match(result.stdout,/remote results not queried/);
});

test('missing manifest checksum is rejected',t=>{
  const f=fixture(t);
  writeFileSync(join(f.dir,'SHA256SUMS'),f.sums.split('\n')[1]+'\n');
  assert.notEqual(f.verify().status,0);
});

test('duplicate checksum is rejected',t=>{
  const f=fixture(t);
  writeFileSync(join(f.dir,'SHA256SUMS'),f.sums+f.sums.split('\n')[0]+'\n');
  assert.notEqual(f.verify().status,0);
});

test('tampered manifest is rejected',t=>{
  const f=fixture(t);
  writeFileSync(join(f.dir,'manifest.json'),'{}');
  assert.match(f.verify().stderr,/checksum mismatch/);
});

test('symlinked archive is rejected',t=>{
  const f=fixture(t);
  rmSync(join(f.dir,'source.tar'));
  symlinkSync(join(f.dir,'manifest.json'),join(f.dir,'source.tar'));
  assert.match(f.verify().stderr,/not a regular file/);
});

test('mismatched workflow URL rejected even after rehash',t=>{
  const f=fixture(t);
  f.manifest.automatedEvidence[0].url=base+'999';
  f.save();
  assert.match(f.verify().stderr,/workflow URL does not match/);
});

test('wrong source commit rejected even after rehash',t=>{
  const f=fixture(t);
  f.manifest.automatedEvidence[0].validatedCommit='b'.repeat(40);
  f.save();
  assert.notEqual(f.verify().status,0);
});

test('same run cannot stand for multiple workflows',t=>{
  const f=fixture(t);
  f.manifest.automatedEvidence[1].runId=1;
  f.manifest.automatedEvidence[1].url=base+'1';
  f.save();
  assert.match(f.verify().stderr,/duplicate run ID/);
});

test('foreign manifest repository rejected',t=>{
  const f=fixture(t); f.manifest.repository='https://example.org/repo'; f.save();
  assert.match(f.verify().stderr,/unexpected manifest repository/);
});

test('oversized checksum input is rejected',t=>{
  const f=fixture(t); writeFileSync(join(f.dir,'SHA256SUMS'),'x'.repeat(4097));
  assert.match(f.verify().stderr,/checksum file too large/);
});

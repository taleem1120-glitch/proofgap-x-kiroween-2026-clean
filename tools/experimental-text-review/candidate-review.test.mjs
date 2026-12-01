import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateReview} from './candidate-review.mjs';
test('shorter separated copied fragments detected',()=>{
const segments=Array.from({length:8},(_,i)=>Array.from({length:7},(_,j)=>'anchor'+i+'word'+j).join(' '));
const a=segments.join(' original separator one two three four five six seven eight nine ');
const b=segments.join(' modified divider ten eleven twelve thirteen fourteen fifteen sixteen seventeen ');
assert.equal(candidateReview(a,b).review,true);
});
test('repetitive unrelated text no cue',()=>assert.equal(candidateReview('template '.repeat(200),'template '.repeat(200)).review,false));
test('oversized documents abstain',()=>assert.equal(candidateReview('x'.repeat(1000001),'x').incomplete,true));

import test from 'node:test';import assert from 'node:assert/strict';import {localAnchorReview} from './local-anchor-review.mjs';
const terms=Array.from({length:10},(_,i)=>'specific'+i);
test('short reordered rare anchors trigger review',()=>assert.equal(localAnchorReview(terms.join(' '),terms.slice().reverse().join(' ')).review,true));
test('repeated boilerplate is excluded',()=>assert.equal(localAnchorReview(terms.join(' ').repeat(20),terms.join(' ').repeat(20)).review,false));
test('unrelated terms do not trigger',()=>assert.equal(localAnchorReview(terms.join(' '),terms.map(t=>'different'+t).join(' ')).review,false));
test('oversized inputs abstain',()=>assert.equal(localAnchorReview('x'.repeat(1000001),'x').incomplete,true));

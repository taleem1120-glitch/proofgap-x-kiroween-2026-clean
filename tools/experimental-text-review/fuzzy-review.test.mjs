import test from 'node:test';
import assert from 'node:assert/strict';
import {fuzzyReview} from './fuzzy-review.mjs';
const words=Array.from({length:64},(_,i)=>'distinctive'+i);
test('reordered lexical passage survives',()=>assert.equal(fuzzyReview(words.join(' '),words.slice().reverse().join(' ')).review,true));
test('unrelated vocabulary rejected',()=>assert.equal(fuzzyReview(words.join(' '),words.map(x=>'other'+x).join(' ')).review,false));
test('repeated vocabulary rejected',()=>assert.equal(fuzzyReview('template '.repeat(1000),'template '.repeat(1000)).review,false));
test('oversized input abstains',()=>assert.equal(fuzzyReview('x'.repeat(1000001),'x').incomplete,true));

import test from 'node:test';import assert from 'node:assert/strict';import {characterReview} from './character-review.mjs';
const a='investigation provenance verification documentation corroboration independent evidence analysis methodology reproducibility accountability transparency security extraction reliability assessment attribution examination preservation validation'.split(' ');
test('inflection variants retain character evidence',()=>assert.equal(characterReview(a.join(' '),a.map(x=>x+'s').join(' ')).review,true));
test('short repeated text rejected',()=>assert.equal(characterReview('template '.repeat(100),'template '.repeat(100)).review,false));
test('oversize abstains',()=>assert.equal(characterReview('x'.repeat(1000001),'x').incomplete,true));

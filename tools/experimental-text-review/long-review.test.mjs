import test from 'node:test';
import assert from 'node:assert/strict';
import {longReview,metrics} from './long-review.mjs';
const words=(n,p)=>Array.from({length:n},(_,i)=>p+i).join(' ');
test('long embedded passage survives document length',()=>{const common=words(200,'shared');assert.equal(longReview(words(5000,'left')+' '+common,words(6000,'right')+' '+common).review,true);});
test('unrelated long documents complete without cue',()=>assert.deepEqual(longReview(words(6000,'left'),words(6000,'right')),{review:false,incomplete:false}));
test('repeated boilerplate alone does not trigger',()=>assert.equal(longReview('template '.repeat(300), 'template '.repeat(400)).review,false));
test('oversize inputs abstain',()=>assert.equal(longReview('x'.repeat(1000001),'x').incomplete,true));
test('abstention is not detection',()=>assert.equal(metrics([{a:'a',b:'b',label:true}],()=>({review:false,incomplete:true})).recallAll,0));

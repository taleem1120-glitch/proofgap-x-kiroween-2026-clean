import test from 'node:test';
import assert from 'node:assert/strict';
import {arabicReview,evaluate} from './review.mjs';
test('Arabic formatting variant is an advisory cue',()=>{const a='هذه وثيقة بحثية تتضمن معلومات مستقلة عن مصادر الأدلة وطرق التحقق من صحتها '.repeat(5);assert.equal(arabicReview(a,a.replaceAll('ة','ةَ')).review,true);});
test('short and identical passages do not create a cue',()=>{assert.equal(arabicReview('خبر','خَبَر').review,false);assert.equal(arabicReview('وثيقة '.repeat(50),'وثيقة '.repeat(50)).review,false);});
test('oversize input is incomplete',()=>assert.equal(arabicReview('ا'.repeat(4001),'ب').incomplete,true));
test('confusion matrix counts incomplete negative as review workload',()=>{const rows=[{a:'1',b:'x',label:true},{a:'2',b:'x',label:false},{a:'3',b:'x',label:false},{a:'4',b:'x',label:true}];const r=evaluate(rows,a=>({review:a==='1',incomplete:a==='2'}));assert.deepEqual([r.tp,r.fp,r.tn,r.fn,r.incomplete],[1,1,1,1,1]);assert.equal(r.falsePositiveRate,.5);});

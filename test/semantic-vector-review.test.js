import test from 'node:test';
import assert from 'node:assert/strict';
import {semanticVectorReview as review} from '../tools/experimental-text-review/semantic-vector-review.mjs';
const opts={modelA:'local-model@sha256:test',modelB:'local-model@sha256:test',threshold:.8};
test('identical, orthogonal and opposite vectors',()=>{
 assert.equal(review([1,2],[1,2],opts).review,true);
 assert.equal(review([1,0],[0,1],opts).review,false);
 assert.equal(review([1,0],[-1,0],opts).similarity,-1);
});
test('stable across extreme magnitudes',()=>{
 assert.equal(review([1e308,1e308],[1e-308,1e-308],opts).review,true);
});
test('reject invalid vectors and configurations',()=>{
 for(const [a,b,o] of [[[0,0],[1,1],opts],[[NaN,1],[1,1],opts],[[1,2],[1,2,3],opts],[[1,2],[1,2],{...opts,modelB:'different'}],[[1,2],[1,2],{...opts,threshold:NaN}], [Array(4097).fill(1),Array(4097).fill(1),opts]]){
 const r=review(a,b,o);assert.equal(r.incomplete,true);assert.equal(r.review,false);assert.equal(r.provenanceVerified,false);
 }
});
test('similarity is symmetric and never proves provenance',()=>{
 const a=[1,3,4],b=[2,4,5];assert.equal(review(a,b,opts).similarity,review(b,a,opts).similarity);assert.equal(review(a,b,opts).provenanceVerified,false);
});

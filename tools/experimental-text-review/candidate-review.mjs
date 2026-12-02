import {longReview} from './long-review.mjs';
import {fuzzyReview} from './fuzzy-review.mjs';
import {characterReview} from './character-review.mjs';
// Candidate: shorter independent exact anchors plus existing frozen detectors.
// Never infer provenance, never classify a missing cue as independence.
export function candidateReview(a,b){
 const results=[longReview(a,b),fuzzyReview(a,b),characterReview(a,b),longReview(a,b,{width:6,minHits:4,arabic:true})];
 return {review:results.some(x=>x.review),incomplete:results.some(x=>x.incomplete)};
}

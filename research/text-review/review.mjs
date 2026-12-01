import {findNearDuplicatePairs} from '../../apps/proofgap-cite/src/text-similarity.js';
export function arabicReview(a,b) {
 const normalize=s=>s.normalize('NFKC').replace(/[\u0640\u064B-\u0652\u0670]/gu,'');
 if(![a,b].every(s=>typeof s==='string')) return {review:false,incomplete:true};
 if(![a,b].every(s=>/\p{Script=Arabic}/u.test(s))) return {review:false,incomplete:false};
 if(![a,b].every(s=>s.length<=4000)) return {review:false,incomplete:true};
 const x=normalize(a),y=normalize(b);
 if(x===y&&x!==a&&a!==b&&Array.from(x.replace(/[^\p{L}\p{N}]/gu,'')).length>=120)return {review:true,incomplete:false};
 if(x===y&&y!==b&&a!==b&&Array.from(x.replace(/[^\p{L}\p{N}]/gu,'')).length>=120)return {review:true,incomplete:false};
 const r=findNearDuplicatePairs([{id:'a',text:x},{id:'b',text:y}]);
 return {review:r.pairs.length>0,incomplete:r.truncated};
}
export function evaluate(rows,detector){
 const out={tp:0,fp:0,tn:0,fn:0,incomplete:0};
 for(const row of rows){
 if(typeof row.label!=='boolean'||typeof row.a!=='string'||typeof row.b!=='string')throw new TypeError('invalid labeled pair');
 const r=detector(row.a,row.b);
 if(r.incomplete)out.incomplete++;
 const flagged=r.review||r.incomplete;
 out[row.label?(flagged?'tp':'fn'):(flagged?'fp':'tn')]++;
 }
 const ratio=(a,b)=>b?a/b:null;
 return {...out,precision:ratio(out.tp,out.tp+out.fp),recall:ratio(out.tp,out.tp+out.fn),falsePositiveRate:ratio(out.fp,out.fp+out.tn),coverage:ratio(rows.length-out.incomplete,rows.length)};
}

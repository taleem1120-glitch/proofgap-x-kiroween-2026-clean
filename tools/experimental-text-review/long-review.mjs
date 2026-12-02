// Research-only bounded token-window matching. No lineage inference.
export function longReview(a,b,{width=12,minHits=4,limit=100000,arabic=false}={}) {
 if(![a,b].every(x=>typeof x==='string'&&x.length<=1000000))return {review:false,incomplete:true};
 const tokenize=x=>{x=x.normalize('NFKC').toLowerCase();if(arabic)x=x.replace(/[\u0640\u064B-\u0652\u0670]/gu,'');return x.match(/[\p{L}\p{N}\p{M}]+/gu)||[];};
 const A=tokenize(a),B=tokenize(b);
 if(A.length>limit||B.length>limit)return {review:false,incomplete:true};
 const index=new Map();
 for(let i=0;i+width<=A.length;i++){const key=A.slice(i,i+width).join(' ');const old=index.get(key);if(old===undefined)index.set(key,i);else index.set(key,-1);}
 let hits=0,last=-width;const used=new Set();
 for(let j=0;j+width<=B.length;j++){if(j-last<width)continue;const i=index.get(B.slice(j,j+width).join(' '));if(i===undefined||i<0)continue;const block=Math.floor(i/width);if(used.has(block)||used.has(block-1)||used.has(block+1))continue;used.add(block);last=j;if(++hits>=minHits)return {review:true,incomplete:false};}
 return {review:false,incomplete:false};
}
export function metrics(rows,detector){
 const counts={tp:0,fp:0,tn:0,fn:0,abstainPositive:0,abstainNegative:0};
 for(const row of rows){const r=detector(row.a,row.b);if(r.review)counts[row.label?'tp':'fp']++;else if(r.incomplete)counts[row.label?'abstainPositive':'abstainNegative']++;else counts[row.label?'fn':'tn']++;}
 const {tp,fp,tn,fn,abstainPositive,abstainNegative}=counts;const div=(a,b)=>b?a/b:null;
 return {...counts,precision:div(tp,tp+fp),recallAll:div(tp,tp+fn+abstainPositive),falsePositiveRateAll:div(fp,fp+tn+abstainNegative),coverage:div(tp+fp+tn+fn,rows.length),manualReviewRate:div(abstainPositive+abstainNegative,rows.length)};
}

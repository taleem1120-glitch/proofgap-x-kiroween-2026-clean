// Bounded lexical retrieval, advisory only. No semantic or provenance claim.
export function fuzzyReview(a,b,{arabic=false}={}){
 if(![a,b].every(x=>typeof x==='string'&&x.length<=1000000))return {review:false,incomplete:true};
 const tok=x=>{x=x.normalize('NFKC').toLowerCase();if(arabic)x=x.replace(/[\u0640\u064B-\u0652\u0670]/gu,'');return x.match(/[\p{L}\p{M}\p{N}]+/gu)||[];};
 const A=tok(a),B=tok(b);if(A.length>100000||B.length>100000)return {review:false,incomplete:true};
 const chunks=t=>{const arr=[];for(let i=0;i<t.length;i+=32){const slice=t.slice(i,i+64);if(slice.length<24)break;arr.push(new Set(slice.filter(x=>x.length>=4)));}return arr;};
 const X=chunks(A),Y=chunks(B);const index=new Map();
 X.forEach((s,i)=>{for(const k of s){if(!index.has(k))index.set(k,[]);index.get(k).push(i);}});
 let work=0;
 for(const s of Y){if(s.size<12)continue;const scores=new Map();
 for(const k of s){const ids=index.get(k)||[];if(ids.length>Math.max(8,X.length*.05))continue;for(const i of ids){if(++work>1000000)return {review:false,incomplete:true};scores.set(i,(scores.get(i)||0)+1);}}
 for(const [i,n] of scores){if(n>=12&&n/(X[i].size+s.size-n)>=.38)return {review:true,incomplete:false};}
 }
 return {review:false,incomplete:false};
}

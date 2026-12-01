// Research-only character ngram retrieval: robust to inflection and local edits.
// Bounded candidate search, no assertion of semantic equivalence or shared origin.
export function characterReview(a,b){
 if(![a,b].every(x=>typeof x==='string'&&x.length<=1000000))return {review:false,incomplete:true};
 const tokens=x=>x.normalize('NFKC').toLowerCase().replace(/[\u0640\u064B-\u0652\u0670]/gu,'').match(/[\p{L}\p{N}\p{M}]+/gu)||[];
 const A=tokens(a),B=tokens(b);if(A.length>100000||B.length>100000)return {review:false,incomplete:true};
 const chunks=t=>{const out=[];for(let i=0;i<t.length;i+=20){const s=t.slice(i,i+40);if(s.length<20)break;const grams=new Set();for(const word of s){const chars=Array.from(word);if(chars.length<5)continue;for(let j=0;j+4<=chars.length;j++)grams.add(chars.slice(j,j+4).join(''));}out.push(grams);}return out;};
 const X=chunks(A),Y=chunks(B),index=new Map();
 X.forEach((s,i)=>{for(const g of s){if(!index.has(g))index.set(g,[]);index.get(g).push(i);}});
 let work=0;
 for(const s of Y){if(s.size<35)continue;const scores=new Map();
 for(const g of s){const ids=index.get(g)||[];if(ids.length>Math.max(8,X.length*.05))continue;for(const i of ids){if(++work>3000000)return {review:false,incomplete:true};scores.set(i,(scores.get(i)||0)+1);}}
 for(const [i,n] of scores){if(n>=35&&n/(s.size+X[i].size-n)>=.32)return {review:true,incomplete:false};}
 }
 return {review:false,incomplete:false};
}

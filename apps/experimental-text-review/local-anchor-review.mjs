// Research candidate: order-tolerant rare lexical anchors in short local windows.
// Not semantic equivalence, translation detection or verified common origin.
export function localAnchorReview(a,b){
 if(![a,b].every(s=>typeof s==='string'&&s.length<=1000000))return {review:false,incomplete:true};
 const tokens=s=>s.normalize('NFKC').toLowerCase().replace(/[\u0640\u064B-\u0652\u0670]/gu,'').match(/[\p{L}\p{M}\p{N}]+/gu)||[];
 const A=tokens(a),B=tokens(b);if(A.length>100000||B.length>100000)return {review:false,incomplete:true};
 const frequencies=t=>{const m=new Map();for(const w of t)m.set(w,(m.get(w)||0)+1);return m;};
 const fa=frequencies(A),fb=frequencies(B);
 const eligible=w=>w.length>=5&&fa.get(w)>0&&fb.get(w)>0&&fa.get(w)<=3&&fb.get(w)<=3;
 const index=new Map();
 for(let i=0;i<A.length;i++){const w=A[i];if(!eligible(w))continue;if(!index.has(w))index.set(w,[]);index.get(w).push(i);}
 let work=0;
 for(let j=0;j<B.length;j+=12){
 const unique=new Set(B.slice(j,j+24).filter(eligible));if(unique.size<6)continue;
 const hits=[];
 for(const w of unique)for(const pos of index.get(w)||[]){if(++work>1000000)return {review:false,incomplete:true};hits.push([pos,w]);}
 hits.sort((x,y)=>x[0]-y[0]);
 const counts=new Map();let left=0;
 for(let right=0;right<hits.length;right++){
 const [p,w]=hits[right];counts.set(w,(counts.get(w)||0)+1);
 while(p-hits[left][0]>=32){const k=hits[left++][1],n=counts.get(k)-1;if(n)counts.set(k,n);else counts.delete(k);}
 if(counts.size>=8)return {review:true,incomplete:false};
 }
 }
 return {review:false,incomplete:false};
}

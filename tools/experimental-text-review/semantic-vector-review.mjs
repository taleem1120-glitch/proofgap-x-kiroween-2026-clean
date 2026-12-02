// Research only. Vectors must come from the same independently validated local model.
// Similarity is an advisory signal, never evidence of provenance.
export function semanticVectorReview(a,b,{modelA,modelB,threshold}={}){
 const abstain=reason=>({review:false,incomplete:true,reason,provenanceVerified:false});
 if(typeof modelA!=='string'||!modelA.trim()||modelA.length>256||modelA!==modelB)return abstain('model-mismatch');
 if(!Number.isFinite(threshold)||threshold<=0||threshold>1)return abstain('invalid-threshold');
 if(!Array.isArray(a)||!Array.isArray(b)||a.length!==b.length||a.length<2||a.length>4096)return abstain('invalid-dimensions');
 let ma=0,mb=0;
 for(let i=0;i<a.length;i++){if(!Number.isFinite(a[i])||!Number.isFinite(b[i]))return abstain('nonfinite');ma=Math.max(ma,Math.abs(a[i]));mb=Math.max(mb,Math.abs(b[i]));}
 if(!ma||!mb)return abstain('zero-vector');
 let dot=0,aa=0,bb=0;
 for(let i=0;i<a.length;i++){const x=a[i]/ma,y=b[i]/mb;dot+=x*y;aa+=x*x;bb+=y*y;}
 const similarity=Math.max(-1,Math.min(1,dot/Math.sqrt(aa*bb)));
 return {review:similarity>=threshold,incomplete:false,similarity,provenanceVerified:false,scope:'unverified embedding similarity only'};
}

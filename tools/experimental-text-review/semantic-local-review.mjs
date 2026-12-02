import {semanticVectorReview} from './semantic-vector-review.mjs';
export async function semanticLocalReview(a,b,{embed,modelId,threshold}={}){
 const fail=reason=>({review:false,incomplete:true,reason,provenanceVerified:false});
 if(typeof embed!=='function'||typeof modelId!=='string'||!/^sha256:[a-f0-9]{64}$/.test(modelId))return fail('unverified-provider-configuration');
 if(![a,b].every(x=>typeof x==='string'&&x.trim()&&Buffer.byteLength(x,'utf8')<=8192))return fail('invalid-or-oversized-text');
 if(!Number.isFinite(threshold)||threshold<=0||threshold>1)return fail('invalid-threshold');
 try{
 const x=await embed(a),y=await embed(b);
 if(!x||!y||x.modelId!==modelId||y.modelId!==modelId||x.complete!==true||y.complete!==true)return fail('incomplete-or-mismatched-embedding');
 return semanticVectorReview(x.vector,y.vector,{modelA:modelId,modelB:modelId,threshold});
 }catch{return fail('embedding-failed');}
}

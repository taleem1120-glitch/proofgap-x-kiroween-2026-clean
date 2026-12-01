import {openSync,closeSync,fstatSync,readSync,constants} from 'node:fs';
import {createHash} from 'node:crypto';
import {TextDecoder} from 'node:util';
import {pathToFileURL} from 'node:url';
import {candidateReview} from './candidate-review.mjs';
import {localAnchorReview} from './local-anchor-review.mjs';
const MAX=1000000;
export function readText(path){
 if(typeof constants.O_NOFOLLOW!=='number'||typeof constants.O_NONBLOCK!=='number')throw Error('Unsupported filesystem platform');
 const fd=openSync(path,constants.O_RDONLY|constants.O_NOFOLLOW|constants.O_NONBLOCK);
 try{
 const before=fstatSync(fd);if(!before.isFile()||before.nlink!==1||before.size>MAX)throw Error('Unsafe input');
 const bytes=Buffer.alloc(MAX+1);let n=0;
 while(n<bytes.length){const k=readSync(fd,bytes,n,bytes.length-n,null);if(!k)break;n+=k;}
 const after=fstatSync(fd);if(n>MAX||n!==before.size||before.size!==after.size||before.mtimeMs!==after.mtimeMs||before.ctimeMs!==after.ctimeMs)throw Error('Input changed or exceeds limit');
 const data=bytes.subarray(0,n);return {text:new TextDecoder('utf-8',{fatal:true}).decode(data),sha256:createHash('sha256').update(data).digest('hex'),bytes:n};
 }finally{closeSync(fd);}
}
export function reviewPair(a,b,{partial=false}={}){
 const results={hybrid:candidateReview(a.text,b.text),rareAnchors:localAnchorReview(a.text,b.text)};
 const incomplete=partial||!a.text.trim()||!b.text.trim()||Object.values(results).some(x=>x.incomplete);
 const cue=Object.values(results).some(x=>x.review);
 return {schema:'proofgap.experimental.text-review.v1',inputs:[a,b].map(({sha256,bytes})=>({sha256,bytes})),results,incomplete,decision:cue?'REVIEW_CUE':incomplete?'INCOMPLETE':'NO_CUE_NOT_INDEPENDENCE',provenanceVerified:false,scope:'Lexical review only; not semantic equivalence, authenticity or chain of custody.'};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 try{const args=process.argv.slice(2);const partial=args[0]==='--partial';if(partial)args.shift();if(args.length!==2)throw Error('Expected [--partial] two UTF-8 text paths');console.log(JSON.stringify(reviewPair(readText(args[0]),readText(args[1]),{partial}),null,2));}
 catch{console.error('Review rejected: invalid arguments, unreadable or unsafe input.');process.exitCode=2;}
}

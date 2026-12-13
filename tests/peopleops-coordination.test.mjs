import {initialState,applyEvent} from '../docs/peopleops/coordination.mjs';
function runChecks(){
 let n=0;const assert=(cond)=>{if(!cond)throw Error("check failed");n++};const rejects=(fn)=>{let rejected=false;try{fn()}catch{rejected=true}assert(rejected)};
 const e=(id,kind,payload)=>({id,kind,payload});
 const s0=initialState();const s1=applyEvent(s0,e("E1","person",{personId:"P1",role:"volunteer"}));
 assert(!s0.people.P1&&s1.people.P1.available);
 const s2=applyEvent(s1,e("E2","request",{requestId:"R1",country:"SV",need:"water",priority:"urgent"}));
 assert(s2.requests.R1.status==="open");
 rejects(()=>applyEvent(s2,e("E2","person",{personId:"P2",role:"volunteer"})));
 rejects(()=>applyEvent(s2,e("E3","assign",{requestId:"R1",personId:"P9"})));
 const s3=applyEvent(s2,e("E3","assign",{requestId:"R1",personId:"P1"}));
 assert(s3.requests.R1.status==="assigned"&&!s3.people.P1.available&&s2.people.P1.available);
 rejects(()=>applyEvent(s3,e("E4","complete",{requestId:"R1",personId:"P9"})));
 const s4=applyEvent(s3,e("E4","release",{requestId:"R1",personId:"P1"}));
 assert(s4.requests.R1.status==="open"&&s4.people.P1.available);
 const s5=applyEvent(s4,e("E5","assign",{requestId:"R1",personId:"P1"}));
 const s6=applyEvent(s5,e("E6","complete",{requestId:"R1",personId:"P1"}));
 assert(s6.requests.R1.status==="completed"&&s6.people.P1.available);
 rejects(()=>applyEvent(s6,e("E7","assign",{requestId:"R1",personId:"P1"})));
 rejects(()=>applyEvent(s6,e("E7","request",{requestId:"R2",country:"CL",need:"water",priority:"urgent"})));
 rejects(()=>applyEvent(s6,e("E7","person",{personId:"__proto__",role:"volunteer"})));
 return n;
}
console.log(runChecks()+' checks passed');

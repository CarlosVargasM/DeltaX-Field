import {normalizeClients,canPublish} from '../server/auth.mjs';
function run(){
 let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 const raw=[{id:"DEMO-A",country:"PA",token:"A".repeat(32)},{id:"DEMO-B",country:"SV",token:"B".repeat(32),role:"sensor"}];
 const c=normalizeClients(raw);a(c[0].role==="coordinator");a(c[1].role==="sensor");a(c[1].country==="SV");a(!("role" in raw[0]));
 no(()=>normalizeClients([raw[0],{...raw[1],token:raw[0].token}]));no(()=>normalizeClients([raw[0],{...raw[1],role:"admin"}]));no(()=>normalizeClients([raw[0],{...raw[1],token:"short"}]));no(()=>normalizeClients([raw[0],{...raw[1],country:"CL"}]));
 a(canPublish("coordinator","assistance"));a(canPublish("field","acknowledge"));a(!canPublish("field","sensor"));a(canPublish("sensor","sensor"));a(!canPublish("sensor","assistance"));a(!canPublish("observer","check-in"));a(!canPublish("__proto__","sensor"));return n;
}
console.log(run()+' role checks passed');

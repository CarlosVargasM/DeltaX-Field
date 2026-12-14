import {initialIncidents,applyIncident,restoreIncidents} from '../docs/peopleops/incidents.mjs';
function run(){
 let n=0;const a=x=>{if(!x)throw Error("assertion failed "+n);n++};const no=f=>{let bad=false;try{f()}catch{bad=true}a(bad)};
 const s=initialIncidents(),report={id:"DEMO-I-E1",kind:"report",payload:{incidentId:"DEMO-I1",country:"PA",category:"flood",priority:"urgent",name:"discard"}};
 const t=applyIncident(s,report);
 a(!s.incidents["DEMO-I1"]&&t.incidents["DEMO-I1"].status==="reported");a(!("name" in t.events[0].payload));
 no(()=>applyIncident(t,report));no(()=>applyIncident(s,{...report,payload:{...report.payload,country:"CL"}}));no(()=>applyIncident(s,{...report,payload:{...report.payload,incidentId:"REAL"}}));
 const event=(n,kind)=>({id:"DEMO-I-E"+n,kind,payload:{incidentId:"DEMO-I1"}});
 no(()=>applyIncident(t,event(2,"resolve")));
 const u=applyIncident(t,event(2,"acknowledge"));a(u.incidents["DEMO-I1"].status==="acknowledged");
 const v=applyIncident(u,event(3,"respond"));a(v.incidents["DEMO-I1"].status==="responding");
 const w=applyIncident(v,event(4,"resolve"));a(w.incidents["DEMO-I1"].status==="resolved");
 no(()=>applyIncident(w,event(5,"respond")));a(JSON.stringify(restoreIncidents(w.events))===JSON.stringify(w));no(()=>restoreIncidents([report,report]));return n;
}
console.log(run()+' checks passed');

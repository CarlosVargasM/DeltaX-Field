import {createEventStore} from '../server/events.mjs';
function checks(){
 const s=createEventStore();let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 const x={id:"DEMO-E1",kind:"assistance",payload:{need:"water",name:"discard"}};
 a(!s.append("DEMO-A","PA",x).duplicate);a(s.read("PA").length===1);a(s.read("SV").length===0);a(!("name" in s.read("PA")[0].payload));a(s.append("DEMO-A","PA",x).duplicate);a(s.read("PA").length===1);no(()=>s.append("DEMO-B","PA",x));no(()=>s.append("DEMO-A","PA",{...x,payload:{need:"food"}}));no(()=>s.append("DEMO-A","CL",x));no(()=>s.append("DEMO-A","SV",{id:"DEMO-E2",kind:"acknowledge",payload:{eventId:"DEMO-E1"}}));a(s.append("DEMO-B","PA",{id:"DEMO-E2",kind:"acknowledge",payload:{eventId:"DEMO-E1"}}).event.sequence===2);a(s.read("PA",1).length===1);no(()=>s.read("PA",-1));no(()=>s.append("DEMO-A","PA",{id:"DEMO-E3",kind:"sensor",payload:{ppm:-1}}));return n;
}
console.log(checks()+' checks passed');

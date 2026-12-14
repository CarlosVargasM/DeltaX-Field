import {createEventStore} from '../server/events.mjs';
function checks(){
 let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 let disk=[];const s=createEventStore({persist:e=>disk.push(e)}),x={id:"DEMO-A1",kind:"assistance",payload:{need:"water"}};
 a(s.append("DEMO-A","PA",x).event.sequence===1);a(disk.length===1);a(s.append("DEMO-A","PA",x).duplicate&&disk.length===1);
 s.read("PA")[0].payload.need="food";a(s.read("PA")[0].payload.need==="water");
 const r=createEventStore({initialEvents:disk,persist:e=>disk.push(e)});a(disk.length===1&&r.read("PA").length===1);a(r.read("SV").length===0);a(r.append("DEMO-A","PA",x).duplicate);a(r.append("DEMO-B","PA",{id:"DEMO-A2",kind:"acknowledge",payload:{eventId:"DEMO-A1"}}).event.sequence===2);a(disk.length===2);a(r.read("PA",1).length===1);
 no(()=>createEventStore({initialEvents:[{...disk[0],sequence:2}]}));no(()=>createEventStore({initialEvents:[{...disk[0],origin:"real"}]}));no(()=>createEventStore({initialEvents:[{...disk[0],payload:{need:"food",private:"x"}}]}));
 const bad=createEventStore({persist:()=>{throw Error("disk failed")}});let code="";try{bad.append("DEMO-A","PA",x)}catch(e){code=e.code}a(code==="STORAGE_UNAVAILABLE");a(bad.read("PA").length===0);
 return n;
}
console.log(checks()+' persistence logic checks passed');

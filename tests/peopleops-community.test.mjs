import {buildCommunity,coverage,spotXml} from '../docs/peopleops/community.mjs';
function run(){
 let n=0;const a=x=>{if(!x)throw Error("assertion failed");n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 const c={id:"DEMO-C1",country:"SV",origin:"synthetic",people:30,households:10,needs:{food:4,water:5,shelter:0,health:1,agriculture:3}};
 a(buildCommunity(c).people===30);a(coverage(c,{water:3}).water.remaining===2);a(coverage(c,{water:3}).water.coverage===60);a(coverage(c,{}).shelter.coverage===null);no(()=>coverage(c,{water:6}));no(()=>buildCommunity({...c,people:9}));no(()=>buildCommunity({...c,origin:"real"}));no(()=>buildCommunity({...c,needs:{...c.needs,food:11}}));
 const s={id:"DEMO-S1",origin:"synthetic",kind:"water",lat:0,lon:0};
 const xml=spotXml(s,0);a(xml.includes('type="b-m-p-s-m"'));a(xml.includes('stale="1970-01-01T01:00:00.000Z"'));a(xml.includes("SYNTHETIC DEMO"));no(()=>spotXml({...s,origin:"real"},0));no(()=>spotXml({...s,lat:91},0));no(()=>spotXml({...s,id:'DEMO-"><bad>'},0));no(()=>spotXml(s,-1));return n;
}
console.log(run()+' checks passed');

import {readLayer,plotLayer,validateDemoHistory} from '../docs/peopleops/offline-geo.mjs';
function runChecks(){
 let n=0;const a=x=>{if(!x)throw Error("assertion failed");n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 const f={type:"Feature",properties:{id:"DEMO-P1",kind:"water",name:"do not retain"},geometry:{type:"Point",coordinates:[-88,13]}};
 const c={type:"FeatureCollection",features:[f]};
 a(readLayer(c).features[0].properties.name===undefined);
 a(plotLayer(c)[0].points[0]===400&&plotLayer(c)[0].points[1]===250);
 no(()=>readLayer({...c,features:[f,f]}));no(()=>readLayer({...c,features:[{...f,geometry:{type:"Point",coordinates:[-181,13]}}]}));no(()=>readLayer({...c,features:[{...f,properties:{id:"P",kind:"person"}}]}));
 const line={type:"Feature",properties:{id:"ROAD-1",kind:"road"},geometry:{type:"LineString",coordinates:[[-88,13],[-87.99,13.01]]}};
 const poly={type:"Feature",properties:{id:"PARCEL-1",kind:"parcel"},geometry:{type:"Polygon",coordinates:[[[-88,13],[-88,13.01],[-87.99,13],[-88,13]]]}};
 a(plotLayer({...c,features:[f,line,poly]}).every(x=>x.points.length>0));no(()=>readLayer({...c,features:[{...poly,geometry:{type:"Polygon",coordinates:[[[-88,13],[-88,13.01],[-87.99,13],[-87.98,13]]]}}]}));
 const person={id:"DEMO-E1",kind:"person",payload:{personId:"DEMO-V1",role:"volunteer",name:"discard"}};
 const req={id:"DEMO-E2",kind:"request",payload:{requestId:"DEMO-R1",country:"SV",need:"water",priority:"urgent"}};
 a(validateDemoHistory([person,req])[0].payload.name===undefined);no(()=>validateDemoHistory([person,person]));no(()=>validateDemoHistory([person,{...req,payload:{...req.payload,requestId:"REAL"}}]));
 a(validateDemoHistory([person,req,{id:"DEMO-E3",kind:"assign",payload:{personId:"DEMO-V1",requestId:"DEMO-R1"}}]).length===3);
 return n;
}
console.log(runChecks()+' checks passed');

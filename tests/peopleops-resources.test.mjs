import {inventoryStart,deliver,restoreInventory} from '../docs/peopleops/resources.mjs';
function run(){
 let n=0;const a=x=>{if(!x)throw Error("assertion failed");n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 const s=inventoryStart(),e={id:"DEMO-D1",requestId:"DEMO-R1",kind:"water",quantity:15};
 const t=deliver(s,e);
 a(s.items.water.stock===120&&t.items.water.stock===105);
 a(t.requests["DEMO-R1"].delivered===15);
 a(t.deliveries.length===1&&t.deliveries[0].unit==="L");
 no(()=>deliver(t,e));
 no(()=>deliver(t,{...e,id:"DEMO-D2",quantity:26}));
 no(()=>deliver(t,{...e,id:"DEMO-D2",quantity:-1}));
 no(()=>deliver(t,{...e,id:"DEMO-D2",quantity:1.5}));
 no(()=>deliver(t,{...e,id:"DEMO-D2",kind:"food"}));
 no(()=>deliver(t,{...e,id:"DEMO-D2",requestId:"REAL-R1"}));
 const u=deliver(t,{...e,id:"DEMO-D2",quantity:25});
 a(u.requests["DEMO-R1"].delivered===40&&u.items.water.stock===80);
 no(()=>deliver(u,{...e,id:"DEMO-D3",quantity:1}));
 a(JSON.stringify(restoreInventory(u.deliveries))===JSON.stringify(u));
 no(()=>restoreInventory([e,e]));
 return n;
}
console.log(run()+' checks passed');

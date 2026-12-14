import {markerGeometry,projectTreasure,findTreasure} from '../docs/peopleops/treasure-ar.mjs';
function checks(){
 let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 const loc={topLeftCorner:{x:10,y:20},topRightCorner:{x:110,y:20},bottomRightCorner:{x:110,y:120},bottomLeftCorner:{x:10,y:120}};
 const m=markerGeometry(loc);a(m.center.x===60&&m.center.y===70);a(m.size===100);a(m.angle===0);no(()=>markerGeometry({}));no(()=>markerGeometry({...loc,topLeftCorner:{x:NaN,y:0}}));
 const p=projectTreasure(m,0),r=projectTreasure(m,1);a(p.points.length===8&&p.faces.length===6);a(p.points.every(v=>Number.isFinite(v.x)&&Number.isFinite(v.y)));a(p.points[0].x!==r.points[0].x);a(p.faces.every((f,i)=>i===0||f.depth>=p.faces[i-1].depth));no(()=>projectTreasure(m,NaN));
 const v=[{id:"forest",code:"DX-BOSQUE",es:{name:"Bosque",fact:"Carbono"},en:{name:"Forest",fact:"Carbon"}}];a(findTreasure("DX-BOSQUE",v,null).kind==="forest");a(findTreasure("DX-TEST",v,{stations:[{code:"DX-TEST"}]}).kind==="field");a(findTreasure("DX-UNKNOWN",v,null)===null);a(findTreasure("https://test",v,null)===null);return n;
}
console.log(checks()+' AR geometry checks passed');

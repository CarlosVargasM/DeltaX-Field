import {coordinates,validateMission,navigation,validateVisit} from '../docs/peopleops/field-hunt.mjs';
function checks(){
 let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let bad=false;try{f()}catch{bad=true}a(bad)};
 const s={lat:0,lon:0,radius:25,hint:"Demo",code:"DX-TEST"},m={title:"Test",authorized:true,stations:[s]};
 a(validateMission(m).stations.length===1);no(()=>validateMission({...m,authorized:false}));no(()=>validateMission({...m,stations:[s,s]}));no(()=>validateMission({...m,stations:[{...s,lat:91}]}));no(()=>validateMission({...m,stations:[{...s,radius:2}]}));
 a(navigation({lat:0,lon:0,accuracy:5},s).within);a(navigation({lat:0,lon:0,accuracy:30},s).within===false);a(navigation({lat:0,lon:0,accuracy:5},s).bearing===null);
 const east=navigation({lat:0,lon:0,accuracy:5},{...s,lon:.001});a(Math.abs(east.distance-111.2)<.2);a(Math.abs(east.bearing-90)<.01);a(!east.within);
 const north=navigation({lat:0,lon:0,accuracy:5},{...s,lat:.001});a(Math.abs(north.bearing)<.01);
 a(validateVisit(m,0,{lat:0,lon:0,accuracy:5}," dx-test ")===1);no(()=>validateVisit(m,0,{lat:0,lon:0,accuracy:5},"wrong"));no(()=>validateVisit(m,0,{lat:0,lon:.01,accuracy:5},"DX-TEST"));no(()=>validateVisit(m,1,{lat:0,lon:0,accuracy:5},"DX-TEST"));return n;
}
console.log(checks()+' field hunt checks passed');

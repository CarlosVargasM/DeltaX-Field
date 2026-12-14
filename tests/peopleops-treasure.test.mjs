import {stations,startHunt,claim,rankHunts,restoreHunts} from '../docs/peopleops/treasure.mjs';
function checks(){
 let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let bad=false;try{f()}catch{bad=true}a(bad)};
 let s=startHunt("A",1000);a(s.found.length===0);no(()=>startHunt("real name",0));no(()=>claim(s,"DX-AGUA",2000));no(()=>claim(s,"DX-BOSQUE",0));s=claim(s," dx-bosque ",2000);a(s.found.length===1);no(()=>claim(s,"DX-BOSQUE",3000));no(()=>claim(s,"DX-AGUA",1000));s=claim(s,"DX-AGUA",3000);s=claim(s,"DX-VIDA",4000);s=claim(s,"DX-SUELO",5000);a(s.finished===5000);no(()=>claim(s,"DX-SUELO",6000));a(rankHunts([s,startHunt("B",0)])[0].seconds===4);a(restoreHunts([s])[0].found.length===4);no(()=>restoreHunts([s,s]));no(()=>restoreHunts([{...s,finished:0}]));no(()=>restoreHunts([{...s,found:[{id:"soil",time:2000}]}]));return n;
}
console.log(checks()+' treasure checks passed');

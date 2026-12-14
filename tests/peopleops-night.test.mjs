import {normalizeNight,baseStyle,visibleFeature,blockedKinds,expressionFilter,streetFilter,scaleSize} from '../docs/peopleops/night.mjs';
function run(){
 let n=0;const a=x=>{if(!x)throw Error("check "+(n+1));n++};
 a(normalizeNight().intensity===65);a(normalizeNight({intensity:-5,symbol:999}).intensity===15&&normalizeNight({symbol:999}).symbol===180);a(baseStyle("night-red")==="muted-dark");a(baseStyle("toner-dark")==="toner-dark");a(baseStyle("unknown")==="muted-dark");
 const p=normalizeNight({paths:false});a(visibleFeature("road",p)&&!visibleFeature("path",p)&&visibleFeature("clinic",p));a(blockedKinds(p).includes("footway")&&!blockedKinds(p).includes("track"));a(blockedKinds(normalizeNight({roads:false})).includes("track")&&!blockedKinds(normalizeNight({roads:false})).includes("footway"));
 const layer={"source-layer":"streets",filter:["==","kind","road"]};a(streetFilter(layer,normalizeNight())===layer.filter);a(streetFilter({"source-layer":"buildings"},p)===undefined);
 a(JSON.stringify(streetFilter(layer,p)[1])===JSON.stringify(["==",["get","kind"],"road"]));a(streetFilter({"source-layer":"streets"},p)[0]==="!");
 a(scaleSize(12,1.5)===18);a(JSON.stringify(scaleSize(["interpolate",["linear"],["zoom"],5,10,15,20],1.5))===JSON.stringify(["interpolate",["linear"],["zoom"],5,15,15,30]));a(scaleSize(["step",["zoom"],10,14,20],2)[4]===40);a(scaleSize(["get","size"],1.5)===undefined);
 return n;
}
console.log(run()+' checks passed');

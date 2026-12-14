export function markerGeometry(location){
 const pts=["topLeftCorner","topRightCorner","bottomRightCorner","bottomLeftCorner"].map(k=>location?.[k]);
 if(!pts.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)))throw Error("invalid marker");
 const [a,b,c,d]=pts,center={x:pts.reduce((s,p)=>s+p.x,0)/4,y:pts.reduce((s,p)=>s+p.y,0)/4};
 const width=(Math.hypot(b.x-a.x,b.y-a.y)+Math.hypot(c.x-d.x,c.y-d.y))/2;
 const height=(Math.hypot(d.x-a.x,d.y-a.y)+Math.hypot(c.x-b.x,c.y-b.y))/2;
 if(Math.min(width,height)<8)throw Error("marker too small");
 return {center,size:Math.min(width,height),angle:Math.atan2(b.y-a.y,b.x-a.x),corners:pts.map(p=>({x:p.x,y:p.y}))};
}

export function projectTreasure(marker,rotation){
 if(!marker||!Number.isFinite(marker.center?.x)||!Number.isFinite(marker.center?.y)||!Number.isFinite(marker.size)||marker.size<=0||!Number.isFinite(marker.angle)||!Number.isFinite(rotation))throw Error("invalid projection");
 const vertices=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]];
 const cs=Math.cos(rotation),sn=Math.sin(rotation),tilt=.55,ct=Math.cos(tilt),st=Math.sin(tilt),ca=Math.cos(marker.angle),sa=Math.sin(marker.angle);
 const points=vertices.map(([x,y,z])=>{const X=x*cs+z*sn,Z=-x*sn+z*cs,Y=y*ct-Z*st,depth=y*st+Z*ct,perspective=4.5/(4.5-depth),u=X*perspective*marker.size*.31,v=Y*perspective*marker.size*.31;return {x:marker.center.x+u*ca-v*sa,y:marker.center.y+u*sa+v*ca,depth}});
 const faces=[[0,1,2,3],[4,5,6,7],[0,4,7,3],[1,5,6,2],[0,1,5,4],[3,2,6,7]].map((ids,index)=>({ids,index,depth:ids.reduce((s,i)=>s+points[i].depth,0)/4})).sort((a,b)=>a.depth-b.depth);
 return {points,faces};
}

export function findTreasure(code,virtual,field){
 if(typeof code!=="string"||!/^[A-Z0-9-]{4,32}$/.test(code))return null;
 const s=virtual.find(x=>x.code===code);if(s)return {kind:s.id,code,es:s.es.name,en:s.en.name,factEs:s.es.fact,factEn:s.en.fact};
 const f=field?.stations?.find(x=>x.code===code);return f?{kind:"field",code,es:"Estación de terreno",en:"Field checkpoint",factEs:"Confirma el código y tu proximidad en la misión.",factEn:"Confirm the code and your proximity in the mission."}:null;
}

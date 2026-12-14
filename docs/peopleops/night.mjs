export function normalizeNight(input={}){
 const styles=["muted-dark","gray","natural","toner-dark","colorful","night-red"];
 const clamp=(n,min,max,def)=>Number.isFinite(n)?Math.max(min,Math.min(max,n)):def;
 return {style:styles.includes(input.style)?input.style:"muted-dark",intensity:clamp(input.intensity,15,100,65),symbol:clamp(input.symbol,80,180,100),roads:input.roads!==false,paths:input.paths!==false};
}

export function baseStyle(style){return style==="night-red"?"muted-dark":normalizeNight({style}).style}

export function visibleFeature(kind,prefs){return kind==="road"?prefs.roads:kind==="path"?prefs.paths:true}

export function blockedKinds(prefs){
 const kinds=[];
 if(!prefs.roads)kinds.push("motorway","motorway_link","trunk","trunk_link","primary","primary_link","secondary","secondary_link","tertiary","tertiary_link","unclassified","residential","living_street","service","track","road","busway","bus_guideway");
 if(!prefs.paths)kinds.push("path","footway","steps","cycleway","bridleway","pedestrian","corridor");
 return kinds;
}

export function expressionFilter(f){
 if(!Array.isArray(f)||!f.length)return f;
 const [op,k,...rest]=f;
 if(["all","any"].includes(op))return [op,...f.slice(1).map(expressionFilter)];
 if(op==="none")return ["!",["any",...f.slice(1).map(expressionFilter)]];
 if(["==","!=","<",">","<=",">=","in","!in"].includes(op)&&typeof k==="string"){
  const key=k==="$type"?["geometry-type"]:k==="$id"?["id"]:["get",k];
  if(op==="in"||op==="!in"){const x=["in",key,["literal",rest]];return op==="!in"?["!",x]:x}
  return [op,key,rest[0]];
 }
 if(op==="!has")return ["!",["has",k]];
 return f;
}

export function streetFilter(layer,prefs){
 if(!["streets","street_labels","street_polygons","streets_polygons","streets_polygons_labels","street_labels_points"].includes(layer["source-layer"]))return undefined;
 const kinds=blockedKinds(prefs);
 if(!kinds.length)return layer.filter??null;
 const restriction=["!",["in",["get","kind"],["literal",kinds]]];
 return layer.filter?["all",expressionFilter(layer.filter),restriction]:restriction;
}

export function scaleSize(value,ratio){
 if(typeof value==="number")return value*ratio;
 if(!Array.isArray(value))return undefined;
 // Retain legal top-level zoom expressions; scale numerical stop outputs only.
 if(value[0]==="interpolate"&&Array.isArray(value[2])&&value[2][0]==="zoom"&&value.slice(3).every((x,i)=>i%2===0||typeof x==="number"))return value.map((x,i)=>i>=4&&i%2===0?x*ratio:x);
 if(value[0]==="step"&&Array.isArray(value[1])&&value[1][0]==="zoom"&&value.slice(2).every((x,i)=>i%2===1||typeof x==="number"))return value.map((x,i)=>i>=2&&i%2===0?x*ratio:x);
 return undefined;
}

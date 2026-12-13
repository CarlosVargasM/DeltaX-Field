export function buildCommunity(record){
 const id=v=>typeof v==="string"&&/^DEMO-[A-Z0-9-]{1,32}$/.test(v);
 const count=v=>Number.isSafeInteger(v)&&v>=0&&v<=1000000;
 if(!record||record.origin!=="synthetic"||!id(record.id)||!["SV","PE","DO","PA"].includes(record.country))throw Error("synthetic community required");
 if(!count(record.households)||!count(record.people)||record.households>record.people)throw Error("invalid population");
 const needs={};
 for(const category of ["food","water","shelter","health","agriculture"]){
  const n=record.needs?.[category];if(!count(n)||n>record.households)throw Error("invalid household count");
  needs[category]=n;
 }
 return {origin:"synthetic",id:record.id,country:record.country,households:record.households,people:record.people,needs};
}

export function coverage(community,provided){
 const c=buildCommunity(community);
 return Object.fromEntries(Object.entries(c.needs).map(([k,n])=>{
  const p=provided?.[k]??0;
  if(!Number.isSafeInteger(p)||p<0||p>n)throw Error("invalid served count");
  return [k,{reported:n,served:p,remaining:n-p,coverage:n===0?null:100*p/n}];
 }));
}

export function spotXml(site,now){
 if(!site||site.origin!=="synthetic"||!/^DEMO-[A-Z0-9-]{1,32}$/.test(site.id)||!["water","food","shelter","clinic"].includes(site.kind))throw Error("synthetic service site required");
 if(!Number.isFinite(site.lat)||Math.abs(site.lat)>90||!Number.isFinite(site.lon)||Math.abs(site.lon)>180)throw Error("invalid coordinates");
 if(!Number.isSafeInteger(now)||now<0||now>8640000000000000-3600000)throw Error("invalid time");
 const time=new Date(now).toISOString(),stale=new Date(now+3600000).toISOString();
 const label="DEMO "+site.kind+" "+site.id;
 return `<?xml version="1.0" encoding="UTF-8"?><event version="2.0" uid="${site.id}" type="b-m-p-s-m" time="${time}" start="${time}" stale="${stale}" how="h-g-i-g-o"><point lat="${site.lat}" lon="${site.lon}" hae="999999" ce="999999" le="999999"/><detail><contact callsign="${label}"/><remarks>SYNTHETIC DEMO - not an actual service location</remarks><color argb="-16711936"/><usericon iconsetpath="COT_MAPPING_SPOTMAP/b-m-p-s-m/-16711936"/></detail></event>`;
}

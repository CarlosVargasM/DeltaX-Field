import {parseCO2,summarizeCO2} from '../docs/peopleops/sensors.mjs';
function run(){
 let n=0;const a=x=>{if(!x)throw Error("assertion "+n);n++};const no=f=>{let bad=false;try{f()}catch{bad=true}a(bad)};
 const header="timestamp,co2_ppm,co2_mass_kg,source,cooperative_id\n",r="2026-12-14T10:00:00.000Z,800,1,UART 0x86,PRIVATE",s="2026-12-14T09:00:00.000Z,420,,MANUAL,";
 const rows=parseCO2(header+r+"\n"+s);a(rows.length===2);a(rows[0].ppm===420);a(rows[1].ppm===800);a(!("cooperative_id" in rows[1])&&!JSON.stringify(rows).includes("PRIVATE"));a(!("co2_mass_kg" in rows[1]));a(summarizeCO2(rows).mean===610);a(summarizeCO2(rows).last===800);a(summarizeCO2(rows).min===420&&summarizeCO2(rows).max===800);
 no(()=>parseCO2(header+r.replace("800","-1")));no(()=>parseCO2(header+r.replace("800","")));no(()=>parseCO2(header+r.replace("UART 0x86","FAKE")));no(()=>parseCO2(header+r.replace("12-14","02-30")));no(()=>parseCO2("wrong\n"+r));no(()=>summarizeCO2([]));return n;
}
console.log(run()+' checks passed');

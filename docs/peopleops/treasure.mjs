export const stations=[{"id":"forest","x":25,"y":25,"code":"DX-BOSQUE","es":{"name":"Bosque","hint":"Busca el lugar donde los árboles almacenan carbono.","fact":"Los árboles almacenan carbono en su biomasa."},"en":{"name":"Forest","hint":"Find where trees store carbon.","fact":"Trees store carbon in their biomass."}},{"id":"water","x":75,"y":35,"code":"DX-AGUA","es":{"name":"Agua","hint":"Busca el recurso indispensable para la vida.","fact":"La vegetación ayuda a regular el ciclo del agua."},"en":{"name":"Water","hint":"Find the resource essential to life.","fact":"Vegetation helps regulate the water cycle."}},{"id":"wildlife","x":62,"y":77,"code":"DX-VIDA","es":{"name":"Biodiversidad","hint":"Encuentra el hábitat que representa la diversidad de especies.","fact":"Los hábitats diversos sostienen distintas especies."},"en":{"name":"Biodiversity","hint":"Find the habitat representing species diversity.","fact":"Diverse habitats support different species."}},{"id":"soil","x":20,"y":70,"code":"DX-SUELO","es":{"name":"Suelo","hint":"Busca la reserva de carbono que está bajo tus pies.","fact":"El suelo también almacena carbono orgánico."},"en":{"name":"Soil","hint":"Find the carbon reservoir beneath your feet.","fact":"Soils also store organic carbon."}}];
export function startHunt(team,now){
 if(!["A","B","C","D"].includes(team)||!Number.isSafeInteger(now)||now<0)throw Error("invalid session");
 return {team,started:now,found:[],finished:null};
}

export function claim(state,code,now){
 if(!state||state.finished!==null||!Number.isSafeInteger(now)||now<state.started||now<(state.found.at(-1)?.time??state.started))throw Error("invalid claim");
 const target=stations[state.found.length];
 if(!target||typeof code!=="string"||code.trim().toUpperCase()!==target.code)throw Error("wrong checkpoint");
 const found=[...state.found,{id:target.id,time:now}];
 return {...state,found,finished:found.length===stations.length?now:null};
}

export function rankHunts(list){
 return list.filter(s=>s.finished!==null).map(s=>({team:s.team,seconds:Math.floor((s.finished-s.started)/1000)})).sort((a,b)=>a.seconds-b.seconds||a.team.localeCompare(b.team));
}

export function restoreHunts(raw){
 if(!Array.isArray(raw)||raw.length>4)throw Error("invalid saved game");
 const seen=new Set();
 return raw.map(s=>{if(!s||seen.has(s.team)||!Array.isArray(s.found)||s.found.length>stations.length)throw Error("invalid saved game");seen.add(s.team);let next=startHunt(s.team,s.started);for(const f of s.found){const target=stations[next.found.length];if(f.id!==target.id)throw Error("invalid checkpoint order");next=claim(next,target.code,f.time)}if(next.finished!==s.finished)throw Error("invalid finish");return next});
}

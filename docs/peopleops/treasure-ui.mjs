import {stations,startHunt,claim,rankHunts,restoreHunts} from './treasure.mjs';
const q=id=>document.getElementById(id),key='deltax-treasure-demo-v1';let sessions=[],message='',storage=true;
try{const raw=localStorage.getItem(key);if(raw)sessions=restoreHunts(JSON.parse(raw))}catch{storage=false}
const T={es:{notice:'Juego virtual de biodiversidad y carbono inspirado en Panamá. Mapa esquemático, no representa el Biomuseo ni indica lugares físicos. No usa GPS ni datos personales.',team:'Equipo',start:'Iniciar / reiniciar equipo',reset:'Borrar resultados locales',idle:'Selecciona un equipo e inicia la misión.',finished:'¡Tesoro encontrado!',progress:'Estaciones completadas',code:'Código de estación (o QR leído externamente)',claim:'Validar código',rank:'Clasificación local por tiempo',empty:'Sin equipos finalistas.',wrong:'Código incorrecto o estación fuera de orden.',saved:'Estación validada.',storage:'No se pudo guardar el progreso.',locked:'Inicia una misión primero.',discover:'Código de demostración:',seconds:'s'},en:{notice:'Virtual biodiversity and carbon game inspired by Panama. Schematic map, not the Biomuseo or actual physical locations. No GPS or personal data.',team:'Team',start:'Start / restart team',reset:'Clear local results',idle:'Select a team and start the mission.',finished:'Treasure found!',progress:'Completed stations',code:'Station code (or externally scanned QR)',claim:'Validate code',rank:'Local time leaderboard',empty:'No finished teams.',wrong:'Incorrect code or out-of-order station.',saved:'Station validated.',storage:'Progress could not be saved.',locked:'Start a mission first.',discover:'Demo code:',seconds:'s'}};
const current=()=>sessions.find(s=>s.team===q('hunt-team').value);
function save(){try{localStorage.setItem(key,JSON.stringify(sessions));storage=true}catch{storage=false}}
function put(s){sessions=sessions.filter(x=>x.team!==s.team).concat(s);save()}
function render(){
 const lang=document.documentElement.lang==='es'?'es':'en',t=T[lang],s=current(),count=s?.found.length??0;
 for(const [id,k] of [['hunt-notice','notice'],['hunt-team-label','team'],['hunt-start','start'],['hunt-reset','reset'],['hunt-code-label','code'],['hunt-claim','claim'],['hunt-rank-title','rank']])q(id).textContent=t[k];
 q('hunt-progress').textContent=!s?t.idle:s.finished!==null?t.finished+' · 4/4':t.progress+': '+count+'/4';
 q('hunt-bar').value=count;q('hunt-hint').textContent=s&&count<stations.length?stations[count][lang].hint:s?.finished!==null&&s?stations.at(-1)[lang].fact:'';
 q('hunt-code').disabled=q('hunt-claim').disabled=!s||s.finished!==null;
 q('hunt-status').textContent=!storage?t.storage:message?t[message]:'';
 const board=q('hunt-board');board.replaceChildren();
 for(const station of stations){const b=document.createElement('button');b.type='button';b.className='hunt-point';b.style.left=station.x+'%';b.style.top=station.y+'%';b.textContent=station[lang].name;b.dataset.station=station.id;if(s?.found.some(f=>f.id===station.id))b.dataset.found='true';b.onclick=()=>{q('hunt-discovery').textContent=!current()?t.locked:t.discover+' '+station.code+' · '+station[lang].fact};board.append(b)}
 const ranks=q('hunt-rank');ranks.replaceChildren();for(const r of rankHunts(sessions)){const li=document.createElement('li');li.textContent=t.team+' '+r.team+' · '+r.seconds+' '+t.seconds;ranks.append(li)}if(!ranks.children.length){const li=document.createElement('li');li.textContent=t.empty;ranks.append(li)}
}
q('hunt-start').onclick=()=>{put(startHunt(q('hunt-team').value,Date.now()));message='';q('hunt-discovery').textContent='';render()};
q('hunt-team').onchange=()=>{message='';q('hunt-discovery').textContent='';q('hunt-code').value='';render()};
q('hunt-reset').onclick=()=>{sessions=[];save();message='';q('hunt-discovery').textContent='';q('hunt-code').value='';render()};
q('hunt-form').onsubmit=e=>{e.preventDefault();try{put(claim(current(),q('hunt-code').value,Date.now()));message='saved';q('hunt-code').value='';q('hunt-discovery').textContent=''}catch{message='wrong'}render()};
document.addEventListener('peopleops-language',()=>{q('hunt-discovery').textContent='';render()});render();

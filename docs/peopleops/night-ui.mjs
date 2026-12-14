import {normalizeNight} from './night.mjs';
const q=id=>document.getElementById(id);
export function nightOptions(){return normalizeNight({style:q('panama-style').value,intensity:q('night-intensity').valueAsNumber,symbol:q('night-symbol').valueAsNumber,roads:q('night-roads').checked,paths:q('night-paths').checked})}
const labels={es:['Operacional oscuro','Monocromático','Territorial','Nocturno de alto contraste','Cartografía detallada','Nocturno rojo'],en:['Dark operations','Monochrome','Natural territory','High-contrast night','Detailed cartography','Red night']};
function render(){
 const p=nightOptions(),es=document.documentElement.lang==='es',l=es?'es':'en';
 document.documentElement.dataset.night=p.style;document.documentElement.style.setProperty('--map-intensity',String(p.intensity/100));
 q('night-title').textContent=es?'Visualización de campo':'Field visibility';
 q('panama-style-label').textContent=es?'Modo cartográfico':'Map mode';
 Array.from(q('panama-style').options).forEach((o,i)=>o.textContent=labels[l][i]);
 q('night-intensity-label').textContent=es?'Intensidad del mapa':'Map intensity';q('night-intensity-value').textContent=p.intensity+'%';
 q('night-symbol-label').textContent=es?'Tamaño de símbolos':'Symbol size';q('night-symbol-value').textContent=p.symbol+'%';
 q('night-roads-label').textContent=es?'Mostrar caminos':'Show roads';q('night-paths-label').textContent=es?'Mostrar senderos':'Show paths';
 q('night-note').textContent=es?'Ajustes de pantalla, no visión infrarroja. Solo se muestran elementos presentes en las capas.':'Display settings, not infrared vision. Only mapped features are shown.';
}
for(const id of ['panama-style','night-intensity','night-symbol','night-roads','night-paths'])q(id).addEventListener(id.includes('intensity')||id.includes('symbol')?'input':'change',()=>{render();document.dispatchEvent(new CustomEvent('peopleops-night',{detail:nightOptions()}))});
document.addEventListener('peopleops-language',render);render();

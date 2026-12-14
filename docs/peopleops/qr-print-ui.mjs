import {stations} from './treasure.mjs';
import {activeFieldMission} from './field-hunt-ui.mjs';
import {encodeQR,qrSvg} from './qr-print.mjs';
const q=id=>document.getElementById(id);let generated=null,status='idle';
const T={es:{title:'Tarjetas QR imprimibles',note:'Genera códigos de estación sin Internet tras la primera carga. Imprime las tarjetas solo para recorridos autorizados. El código es una pista de juego, no una credencial.',source:'Origen de las estaciones',virtual:'Misión virtual · Biodiversidad',field:'Misión de terreno activa',generate:'Generar tarjetas',print:'Imprimir tarjetas',download:'Descargar SVG',idle:'',missing:'Activa una misión de terreno en el editor.',error:'No se pudieron generar las tarjetas.',ready:'Tarjetas generadas.',station:'Estación',virtualTitle:'Biodiversidad y carbono'},en:{title:'Printable QR cards',note:'Generate checkpoint codes offline after first load. Print cards only for authorized routes. The code is a game clue, not a credential.',source:'Checkpoint source',virtual:'Virtual mission · Biodiversity',field:'Active field mission',generate:'Generate cards',print:'Print cards',download:'Download SVG',idle:'',missing:'Activate a field mission in the editor.',error:'Could not generate cards.',ready:'Cards generated.',station:'Checkpoint',virtualTitle:'Biodiversity and carbon'}};
const language=()=>document.documentElement.lang==='es'?'es':'en';
function clear(){generated=null;status='idle';render()}
function render(){
 const lang=language(),t=T[lang];
 for(const [id,k] of [['qr-print-title','title'],['qr-print-note','note'],['qr-print-source-label','source'],['qr-generate','generate'],['qr-print','print']])q(id).textContent=t[k];
 q('qr-print-source').options[0].textContent=t.virtual;q('qr-print-source').options[1].textContent=t.field;
 q('qr-print-status').textContent=t[status];q('qr-print').disabled=!generated;const sheet=q('qr-print-sheet');sheet.replaceChildren();if(!generated)return;
 generated.cards.forEach((item,i)=>{
 const article=document.createElement('article');article.className='qr-print-card';const brand=document.createElement('h3');brand.textContent='DeltaX Treasure Hunt';const title=document.createElement('p');title.textContent=generated.source==='virtual'?t.virtualTitle:generated.title;const label=document.createElement('p');label.textContent=t.station+' '+(i+1)+' / '+generated.cards.length;const code=document.createElement('strong');code.textContent=item.code;
 const img=document.createElement('img');img.alt=t.station+' '+(i+1)+' QR';img.src='data:image/svg+xml,'+encodeURIComponent(item.svg);
 const button=document.createElement('button');button.type='button';button.textContent=t.download;button.onclick=()=>{const url=URL.createObjectURL(new Blob([item.svg],{type:'image/svg+xml'}));const a=document.createElement('a');a.href=url;a.download='DeltaX-'+item.code+'.svg';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
 article.append(brand,title,label,img,code,button);sheet.append(article);
 });
}
q('qr-generate').onclick=()=>{generated=null;try{const source=q('qr-print-source').value,field=source==='field'?activeFieldMission():null;if(source==='field'&&!field){status='missing';render();return}const list=field?field.stations:stations;generated={source,title:field?.title,cards:list.map(s=>({code:s.code,svg:qrSvg(encodeQR(window.qrcode,s.code))}))};status='ready'}catch{status='error'}render()};
q('qr-print-source').onchange=clear;
q('qr-print').onclick=()=>{if(!generated)return;document.body.classList.add('print-qr');try{window.print()}finally{document.body.classList.remove('print-qr')}};
window.addEventListener('afterprint',()=>document.body.classList.remove('print-qr'));
document.addEventListener('peopleops-field-mission',()=>{if(q('qr-print-source').value==='field')clear()});
document.addEventListener('peopleops-language',render);render();

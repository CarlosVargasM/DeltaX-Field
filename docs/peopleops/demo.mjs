import {initialState,applyEvent} from './coordination.mjs';
import {buildCommunity,coverage,spotXml} from './community.mjs';
import {validateDemoHistory} from './offline-geo.mjs';
let lang='es',state=initialState(),sequence=0,history=[],storageOk=false;
const key='deltax-peopleops-synthetic-v1';
function persist(){try{localStorage.setItem(key,JSON.stringify(validateDemoHistory(history)));storageOk=true}catch{storageOk=false}}
function restore(){try{const raw=localStorage.getItem(key);if(!raw)return false;const list=validateDemoHistory(JSON.parse(raw));if(list.length<2)return false;let next=initialState();for(const e of list)next=applyEvent(next,e);state=next;history=list;sequence=list.length;storageOk=true;return true}catch{return false}}

const community=buildCommunity({id:'DEMO-SC2',country:'SV',origin:'synthetic',households:10,people:30,needs:{food:4,water:5,shelter:0,health:1,agriculture:3}});
const served={food:1,water:2,shelter:0,health:0,agriculture:1};
const event=(kind,payload)=>{const e={id:'DEMO-E'+(sequence+1),kind,payload};state=applyEvent(state,e);sequence++;history.push(e);persist()};
function seed(){state=initialState();sequence=0;history=[];event('person',{personId:'DEMO-V1',role:'volunteer'});event('request',{requestId:'DEMO-R1',country:'SV',need:'water',priority:'urgent'})}
if(!restore())seed();
const T={
es:{notice:'Demostración sintética inspirada en San Carlos Dos. No contiene datos reales, ubicaciones de personas ni servicios reales.',title:'Comunidad de prueba · El Salvador',people:'Personas',households:'Familias',volunteers:'Equipo disponible',needs:'Necesidades de familias',method:'Cada categoría es independiente. Una familia puede aparecer en varias; no sumar los conteos.',columns:['Necesidad','Familias','Atendidas','Pendientes','Cobertura'],food:'Alimentos',water:'Agua',shelter:'Refugio',health:'Salud',agriculture:'Agricultura',requests:'Coordinación de asistencia',urgent:'Prioridad alta',open:'Abierta',assigned:'Asignada',completed:'Cerrada',assign:'Asignar voluntario',release:'Liberar',complete:'Cerrar',cot:'Intercambio CoT',cotNotice:'Marcador sintético de servicio en 0°, 0°; no se envía por red ni representa una ubicación de San Carlos Dos.',export:'Generar y descargar CoT'},
en:{notice:'Synthetic demonstration inspired by San Carlos Dos. No real data, personal locations or actual services.',title:'Demo community · El Salvador',people:'People',households:'Households',volunteers:'Available team',needs:'Household needs',method:'Categories overlap. Do not add their household counts.',columns:['Need','Households','Served','Remaining','Coverage'],food:'Food',water:'Water',shelter:'Shelter',health:'Health',agriculture:'Agriculture',requests:'Assistance coordination',urgent:'High priority',open:'Open',assigned:'Assigned',completed:'Closed',assign:'Assign volunteer',release:'Release',complete:'Close',cot:'CoT exchange',cotNotice:'Synthetic service marker at 0°, 0°; no network transmission and no actual San Carlos Dos location.',export:'Generate and download CoT'}};
const q=id=>document.getElementById(id),set=(id,value)=>q(id).textContent=value;
function render(){const t=T[lang];document.documentElement.lang=lang;set('language',lang==='es'?'EN':'ES');for(const [id,key] of [['notice','notice'],['title','title'],['needs-title','needs'],['method','method'],['requests-title','requests'],['cot-title','cot'],['cot-notice','cotNotice'],['export','export']])set(id,t[key]);
 q('stats').replaceChildren();for(const [label,value] of [[t.people,community.people],[t.households,community.households],[t.volunteers,Object.values(state.people).filter(p=>p.available).length]]){let box=document.createElement('div');box.className='stat';let s=document.createElement('strong');s.textContent=value;box.append(s,document.createTextNode(label));q('stats').append(box)}
 q('columns').replaceChildren();for(const label of t.columns){let th=document.createElement('th');th.textContent=label;q('columns').append(th)}
 q('needs').replaceChildren();for(const [k,r] of Object.entries(coverage(community,served))){let tr=document.createElement('tr');for(const v of [t[k],r.reported,r.served,r.remaining,r.coverage===null?'—':Math.round(r.coverage)+'%']){let td=document.createElement('td');td.textContent=v;tr.append(td)}q('needs').append(tr)}
 q('requests').replaceChildren();for(const [id,r] of Object.entries(state.requests)){let box=document.createElement('div');box.className='request';let p=document.createElement('p');p.textContent=id+' · '+t[r.need]+' · '+t[r.priority]+' · '+t[r.status];box.append(p);for(const k of r.status==='open'?['assign']:r.status==='assigned'?['release','complete']:[]){let btn=document.createElement('button');btn.textContent=t[k];btn.onclick=()=>{event(k,{requestId:id,personId:'DEMO-V1'});render()};box.append(btn)}q('requests').append(box)}
 set('offline-title',lang==='es'?'Operación sin conexión':'Offline operation');
 set('offline-status',storageOk?(lang==='es'?'Eventos de demostración guardados localmente. Sin sincronización remota.':'Demo events stored locally. No remote sync.'):(lang==='es'?'Almacenamiento local no disponible.':'Local storage unavailable.'));
 set('reset-demo',lang==='es'?'Reiniciar demostración':'Reset demo');q('reset-demo').onclick=()=>{seed();render()};
 document.dispatchEvent(new Event('peopleops-language'));
 q('language').onclick=()=>{lang=lang==='es'?'en':'es';render()};
 q('export').onclick=()=>{const xml=spotXml({id:'DEMO-S1',kind:'water',origin:'synthetic',lat:0,lon:0},Date.now());set('xml',xml);const url=URL.createObjectURL(new Blob([xml],{type:'application/xml'}));const a=document.createElement('a');a.href=url;a.download='DEMO-service.cot';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};
}
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
 render();

const q=id=>document.getElementById(id);
const base='https://tiles.versatiles.org/assets/';
const styles=['muted-dark','gray','natural','toner-dark','colorful'];
const center=[-79.5199,8.9833];
const labels={es:['Operacional oscuro','Monocromático','Territorial','Alto contraste','Cartografía detallada'],en:['Dark operations','Monochrome','Natural territory','High contrast','Detailed cartography']};
let visible=false,map=null,loading=null,generation=0,status='idle';
const messages={es:{idle:'',loading:'Cargando mapa vectorial…',ready:'Mapa vectorial activo.',error:'No se pudo cargar completamente el mapa. Comprueba la conexión y vuelve a abrirlo.'},en:{idle:'',loading:'Loading vector map…',ready:'Vector map active.',error:'Map did not load completely. Check your connection and reopen it.'}};
function render(){
 const lang=document.documentElement.lang==='es'?'es':'en',es=lang==='es';
 q('panama-title').textContent=es?'Panamá · cartografía operacional':'Panama · operational map';
 q('panama-note').textContent=es?'Datos de OpenStreetMap, representación vectorial independiente. Solo demostración de Panamá. Requiere Internet; no incluye posiciones de personas.':'OpenStreetMap data, independently styled vector map. Panama demo only. Internet required; no personal locations.';
 q('panama-map-toggle').textContent=es?(visible?'Ocultar mapa':'Abrir mapa de Panamá'):(visible?'Hide map':'Open Panama map');
 q('panama-map-toggle').setAttribute('aria-expanded',String(visible));
 q('panama-style-label').textContent=es?'Estilo cartográfico':'Map style';
 q('panama-reset').textContent=es?'Centrar Panamá':'Center Panama';
 q('panama-reset').disabled=!map;
 q('panama-status').textContent=messages[lang][status];
 Array.from(q('panama-style').options).forEach((opt,i)=>opt.textContent=labels[lang][i]);
}
function loadLibrary(){
 if(loading)return loading;
 loading=new Promise((resolve,reject)=>{
  const link=document.createElement('link');link.rel='stylesheet';link.href=base+'lib/maplibre-gl/maplibre-gl.css';
  const script=document.createElement('script');script.src=base+'lib/maplibre-gl/maplibre-gl.js';
  let js=false,css=false,done=false;
  const finish=()=>{if(js&&css&&!done){done=true;clearTimeout(timer);resolve(window.maplibregl)}};
  const fail=()=>{if(done)return;done=true;clearTimeout(timer);script.remove();link.remove();reject(Error('MapLibre load failed'))};
  const timer=setTimeout(fail,20000);
  script.onload=()=>{js=!!window.maplibregl;if(!js)fail();else finish()};link.onload=()=>{css=true;finish()};script.onerror=fail;link.onerror=fail;
  document.head.append(link,script);
 }).catch(e=>{loading=null;throw e});
 return loading;
}
function styleUrl(){const key=q('panama-style').value;return base+'styles/'+(styles.includes(key)?key:styles[0])+'/style.json'}
async function openMap(){
 const ticket=++generation;status='loading';render();
 try{
  const lib=await loadLibrary();if(!visible||ticket!==generation)return;
  map=new lib.Map({container:'panama-map',style:styleUrl(),center,zoom:12.4,minZoom:7,maxZoom:19,maxBounds:[[-83.1,7],[-77.1,10]],attributionControl:true});
  map.addControl(new lib.NavigationControl(),'top-right');
  map.on('load',()=>{status='ready';render()});
  map.on('style.load',()=>{status='ready';render()});
  map.on('error',()=>{status='error';render()});
  render();
 }catch(e){if(visible&&ticket===generation){status='error';render()}}
}
q('panama-map-toggle').onclick=()=>{
 visible=!visible;q('panama-controls').hidden=!visible;
 if(visible)openMap();else{generation++;if(map){map.remove();map=null}status='idle';render()}
};
q('panama-style').onchange=()=>{if(map){status='loading';render();try{map.setStyle(styleUrl())}catch{status='error';render()}}};
q('panama-reset').onclick=()=>{if(map)map.jumpTo({center,zoom:12.4,bearing:0,pitch:0})};
document.addEventListener('peopleops-language',render);render();

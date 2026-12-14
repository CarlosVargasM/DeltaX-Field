import {baseStyle,streetFilter,scaleSize} from './night.mjs';
import {nightOptions} from './night-ui.mjs';
const q=id=>document.getElementById(id);
const base='https://tiles.versatiles.org/assets/';

const center=[-79.5199,8.9833];
let visible=false,map=null,loading=null,generation=0,status='idle',originalLayers=[],activeStyle=null;
const messages={es:{idle:'',loading:'Cargando mapa vectorial…',ready:'Mapa vectorial activo.',error:'No se pudo cargar completamente el mapa. Comprueba la conexión y vuelve a abrirlo.'},en:{idle:'',loading:'Loading vector map…',ready:'Vector map active.',error:'Map did not load completely. Check your connection and reopen it.'}};
function render(){
 const lang=document.documentElement.lang==='es'?'es':'en',es=lang==='es';
 q('panama-title').textContent=es?'Panamá · cartografía operacional':'Panama · operational map';
 q('panama-note').textContent=es?'Datos de OpenStreetMap, representación vectorial independiente. Solo demostración de Panamá. Requiere Internet; no incluye posiciones de personas.':'OpenStreetMap data, independently styled vector map. Panama demo only. Internet required; no personal locations.';
 q('panama-map-toggle').textContent=es?(visible?'Ocultar mapa':'Abrir mapa de Panamá'):(visible?'Hide map':'Open Panama map');
 q('panama-map-toggle').setAttribute('aria-expanded',String(visible));
 q('panama-reset').textContent=es?'Centrar Panamá':'Center Panama';
 q('panama-reset').disabled=!map;
 q('panama-status').textContent=messages[lang][status];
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
function styleUrl(){return base+'styles/'+baseStyle(nightOptions().style)+'/style.json'}
function applyVisibility(){
 if(!map||!originalLayers.length)return;
 const p=nightOptions();
 try{
 for(const layer of originalLayers){
  if(!map.getLayer(layer.id))continue;
  const filter=streetFilter(layer,p);if(filter!==undefined)map.setFilter(layer.id,filter);
  if(layer.type==='symbol'){
   for(const key of ['icon-size','text-size']){
    const initial=layer.layout?.[key]??(key==='icon-size'?1:16);
    const size=scaleSize(initial,p.symbol/100);if(size!==undefined)map.setLayoutProperty(layer.id,key,size);
   }
  }
 }
 }catch(e){status='error';render()}
}
function onStyleReady(){if(!map)return;originalLayers=map.getStyle().layers||[];status='ready';applyVisibility();render()}

async function openMap(){
 const ticket=++generation;status='loading';render();
 try{
  const lib=await loadLibrary();if(!visible||ticket!==generation)return;
  activeStyle=styleUrl();originalLayers=[];
  map=new lib.Map({container:'panama-map',style:activeStyle,center,zoom:12.4,minZoom:7,maxZoom:19,maxBounds:[[-83.1,7],[-77.1,10]],attributionControl:true});
  map.addControl(new lib.NavigationControl(),'top-right');
  map.on('style.load',onStyleReady);
  map.on('load',()=>{if(!originalLayers.length)onStyleReady()});
  map.on('error',()=>{status='error';render()});
  render();
 }catch(e){if(visible&&ticket===generation){status='error';render()}}
}
q('panama-map-toggle').onclick=()=>{
 visible=!visible;q('panama-controls').hidden=!visible;
 if(visible)openMap();else{generation++;if(map){map.remove();map=null}originalLayers=[];activeStyle=null;status='idle';render()}
};
document.addEventListener('peopleops-night',()=>{if(!map)return;const next=styleUrl();if(next!==activeStyle){activeStyle=next;originalLayers=[];status='loading';render();try{map.setStyle(next)}catch{status='error';render()}}else applyVisibility()});
q('panama-reset').onclick=()=>{if(map)map.jumpTo({center,zoom:12.4,bearing:0,pitch:0})};
document.addEventListener('peopleops-language',render);render();

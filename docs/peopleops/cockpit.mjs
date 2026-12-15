const q=id=>document.getElementById(id);
const views=[
 ['cfd','ATMÓSFERA / AGUA','ATMOSPHERE / WATER',['cfd-engine']],
 ['environment','SATÉLITES','SATELLITES',['env-engine']],
 ['map','MAPA','MAP',['panama-demo','night-controls']],
 ['twin','GEMELO 3D','3D TWIN',['twin-engine','georef-engine']],
 ['ar','REALIDAD AUMENTADA','AUGMENTED REALITY',['territorial-ar-engine','spatial-engine']],
 ['gaussian','GAUSSIAN','GAUSSIAN',['gaussian-engine']],
 ['vision','SEMÁNTICA','SEMANTICS',['vision-engine']],
 ['co2','CO₂','CO₂',['sensors']],
 ['operations','OPERACIONES','OPERATIONS',[]]
];
const lookup=Object.fromEntries(views.flatMap(([key,,,ids])=>ids.map(id=>[id,key])));
let active='cfd',panes=new Map(),nav,info,site,drawer,workspace;
function el(tag,id){const e=document.createElement(tag);if(id)e.id=id;return e}
function openView(key){if(!panes.has(key))return;active=key;for(const [k,p] of panes){p.hidden=k!==key}for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.view===key));workspace.scrollTop=0;const map=q('panama-map');if(key==='map'&&map)window.dispatchEvent(new Event('resize'));document.documentElement.dataset.activeView=key}
function label(){const es=document.documentElement.lang==='es';for(const [key,a,b] of views)nav.querySelector('[data-view="'+key+'"]').textContent=es?a:b;q('cockpit-info-title').textContent=es?'ESTADO / PROCEDENCIA':'STATUS / PROVENANCE';q('cockpit-drawer').textContent=es?'Datos / archivos':'Data / files';q('cockpit-note').textContent=es?'Vista local · resultados CFD simulados · pruebas de campo pendientes':'Local view · simulated CFD results · field checks pending';}
if(location.hash!=='#lab'){
 const main=document.querySelector('main'),header=main.querySelector('header'),pa=q('pa-demo');document.body.classList.add('cockpit');
 const original=[...main.children].filter(n=>n!==header&&n!==pa&&n.tagName!=='DIALOG');
 const shell=el('div','cockpit-shell'),left=el('aside','cockpit-left'),center=el('div','cockpit-center');info=el('aside','cockpit-info');nav=el('nav','cockpit-nav');nav.setAttribute('aria-label','DeltaX modules');workspace=el('div','cockpit-workspace');site=el('div','cockpit-site');drawer=el('div','cockpit-files');const title=el('h2','cockpit-info-title'),note=el('p','cockpit-note');
 const toggle=el('button','cockpit-drawer');toggle.type='button';toggle.setAttribute('aria-expanded','false');toggle.onclick=()=>{const show=!left.classList.contains('files-open');left.classList.toggle('files-open',show);toggle.setAttribute('aria-expanded',String(show))};
 site.append(q('pa-demo-site-label'),q('pa-demo-site'),toggle);for(const id of ['pa-demo-cfd-label','pa-demo-cfd','pa-demo-env-label','pa-demo-env','pa-demo-openEnv','pa-demo-openCFD','pa-demo-openTwin','pa-demo-openAR'])drawer.append(q(id));left.append(pa.querySelector('h2'),site,drawer);
 info.append(title,q('pa-demo-source'),q('pa-demo-status'),q('pa-demo-checks'),q('pa-demo-archive'),q('pa-demo-note'),note);
 pa.remove();
 for(const [key,,,ids] of views){const b=el('button');b.type='button';b.dataset.view=key;b.onclick=()=>openView(key);nav.append(b);const p=el('div','cockpit-'+key);p.className='cockpit-pane';p.hidden=true;panes.set(key,p);workspace.append(p);for(const id of ids)p.append(q(id))}
 const op=panes.get('operations');for(const n of original)if(n.parentNode===main)op.append(n);
 // The QR modal stays outside hidden workspaces. The WebXR overlay remains inside its own active pane.
 const qr=q('qr-dialog');if(qr)main.append(qr);
 center.append(nav,workspace);shell.append(left,center,info);header.after(shell);
 // Preserve the original controls and renderers; put canvases first and controls in a compact grid.
 for(const [id,canvasId,prefix] of [['cfd-engine','cfd-canvas','cfd'],['env-engine','env-canvas','env']]){
  const section=q(id),canvas=q(canvasId),heading=section.querySelector('h2'),controls=el('div');controls.className='cockpit-controls';
  const visual=el('div');visual.className='cockpit-visual';const details=el('div');details.className='cockpit-visual-meta';
  for(const n of [...section.children]){if(n===heading||n===canvas)continue;if(n.id===prefix+'-status'||n.id===prefix+'-summary')details.append(n);else controls.append(n)}
  visual.append(canvas);section.replaceChildren(heading,visual,details,controls);section.classList.add('cockpit-visual-section');
 }
 document.addEventListener('peopleops-open-view',e=>{const key=lookup[e.detail]||e.detail;openView(key)});
 document.addEventListener('peopleops-language',label);label();openView(active);
 import('./panama-accepted-ui.mjs').then(m=>m.activateAcceptedPanama()).catch(e=>console.warn('Accepted Panama viewer unavailable',e.message));
}

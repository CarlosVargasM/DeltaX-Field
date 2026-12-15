// Mount the unmodified upstream renderer only when the atomic manifest exists.
export async function activateAcceptedPanama(){
 const response=await fetch(new URL('./accepted-panama/manifest.json',import.meta.url),{cache:'no-store'});
 if(!response.ok)return false;
 const m=await response.json(),ids=['PA-BIOMUSEO-01','PA-PNM-01','PA-ANCON-01'];
 if(m.schema!=='deltax-panama-native-cfd-v1'||m.sites?.length!==3||!ids.every(id=>m.sites.some(s=>s.id===id&&s.viewer===id+'.html'&&s.dx_m===10&&s.dz_m>0&&/^[0-9a-f]{64}$/.test(s.sha256))))throw Error('Invalid accepted CFD manifest');
 const shell=document.getElementById('cockpit-shell');if(!shell)return false;
 const panel=document.createElement('section');panel.id='accepted-panama';panel.setAttribute('aria-label','Panamá / inteligencia territorial');
 const nav=document.createElement('nav');nav.setAttribute('aria-label','Territorios');
 const frame=document.createElement('iframe');frame.title='Visualización CFD original';frame.allow='fullscreen';frame.setAttribute('sandbox','allow-scripts allow-same-origin allow-downloads');
 const facts=document.createElement('aside');facts.setAttribute('aria-label','Indicadores');
 const num=(v,k=1,d=2)=>typeof v==='number'&&Number.isFinite(v)?(v*k).toFixed(d):'—';
 function open(id){const s=m.sites.find(x=>x.id===id),w=s.weather||{};for(const b of nav.children)b.setAttribute('aria-pressed',String(b.dataset.id===id));frame.src=new URL('./accepted-panama/'+s.viewer+'?sha='+s.sha256,import.meta.url).href;
  facts.replaceChildren();const h=document.createElement('h2');h.textContent=s.name;facts.append(h);
  const items=[['Viento ERA5',Number.isFinite(w.u_component_of_wind_10m)&&Number.isFinite(w.v_component_of_wind_10m)?Math.hypot(w.u_component_of_wind_10m,w.v_component_of_wind_10m).toFixed(2)+' m/s':'—'],['Temperatura ERA5',Number.isFinite(w.temperature_2m)?(w.temperature_2m-273.15).toFixed(1)+' °C':'—'],['Precipitación ERA5',num(w.total_precipitation_hourly,1000)+' mm/h'],['Humedad suelo',num(w.volumetric_soil_water_layer_1,100)+' %'],['Relieve DEM',num(s.relief?.relief_m)+' m'],['Malla CFD',s.dx_m+' × '+s.dx_m+' × '+s.dz_m+' m']];
  for(const [label,value] of items){const d=document.createElement('div'),a=document.createElement('small'),b=document.createElement('strong');a.textContent=label;b.textContent=value;d.append(a,b);facts.append(d)}
  const p=document.createElement('p');p.textContent=(Number.isFinite(w.stamp_ms)?new Date(w.stamp_ms).toISOString().slice(0,16).replace('T',' ')+' UTC · ':'')+(s.weather_is_local?'ERA5 local':'ERA5 celda cercana')+' · simulación no validada físicamente';facts.append(p)
 }
 for(const id of ids){const s=m.sites.find(x=>x.id===id),b=document.createElement('button');b.type='button';b.dataset.id=id;b.textContent=s.name;b.onclick=()=>open(id);nav.append(b)}
 panel.append(nav,frame,facts);shell.hidden=true;document.querySelector('main').append(panel);open(ids[0]);return true
}

const q=id=>document.getElementById(id);
const url='https://www.openstreetmap.org/export/embed.html?bbox=-79.60%2C8.91%2C-79.45%2C9.06&layer=mapnik';
let visible=false;
function render(){
 const es=document.documentElement.lang==='es';
 q('panama-title').textContent=es?'Panamá · mapa de demostración':'Panama · demonstration map';
 q('panama-note').textContent=es?'Cartografía en línea de Ciudad de Panamá. Exclusiva de la demostración panameña. No incluye ubicaciones de personas ni conecta con los datos sintéticos de El Salvador. Requiere Internet.':'Online map of Panama City. For the Panama demonstration only. No personal locations or connection to the synthetic El Salvador data. Internet required.';
 q('panama-map-toggle').textContent=es?(visible?'Ocultar mapa':'Abrir mapa de Panamá'):(visible?'Hide map':'Open Panama map');
 q('panama-map-toggle').setAttribute('aria-expanded',String(visible));
}
q('panama-map-toggle').onclick=()=>{
 visible=!visible;
 const host=q('panama-map');host.hidden=!visible;host.replaceChildren();
 if(visible){const frame=document.createElement('iframe');frame.title='OpenStreetMap — Panama City';frame.src=url;frame.loading='lazy';frame.referrerPolicy='strict-origin-when-cross-origin';host.append(frame)}
 render();
};
document.addEventListener('peopleops-language',render);render();

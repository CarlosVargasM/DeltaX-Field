const q=id=>document.getElementById(id);let lang="es";
const palettes=[["#0c141c","Fondo","Background"],["#111e28","Panel","Panel"],["#0b1519","Visor","Viewer"],["#17232d","Superficie flotante","Floating surface"],["#e4eef3","Texto","Text"],["#ffb44c","Títulos / selección","Headings / selection"],["#b5e5e0","Indicador","Metric"],["#9de8eb","Estado","Status"],["#263b4b","Botón","Button"],["#81b0bc","Borde de botón","Button border"],["#34485a","Divisor","Divider"],["#8edce6","Enlace","Link"]];
function renderColors(){const rows=palettes.map(([color,es,en])=>{const r=document.createElement("tr");const a=document.createElement("td");const sw=document.createElement("span");sw.style.cssText="display:block;width:40px;height:20px;border:1px solid #81b0bc;background:"+color;a.append(sw);const b=document.createElement("td");b.textContent=color.toUpperCase();const c=document.createElement("td");c.textContent=lang==="es"?es:en;r.append(a,b,c);return r});q("swatches").replaceChildren(...rows)}
function renderLanguage(){document.documentElement.lang=lang;for(const el of document.querySelectorAll("[data-es][data-en]"))el.textContent=el.dataset[lang];q("lang").textContent=lang==="es"?"EN":"ES";q("action-state").textContent="";renderColors()}
q("lang").onclick=()=>{lang=lang==="es"?"en":"es";renderLanguage()};
document.querySelectorAll("[data-view]").forEach(b=>b.onclick=()=>{for(const item of document.querySelectorAll("[data-view]"))item.setAttribute("aria-pressed",String(item===b));for(const pane of document.querySelectorAll("[data-pane]"))pane.hidden=pane.dataset.pane!==b.dataset.view});
q("drawer").onclick=()=>{const visible=q("left").classList.toggle("dx-files-open");q("drawer").setAttribute("aria-expanded",String(visible))};
q("variant").onchange=()=>document.body.classList.toggle("dx-touch",q("variant").selectedIndex===1);
q("variant").selectedIndex=0;
q("action").onclick=()=>q("action-state").textContent=lang==="es"?"Acción de muestra ejecutada; sin afectar datos.":"Sample action completed; no data affected.";
q("demo-range").oninput=()=>q("range-value").textContent=q("demo-range").value+"%";
q("open-dialog").onclick=()=>q("dialog").showModal();
q("close-dialog").onclick=()=>q("dialog").close();
renderLanguage();

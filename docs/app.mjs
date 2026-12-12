import { exportObservations, validateObservation } from './engine.mjs';

const copy = {
  es: {
    territories:'TERRITORIOS', territoryTitle:'Referencia territorial declarada',region:'Región',municipality:'Municipio',district:'Distrito',canton:'Cantón',community:'Comunidad',parcel:'Parcela',nativeId:'Código oficial (si consta)',territoryHelp:'Referencia opcional, sin verificación de límites; solo en exportación sensible.',title: 'Observaciones de campo', intro: 'Registra y exporta observaciones desde este dispositivo.',
    privacy: 'Los registros se mantienen en esta pestaña. Exporta antes de cerrarla.',
    capture: 'Nueva observación', producer: 'Identificador del productor', crop: 'Cultivo',
    latitude: 'Latitud', longitude: 'Longitud', date: 'Fecha y hora de observación',
    dateHelp: 'Incluye segundos y zona horaria (Z o ±HH:MM).', save: 'Agregar observación', demo: 'Agregar demo',
    records: 'Registros de esta sesión', filter: 'Origen', all: 'Todos', local: 'Captura local',
    demoKind: 'Demo sintética', export: 'Exportar JSON', fullExport: 'Exportar con datos sensibles',
    exportHelp: 'La exportación predeterminada excluye el identificador, las coordenadas y las referencias territoriales. Se aplica el filtro de origen.',
    empty: 'No hay observaciones para este filtro.', count: n => `${n} registros visibles`,
    saved: 'Observación agregada.', invalid: 'Revisa los campos marcados.', required: 'Completa este campo.',
    invalidField: 'Introduce un valor válido para este campo.',
    hidden: 'Identificador y coordenadas ocultos.', manual: 'Método: ingreso manual. Confianza: no evaluada.',
    synthetic: 'Método: datos sintéticos. Confianza: no aplica.',
    confirm: 'El archivo incluirá identificadores, coordenadas y referencias territoriales. ¿Descargarlo en este dispositivo?',
    exported: 'Exportación generada.',
  },
  en: {
    territories:'TERRITORIES',territoryTitle:'Declared territorial reference',region:'Region',municipality:'Municipality',district:'District',canton:'Canton',community:'Community',parcel:'Parcel',nativeId:'Official code (if known)',territoryHelp:'Optional reference, boundaries not verified; included only in sensitive export.',title: 'Field observations', intro: 'Record and export observations from this device.',
    privacy: 'Records stay in this tab. Export before closing it.',
    capture: 'New observation', producer: 'Producer ID', crop: 'Crop', latitude: 'Latitude', longitude: 'Longitude',
    date: 'Observation date and time', dateHelp: 'Include seconds and a time zone (Z or ±HH:MM).',
    save: 'Add observation', demo: 'Add demo', records: 'Session records', filter: 'Source', all: 'All',
    local: 'Local capture', demoKind: 'Synthetic demo', export: 'Export JSON',
    fullExport: 'Export with sensitive data',
    exportHelp: 'The default export excludes producer IDs, coordinates and territorial references. The source filter applies.',
    empty: 'No observations match this filter.', count: n => `${n} visible records`,
    saved: 'Observation added.', invalid: 'Review the marked fields.', required: 'Enter a value.',
    invalidField: 'Enter a valid value for this field.',
    hidden: 'Producer ID and coordinates hidden.', manual: 'Method: manual entry. Confidence: not assessed.',
    synthetic: 'Method: synthetic data. Confidence: not applicable.',
    confirm: 'This file will include producer IDs, coordinates and territorial references. Download it to this device?',
    exported: 'Export ready.',
  },
};

const $ = id => document.getElementById(id);
const form = $('capture');
const territoryFields=['country_iso3','region','municipality','district','canton','community','parcel','native_id'];
const fields = ['producer_id', 'crop', 'latitude', 'longitude', 'observed_at'];
const entries = [];
const names={SLV:'El Salvador',PER:'Perú',DOM:'República Dominicana',PAN:'Panamá'};
function countryButtons(){for(const [iso,name] of Object.entries(names)){const b=document.createElement('button');b.type='button';b.textContent=name;b.dataset.iso=iso;b.setAttribute('aria-pressed','false');b.onclick=()=>{$('country_iso3').value=iso;for(const x of $('country-buttons').children)x.setAttribute('aria-pressed',String(x===b))};$('country-buttons').append(b)}}
countryButtons();
let language = 'es';
let errors = {};
let status = '';
const words = () => copy[language];
const filtered = () => entries.filter(entry => $('filter').value === 'all' || entry.kind === $('filter').value);

function render() {
  const t = words();
  document.documentElement.lang = language;
  for (const element of document.querySelectorAll('[data-text]')) {
    element.textContent = t[element.dataset.text];
  }
  $('language').textContent = language === 'es' ? 'English' : 'Español';
  $('language').lang = language === 'es' ? 'en' : 'es';
  $('latitude').placeholder = language === 'es' ? '−90 a 90' : '−90 to 90';
  $('longitude').placeholder = language === 'es' ? '−180 a 180' : '−180 to 180';
  for (const field of fields) {
    $(field).setAttribute('aria-invalid', Boolean(errors[field]));
    $(`${field}-error`).textContent = errors[field] ? t[errors[field] === "required" ? "required" : "invalidField"] : '';
  }
  const visible = filtered();
  $('count').textContent = t.count(visible.length);
  $('records').replaceChildren();
  if (!visible.length) $('records').textContent = t.empty;
  for (const {kind, observation} of [...visible].reverse()) {
    const article = document.createElement('article');
    const heading = document.createElement('h3');
    heading.textContent = observation.crop;
    const time = document.createElement('time');
    time.dateTime = observation.observed_at;
    time.textContent = observation.observed_at;
    const source = document.createElement('p');
    source.className = 'record-meta';
    source.textContent = kind === 'demo' ? `${t.demoKind} · ${t.synthetic}` : `${t.local} · ${t.manual}`;
    const privacy = document.createElement('p');
    privacy.className = 'record-meta';
    privacy.textContent = t.hidden;
    article.append(heading, time, source, privacy);
    $('records').append(article);
  }
  $('export').disabled = $('full-export').disabled = visible.length === 0;
  $('status').textContent = status ? t[status] : '';
}

function decimal(value) {
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  return /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/.test(trimmed)
    ? Number(trimmed.replace(',', '.')) : NaN;
}

function add(kind, observation) {
  entries.push({kind, observation});
  if ($('filter').value !== 'all' && $('filter').value !== kind) $('filter').value = kind;
  status = 'saved';
  render();
}

form.addEventListener('submit', event => {
  event.preventDefault();
  const observation = Object.fromEntries(fields.map(field => [field, $(field).value.trim()]));
  observation.latitude = decimal(observation.latitude);
  observation.longitude = decimal(observation.longitude);
  const territorial=Object.fromEntries(territoryFields.map(k=>[k,$(k).value.trim()]).filter(([,v])=>v));if(Object.keys(territorial).length)observation.territory={...territorial,status:'declared_unverified'};
  errors = validateObservation(observation);
  const firstError = fields.find(field => errors[field]);
  if(errors.territory){status='invalid';render();$('country-buttons').firstElementChild.focus();return;}
  if (firstError) {
    status = 'invalid';
    render();
    $(firstError).focus();
    return;
  }
  form.reset();for(const b of $('country-buttons').children)b.setAttribute('aria-pressed','false');
  add('local', observation);
});

$('demo').addEventListener('click', () => add('demo', {
  producer_id: 'demo-01', crop: 'Quinoa', latitude: 0, longitude: 0,
  observed_at: '2026-01-15T12:00:00Z',
}));
$('filter').addEventListener('change', render);
$('language').addEventListener('click', () => {
  language = language === 'es' ? 'en' : 'es';
  render();
});

function download(includeSensitive) {
  if (includeSensitive && !window.confirm(words().confirm)) return;
  const json = exportObservations(filtered(), {includeSensitive});
  const url = URL.createObjectURL(new Blob([json], {type: 'application/json'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'deltax-field.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status = 'exported';
  render();
}

$('export').addEventListener('click', () => download(false));
$('full-export').addEventListener('click', () => download(true));
render();

if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(() => {});
}

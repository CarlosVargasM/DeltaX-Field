import {validateCFD} from './spatial-cfd.mjs';
export const SITES=Object.freeze([
 Object.freeze({id:'PA-BIOMUSEO-01',name:'Biomuseo y Parque',artifact:'CFD-numeric-PA-BIOMUSEO-01'}),
 Object.freeze({id:'PA-PNM-01',name:'Parque Natural Metropolitano',artifact:'CFD-numeric-PA-PNM-01'}),
 Object.freeze({id:'PA-ANCON-01',name:'Cerro Ancón',artifact:'CFD-numeric-PA-ANCON-01'})
]);
export const ARCHIVE_RUN='https://github.com/CarlosVargasM/DeltaX-EarthEngine/actions/runs/49564719013';
export function siteById(id){const s=SITES.find(s=>s.id===id);if(!s)throw Error('Unsupported Panama territory');return s}
export function siteCFD(id,raw){siteById(id);const d=validateCFD(raw);if(d.scenario_kind!=='territorial_input'||d.scenario_id!==id)throw Error('Simulation belongs to another site or controlled test');return d}
export function siteEnvironment(id,raw){siteById(id);if(raw?.type!=='FeatureCollection'||raw.deltax?.schema!=='deltax-environment-v1'||raw.deltax.source!=='field-declared'||raw.deltax.territory_id!==id||!['native-archived-observation',undefined].includes(raw.deltax.source_kind)||!Array.isArray(raw.features)||!raw.features.length||!/^[a-f0-9]{64}$/.test(raw.deltax.database_sha256)||!(raw.deltax.source_kind==='native-archived-observation'||raw.deltax.adapter==='deltax-gee-sql-v1')||typeof raw.deltax.indicator!=='string')throw Error('Incompatible archive or territory');return raw}

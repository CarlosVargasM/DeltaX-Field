import test from 'node:test';import assert from 'node:assert/strict';import {localFrame} from '../docs/peopleops/spatial-georef.mjs';import {prepareTerritorialAR,alignTerritorialAR,territorialColor} from '../docs/peopleops/spatial-territorial-ar.mjs';
const origin=[-79.5,8.9,20],f=localFrame(origin),hash='a'.repeat(64),src=[[0,0,0],[5,0,0],[0,5,0],[2,2,1]];
const reg={origin_wgs84:origin,asset_sha256:hash,source:'synthetic-test',controls:src.map((p,i)=>({id:'P'+i,use:i===3?'check':'fit',wgs84:f.toGeo(p)}))};
const feature=p=>({geometry:{type:'Point',coordinates:f.toGeo(p)},properties:{environment:{state:'matched',record:{value:.5}}}});
const overlay={deltax:{asset_sha256:hash,source:'synthetic-test',indicator:'NDVI',unit:'1',observed_at:'2026-03-11T00:00:00Z',range:[0,1]},features:[feature([1,1,0]),feature([40,0,0])]};
const prepared=prepareTerritorialAR(reg,overlay),hits=src.map(([x,y,z])=>[2-y,3+z,4-x]); // proper rotation? determinant +1: x->-z, y->-x,z->y = +1
test('filters 30 metre extent and preserves synthetic provenance',()=>{assert.equal(prepared.points.length,1);assert.equal(prepared.excluded,1);assert.equal(prepared.source,'synthetic-test')});
test('manual three point alignment with independent control',()=>{const a=alignTerritorialAR(prepared,hits);assert.ok(a.fit_rmse_m<1e-5);assert.ok(a.check_rmse_m<1e-5);assert.equal(a.certified,false);assert.ok(Math.hypot(...a.points[0].xr.map((v,i)=>v-[1,3,3][i]))<1e-5)});
test('incorrect physical scale rejected',()=>assert.throws(()=>alignTerritorialAR(prepared,hits.map(p=>p.map(x=>2*x)))));
test('incorrect independent check rejected',()=>assert.throws(()=>alignTerritorialAR(prepared,[...hits.slice(0,3),[20,20,20]])));
test('missing or collinear control rejected',()=>{assert.throws(()=>alignTerritorialAR(prepared,hits.slice(0,2)));const r={...reg,controls:[0,1,2].map(i=>({id:'C'+i,use:'fit',wgs84:f.toGeo([i,0,0])}))};assert.throws(()=>prepareTerritorialAR(r,overlay))});
test('mismatched provenance rejected',()=>assert.throws(()=>prepareTerritorialAR(reg,{...overlay,deltax:{...overlay.deltax,source:'field-declared'}})));
test('color distinguishes quality from matched',()=>{assert.notDeepEqual(territorialColor({state:'quality'},[0,1]),territorialColor({state:'matched',value:0},[0,1]));assert.deepEqual(territorialColor({state:'outside'},null),[.52,.57,.60,1])});

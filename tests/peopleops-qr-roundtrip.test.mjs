import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import {encodeQR} from '../docs/peopleops/qr-print.mjs';
import {scanPixels} from '../docs/peopleops/qr.mjs';
const load=file=>{const sandbox={module:{exports:{}},exports:{},Uint8ClampedArray,Uint8Array,Int32Array,Uint32Array,Uint16Array,ArrayBuffer,DataView};sandbox.exports=sandbox.module.exports;vm.runInNewContext(readFileSync(new URL(file,import.meta.url),'utf8'),sandbox);return sandbox.module.exports};
const generator=load('../docs/peopleops/vendor/qrcode-generator/qrcode.js'),decoder=load('../docs/peopleops/vendor/jsqr/jsQR.js');
test('generated station QRs roundtrip using vendored decoder',()=>{
 for(const code of ['DX-BOSQUE','DX-AGUA','DX-VIDA','DX-SUELO','DX-TEST','A'.repeat(32)]){
 const m=encodeQR(generator,code),scale=8,width=(m.length+8)*scale,rgba=new Uint8ClampedArray(width*width*4).fill(255);
 for(let y=0;y<m.length;y++)for(let x=0;x<m.length;x++)if(m[y][x])for(let dy=0;dy<scale;dy++)for(let dx=0;dx<scale;dx++){const i=(((y+4)*scale+dy)*width+(x+4)*scale+dx)*4;rgba[i]=rgba[i+1]=rgba[i+2]=0}
 assert.deepEqual(scanPixels(decoder,rgba,width,width),{status:'code',code});
 }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {execFileSync} from 'node:child_process';
import https from 'node:https';
import {createDemoServer} from '../server/index.mjs';
test('trusted TLS, rejected untrusted certificate, country isolation and role permissions',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'peopleops-tls-'));let server;
 try{
 const key=join(dir,'key.pem'),cert=join(dir,'cert.pem');
 execFileSync('openssl',['req','-x509','-newkey','rsa:2048','-nodes','-days','1','-subj','/CN=localhost','-addext','subjectAltName=IP:127.0.0.1,DNS:localhost','-keyout',key,'-out',cert],{stdio:'ignore'});
 const credentials={key:readFileSync(key),cert:readFileSync(cert)};
 const clients=[{id:'DEMO-A',country:'PA',token:'A'.repeat(32),role:'field'},{id:'DEMO-B',country:'PA',token:'B'.repeat(32),role:'sensor'},{id:'DEMO-C',country:'SV',token:'C'.repeat(32),role:'observer'}];
 server=createDemoServer({clients,tls:credentials});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 const call=(i,method,path,event,trust=true)=>new Promise((resolve,reject)=>{
  const body=event?JSON.stringify(event):null;
  const r=https.request({host:'127.0.0.1',port:server.address().port,path,method,ca:trust?credentials.cert:undefined,rejectUnauthorized:true,headers:{authorization:'Bearer '+clients[i].token,...(body?{'content-type':'application/json','content-length':Buffer.byteLength(body)}:{})}},res=>{let raw='';res.on('data',c=>raw+=c);res.on('end',()=>resolve({status:res.statusCode,data:JSON.parse(raw)}))});r.on('error',reject);r.end(body);
 });
 await assert.rejects(call(0,'GET','/health',null,false));
 assert.equal((await call(0,'GET','/health')).status,200);
 const aid={id:'DEMO-A1',kind:'assistance',payload:{need:'water'}},sensor={id:'DEMO-S1',kind:'sensor',payload:{ppm:600}};
 assert.equal((await call(0,'POST','/events',aid)).status,201);
 assert.equal((await call(0,'POST','/events',sensor)).status,403);
 assert.equal((await call(1,'POST','/events',aid)).status,403);
 assert.equal((await call(1,'POST','/events',sensor)).status,201);
 assert.equal((await call(2,'POST','/events',aid)).status,403);
 assert.equal((await call(2,'GET','/events')).data.events.length,0);
 assert.equal((await call(0,'GET','/events')).data.events.length,2);
 }finally{if(server?.listening)await new Promise(resolve=>server.close(resolve));rmSync(dir,{recursive:true,force:true})}
});

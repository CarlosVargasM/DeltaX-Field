import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {createDemoServer} from '../server/index.mjs';
test('SQLite persists accepted events and cursors across HTTP server restart',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'peopleops-db-')),databasePath=join(dir,'events.sqlite');
 const clients=[{id:'DEMO-A',country:'PA',token:'A'.repeat(32)},{id:'DEMO-B',country:'PA',token:'B'.repeat(32)},{id:'DEMO-C',country:'SV',token:'C'.repeat(32)}];
 let server,root;
 const start=async()=>{server=createDemoServer({clients,databasePath});await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));root='http://127.0.0.1:'+server.address().port};
 const stop=async()=>{if(server?.listening)await new Promise(resolve=>server.close(resolve))};
 const req=(i,path,opts={})=>fetch(root+path,{...opts,headers:{authorization:'Bearer '+clients[i].token,...opts.headers}});
 const post=(i,event)=>req(i,'/events',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(event)});
 const e={id:'DEMO-A1',kind:'assistance',payload:{need:'water'}};
 try{
 await start();assert.equal((await post(0,e)).status,201);await stop();
 await start();let rows=(await (await req(1,'/events')).json()).events;assert.equal(rows.length,1);assert.equal(rows[0].sequence,1);
 assert.equal((await post(0,e)).status,200);
 assert.equal((await post(1,{id:'DEMO-A2',kind:'acknowledge',payload:{eventId:'DEMO-A1'}})).status,201);
 assert.equal((await (await req(2,'/events')).json()).events.length,0);await stop();
 await start();rows=(await (await req(1,'/events?after=1')).json()).events;assert.equal(rows.length,1);assert.equal(rows[0].sequence,2);assert.equal(rows[0].kind,'acknowledge');
 }finally{await stop();rmSync(dir,{recursive:true,force:true})}
});

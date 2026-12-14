import test from 'node:test';
import assert from 'node:assert/strict';
import {createDemoServer} from '../server/index.mjs';
test('two authorized demo clients exchange events, third country cannot read them',async()=>{
 const clients=[{id:'DEMO-A',country:'PA',token:'A'.repeat(32)},{id:'DEMO-B',country:'PA',token:'B'.repeat(32)},{id:'DEMO-C',country:'SV',token:'C'.repeat(32)}];
 const server=createDemoServer({clients});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
 try{
 const root='http://127.0.0.1:'+server.address().port;
 const req=(client,path,options={})=>fetch(root+path,{...options,headers:{authorization:'Bearer '+client.token,...options.headers}});
 assert.equal((await fetch(root+'/events')).status,401);
 const event={id:'DEMO-E1',kind:'assistance',payload:{need:'water'}};
 const post=()=>req(clients[0],'/events',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(event)});
 assert.equal((await post()).status,201);assert.equal((await post()).status,200);
 const b=await (await req(clients[1],'/events')).json();assert.equal(b.events.length,1);assert.equal(b.events[0].payload.need,'water');
 const c=await (await req(clients[2],'/events')).json();assert.equal(c.events.length,0);
 assert.equal((await req(clients[1],'/events?after=1').then(r=>r.json())).events.length,0);
 assert.equal((await req(clients[0],'/events',{headers:{origin:'https://example.com'}})).status,403);
 }finally{await new Promise(resolve=>server.close(resolve))}
});

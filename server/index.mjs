import http from 'node:http';
import https from 'node:https';
import {readFileSync} from 'node:fs';
import {normalizeClients,canPublish} from './auth.mjs';
import {timingSafeEqual} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import {createEventStore} from './events.mjs';
import {openPersistentStore} from './persistence.mjs';

export function createDemoServer({clients,databasePath=null,tls=null}){
 const identities=normalizeClients(clients);
 if(tls!==null&&(!tls.key||!tls.cert))throw Error('TLS certificate and key required');
 const persistence=databasePath?openPersistentStore(databasePath):null;
 const store=persistence?.store??createEventStore();
 const reply=(res,code,body)=>{res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(body))};
 const handler=async(req,res)=>{
  try{
   const url=new URL(req.url,'http://127.0.0.1');
   if(req.headers.origin||req.headers['sec-fetch-site']==='cross-site')return reply(res,403,{error:'local CLI API only'});
   const token=Buffer.from((req.headers.authorization||'').replace(/^Bearer /,''));
   const client=identities.find(c=>{const b=Buffer.from(c.token);return token.length===b.length&&timingSafeEqual(token,b)});
   if(!client||!req.headers.authorization?.startsWith('Bearer '))return reply(res,401,{error:'unauthorized'});
   if(url.pathname==='/health'&&req.method==='GET')return reply(res,200,{service:'DeltaX-PeopleOps Server',mode:'synthetic-local'});
   if(url.pathname!=='/events')return reply(res,404,{error:'not found'});
   if(req.method==='GET'){const raw=url.searchParams.get('after')??'0';if(!/^\d+$/.test(raw))return reply(res,400,{error:'invalid cursor'});return reply(res,200,{events:store.read(client.country,Number(raw))})}
   if(req.method!=='POST')return reply(res,405,{error:'method not allowed'});
   if(!/^application\/json(?:;|$)/i.test(req.headers['content-type']||''))return reply(res,415,{error:'JSON required'});
   let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>8192){return reply(res,413,{error:'too large'})}parts.push(chunk)}
   const input=JSON.parse(Buffer.concat(parts).toString('utf8'));
   if(!canPublish(client.role,input?.kind))return reply(res,403,{error:'event not permitted'});
   const result=store.append(client.id,client.country,input);return reply(res,result.duplicate?200:201,result);
  }catch(e){if(!res.headersSent)reply(res,e.code==='STORAGE_UNAVAILABLE'?503:400,{error:e.code==='STORAGE_UNAVAILABLE'?'storage unavailable':'invalid event or conflict'});else res.end()}
 };
 const opts={requestTimeout:10000,headersTimeout:5000};
 let server;
 try{server=tls?https.createServer({...opts,key:tls.key,cert:tls.cert,minVersion:'TLSv1.2'},handler):http.createServer(opts,handler)}catch(e){persistence?.close();throw e}
 if(persistence)server.once('close',()=>persistence.close());
 return server;
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const clients=JSON.parse(process.env.PEOPLEOPS_DEMO_CLIENTS||'[]');
 const port=Number(process.env.PORT||8787);
 if(!Number.isInteger(port)||port<1024||port>65535)throw Error('invalid port');
 const keyPath=process.env.PEOPLEOPS_TLS_KEY,certPath=process.env.PEOPLEOPS_TLS_CERT;
 if(Boolean(keyPath)!==Boolean(certPath))throw Error('Both TLS file paths are required');
 const tls=keyPath?{key:readFileSync(keyPath),cert:readFileSync(certPath)}:null;
 if(!tls&&process.env.PEOPLEOPS_ALLOW_INSECURE_LOCAL!=='1')throw Error('TLS required; explicit local-only test override available');
 createDemoServer({clients,databasePath:process.env.PEOPLEOPS_DB_PATH||null,tls}).listen(port,'127.0.0.1',()=>console.log('DeltaX-PeopleOps Server: '+(tls?'HTTPS':'HTTP test')+' on 127.0.0.1:'+port));
}

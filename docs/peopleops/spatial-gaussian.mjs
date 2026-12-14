// Uncompressed gsplat PLY, local bounded preview. Quaternion order w,x,y,z.
export const FIELDS=['x','y','z','f_dc_0','f_dc_1','f_dc_2','opacity','scale_0','scale_1','scale_2','rot_0','rot_1','rot_2','rot_3'];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function parseGaussian(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength>32000000)throw Error('size');
 const bytes=new Uint8Array(buffer),limit=Math.min(bytes.length,16384);
 let end=0;const marker='end_header';
 for(let i=0;i+marker.length<limit;i++){if(i&&bytes[i-1]!==10)continue;if(!Array.from(marker).every((c,j)=>bytes[i+j]===c.charCodeAt(0)))continue;let j=i+marker.length;if(bytes[j]===13)j++;if(bytes[j]===10){end=j+1;break}}
 if(!end)throw Error('header');
 const lines=new TextDecoder('ascii',{fatal:true}).decode(bytes.subarray(0,end)).trim().split(/\r?\n/);
 if(lines.shift()!=='ply'||lines.shift()!=='format binary_little_endian 1.0')throw Error('format');
 let count=0,seen=false;const fields=[];
 for(const line of lines){if(line==='end_header'||/^comment(?: |$)/.test(line)||/^obj_info(?: |$)/.test(line))continue;
 const vertex=/^element vertex ([0-9]+)$/.exec(line);if(vertex&&!seen){count=Number(vertex[1]);seen=true;continue}
 const property=/^property (?:float|float32) ([A-Za-z0-9_]+)$/.exec(line);
 if(!seen||!property||fields.includes(property[1])||!(/^(?:x|y|z|nx|ny|nz|f_dc_[012]|f_rest_[0-9]+|opacity|scale_[012]|rot_[0-3])$/.test(property[1])))throw Error('property');
 fields.push(property[1]);
 }
 if(!Number.isSafeInteger(count)||count<1||count>100000||fields.length>80||FIELDS.some(f=>!fields.includes(f))||end+4*fields.length*count!==bytes.length)throw Error('layout');
 const data=new DataView(buffer),idx=FIELDS.map(f=>fields.indexOf(f)),splats=[];
 for(let i=0;i<count;i++){
 const row=fields.map((_,j)=>data.getFloat32(end+4*(i*fields.length+j),true));
 if(!row.every(Number.isFinite))throw Error('nonfinite');
 const [x,y,z,r,g,b,o,sx,sy,sz,qw,qx,qy,qz]=idx.map(j=>row[j]);
 if(Math.max(Math.abs(x),Math.abs(y),Math.abs(z))>1e7||[sx,sy,sz].some(s=>s< -30||s>16))throw Error('range');
 const norm=Math.hypot(qw,qx,qy,qz);if(norm<1e-8)throw Error('quaternion');
 splats.push({x,y,z,color:[r,g,b].map(c=>Math.round(255*clamp(.5+.28209479177387814*c,0,1))),opacity:1/(1+Math.exp(-o)),scales:[sx,sy,sz].map(Math.exp),q:[qw,qx,qy,qz].map(v=>v/norm)});
 }
 return {splats,count,shHigher:fields.some(f=>f.startsWith('f_rest_'))};
}
export function sampleSplats(splats,max=6000){if(splats.length<=max)return splats;return Array.from({length:max},(_,i)=>splats[Math.floor(i*splats.length/max)])}
export function projectSplat(s,center,yaw,pitch,scale,w,h){
 const c=Math.cos(yaw),sn=Math.sin(yaw),a=Math.cos(pitch),b=Math.sin(pitch);
 const u=[c,0,-sn],v=[b*sn,-a,b*c],depth=[a*sn,b,a*c],p=[s.x-center.x,s.y-center.y,s.z-center.z];
 const dot=(x,y)=>x.reduce((sum,n,i)=>sum+n*y[i],0);
 const [q,x,y,z]=s.q;
 const axes=[[1-2*(y*y+z*z),2*(x*y+q*z),2*(x*z-q*y)],[2*(x*y-q*z),1-2*(x*x+z*z),2*(y*z+q*x)],[2*(x*z+q*y),2*(y*z-q*x),1-2*(x*x+y*y)]];
 let A=0,B=0,C=0;for(let i=0;i<3;i++){const du=dot(u,axes[i])*s.scales[i]*scale,dv=dot(v,axes[i])*s.scales[i]*scale;A+=du*du;B+=du*dv;C+=dv*dv}
 const half=(A+C)/2,delta=Math.hypot((A-C)/2,B),cap=2*Math.max(w,h);
 return {x:w/2+dot(u,p)*scale,y:h/2+dot(v,p)*scale,z:dot(depth,p),rx:clamp(3*Math.sqrt(Math.max(0,half+delta)),.7,cap),ry:clamp(3*Math.sqrt(Math.max(0,half-delta)),.7,cap),angle:.5*Math.atan2(2*B,A-C),color:s.color,opacity:s.opacity};
}
export function sceneBounds(splats){
 const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];
 for(const s of splats)for(const [i,k] of ['x','y','z'].entries()){lo[i]=Math.min(lo[i],s[k]);hi[i]=Math.max(hi[i],s[k])}
 const mid=lo.map((v,i)=>(v+hi[i])/2);
 return {center:{x:mid[0],y:mid[1],z:mid[2]},span:Math.max(.001,Math.hypot(...hi.map((v,i)=>v-lo[i])),...splats.slice(0,1).flatMap(s=>s.scales.map(x=>6*x)))};
}

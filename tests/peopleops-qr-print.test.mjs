import {encodeQR,qrSvg} from '../docs/peopleops/qr-print.mjs';
function checks(){
 let n=0;const a=x=>{if(!x)throw Error("assertion "+n);n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 let received=[];const factory=(v,e)=>({addData:(code,mode)=>received.push(v,e,code,mode),make(){},getModuleCount:()=>21,isDark:(y,x)=>x===0&&y===0});
 const m=encodeQR(factory,"DX-TEST");a(received.join(",")==="0,M,DX-TEST,Alphanumeric");a(m.length===21&&m[0].length===21);a(m[0][0]&&!m[0][1]);const svg=qrSvg(m);a(svg.includes('viewBox="0 0 29 29"'));a(svg.includes("M4 4h1v1h-1z"));a(svg.includes('fill="white"'));no(()=>encodeQR(factory,"https://test.com"));no(()=>encodeQR(factory,"ABC"));no(()=>encodeQR(factory,"A".repeat(33)));no(()=>qrSvg([[true]]));return n;
}
console.log(checks()+' QR print logic checks passed');

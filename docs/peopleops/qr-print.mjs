export function encodeQR(factory,value){
 if(typeof factory!=="function"||typeof value!=="string"||!/^[A-Z0-9-]{4,32}$/.test(value))throw Error("invalid checkpoint code");
 const qr=factory(0,"M");qr.addData(value,"Alphanumeric");qr.make();
 const size=qr.getModuleCount();
 if(!Number.isInteger(size)||size<21||size>177)throw Error("invalid QR size");
 return Array.from({length:size},(_,y)=>Array.from({length:size},(_,x)=>!!qr.isDark(y,x)));
}

export function qrSvg(matrix){
 const n=matrix?.length;if(!Number.isInteger(n)||n<21||n>177||!matrix.every(row=>Array.isArray(row)&&row.length===n&&row.every(v=>typeof v==="boolean")))throw Error("invalid QR matrix");
 const size=n+8;let path="";
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(matrix[y][x])path+="M"+(x+4)+" "+(y+4)+"h1v1h-1z";
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+size+' '+size+'" width="400" height="400" shape-rendering="crispEdges"><rect width="'+size+'" height="'+size+'" fill="white"/><path d="'+path+'" fill="black"/></svg>';
}

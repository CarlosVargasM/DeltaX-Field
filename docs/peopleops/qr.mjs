export function normalizeQR(value){
 if(typeof value!=="string"||value.length>64)return null;
 const code=value.trim().toUpperCase();
 return /^[A-Z0-9-]{4,32}$/.test(code)?code:null;
}

export function scanPixels(decoder,rgba,width,height){
 if(typeof decoder!=="function"||!Number.isInteger(width)||!Number.isInteger(height)||width<1||height<1||width*height>4000000||!(rgba instanceof Uint8ClampedArray)||rgba.length!==width*height*4)throw Error("invalid image");
 const result=decoder(rgba,width,height,{inversionAttempts:"attemptBoth"});
 if(!result)return {status:"none"};
 const code=normalizeQR(result.data);
 return code?{status:"code",code}:{status:"invalid"};
}

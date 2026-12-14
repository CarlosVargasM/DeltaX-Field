import {normalizeQR,scanPixels} from '../docs/peopleops/qr.mjs';
function checks(){
 let n=0;const a=x=>{if(!x)throw Error("check "+n);n++};const no=f=>{let b=false;try{f()}catch{b=true}a(b)};
 a(normalizeQR(" dx-test ")==="DX-TEST");a(normalizeQR("https://example.com")===null);a(normalizeQR("a b c d")===null);a(normalizeQR("ABC")===null);a(normalizeQR("A".repeat(33))===null);a(normalizeQR(null)===null);a(normalizeQR("D-X1")==="D-X1");
 const p=new Uint8ClampedArray(16);
 a(scanPixels(()=>null,p,2,2).status==="none");a(scanPixels(()=>({data:"DX-TEST"}),p,2,2).code==="DX-TEST");a(scanPixels(()=>({data:"https://example.com"}),p,2,2).status==="invalid");no(()=>scanPixels(()=>null,p,2,3));no(()=>scanPixels(null,p,2,2));return n;
}
console.log(checks()+' QR checks passed');

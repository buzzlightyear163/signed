// Same drawing as src/components/Seal.tsx: a signature's bytes as a round lattice of dots.
export function hexToBytes(h){const b=new Uint8Array(h.length/2);for(let i=0;i<b.length;i++)b[i]=parseInt(h.substr(i*2,2),16);return b;}
export function drawSeal(cv, sigHex, size, {grid=34, hole=0.34, colors={brand:"#2457f5", mid:"#2152e6", hi:"#0f2770"}, ring=true, scale=1, minByte=72}={}){
  const dpr=2; cv.width=size*dpr; cv.height=size*dpr; cv.style.width=size+"px"; cv.style.height=size+"px";
  const ctx=cv.getContext("2d"); ctx.setTransform(dpr,0,0,dpr,0,0);
  const bytes=hexToBytes(sigHex); const cell=size/grid; const c=(grid-1)/2; const r0=hole*grid/2;
  let k=0;
  for(let y=0;y<grid;y++)for(let x=0;x<grid;x++){
    const d=Math.hypot(x-c,y-c); if(hole>0&&d<r0)continue; if(d>c+0.35)continue;
    const v=bytes[k++%bytes.length]; if(v<minByte)continue;
    const t=(v-minByte)/(255-minByte); const r=cell*(0.16+0.24*t)*scale;
    ctx.globalAlpha=0.22+0.78*t*t; ctx.fillStyle=v>238?colors.hi:v>160?colors.mid:colors.brand;
    ctx.beginPath(); ctx.arc(x*cell+cell/2,y*cell+cell/2,r,0,Math.PI*2); ctx.fill();
  }
  ctx.globalAlpha=1;
  if(ring){ctx.globalAlpha=.35;ctx.strokeStyle=colors.mid;ctx.lineWidth=1;ctx.beginPath();ctx.arc(size/2,size/2,size/2-.75,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
  if(hole>0){ctx.globalAlpha=.5;ctx.strokeStyle=colors.mid;ctx.lineWidth=1;ctx.beginPath();ctx.arc(size/2,size/2,r0*cell-cell*.6,0,Math.PI*2);ctx.stroke();ctx.globalAlpha=1;}
}

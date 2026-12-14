/**
 * Velen, original plates. Offline paint box, never imported by the game.
 * All coordinates are in the 1600 × 1000 print area. Xorshift fixes the
 * secondary ink marks; the compositions, characters and props are drawn by hand.
 */
const { createCanvas, Path2D } = require('@napi-rs/canvas');
const fs = require('node:fs');
const { floor, ceil, PI, cos, sin, sqrt, abs } = Math;

module.exports = function studio(seed, scale = 2, width = 1600, height = 1000) {
  const block = createCanvas(width * scale, height * scale);
  const c = block.getContext('2d');
  c.scale(scale,scale);
  c.lineCap = c.lineJoin = 'round';
  function r(min = 0, max = 1) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    return min + (max-min) * ((seed >>> 0) / 4294967296);
  }
  const pick = arr => arr[floor(r(0, arr.length))];
  const grad = (g, cols) => {
    cols.forEach((v,i) => Array.isArray(v) ? g.addColorStop(v[0],v[1]) : g.addColorStop(i / (cols.length-1), v));
    return g;
  };
  const G = (x,y,u,v,...cols) => grad(c.createLinearGradient(x,y,u,v),cols);
  const R = (x,y,rad,...cols) => grad(c.createRadialGradient(x,y,0,x,y,rad),cols);
  const P = (coords,fill,stroke,w=1) => {
    const path = coords instanceof Path2D ? coords : new Path2D(coords);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (stroke) { c.lineWidth = w; c.strokeStyle = stroke; c.stroke(path); }
    return path;
  };
  const S = (coords,stroke,w=1) => P(coords,null,stroke,w);
  const L = (x,y,u,v,col,w=1) => {
    c.beginPath(); c.moveTo(x,y); c.lineTo(u,v);
    c.lineWidth = w; c.strokeStyle = col; c.stroke();
  };
  const E = (x,y,a,b,fill,stroke,w=1,angle=0) => {
    c.beginPath(); c.ellipse(x,y,a,b,angle,0,PI*2);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) { c.strokeStyle = stroke; c.lineWidth = w; c.stroke(); }
  };
  const B = (x,y,w,h,fill) => { c.fillStyle=fill; c.fillRect(x,y,w,h); };
  const group = (fn,x=0,y=0,rot=0,sx=1,sy=sx) => {
    c.save(); c.translate(x,y); c.rotate(rot); c.scale(sx,sy); fn(); c.restore();
  };
  const clip = (path,fn) => group(()=>{ c.clip(path instanceof Path2D ? path : new Path2D(path)); fn(); });
  const wash = (x,y,a,b,colour,rot=0) => group(() => {
    B(-1,-1,2,2,R(0,0,1,colour,colour.slice(0,7)+'00'));
  },x,y,rot,a,b);
  const brush = (pts,fill,stroke,w) => P('M'+pts.map(v=>v.join(' ')).join('L')+'Z',fill,stroke,w);

  // Local hatching is always clipped to the individual lit or shaded plane.
  function hatch(path,[x,y,u,v],amount,col,dx,dy,w=1) {
    clip(path,()=>{
      for(let i=0;i<amount;i++) {
        const a=r(x,u),b=r(y,v),k=r(.2,1.3);
        L(a,b,a+k*dx+r(-1,1),b+k*dy+r(-1,1),col,r(.2,w));
      }
    });
  }

  // Slightly abraded watercolour paper; not a texture file or an AI filter.
  function paper(ctx,w,h,roughness=1) {
    const ink=ctx.getImageData(0,0,w,h);
    const d=ink.data, copy=new Uint8ClampedArray(d);
    const fields=[3,8,21,49,114].map(n=>{
      const stride=ceil(w/n)+2, grid=new Float32Array(stride*(ceil(h/n)+2));
      for(let i=0;i<grid.length;i++)grid[i]=r(-1,1);
      return (x,y)=>{
        x/=n; y/=n;
        const j=floor(x)+floor(y)*stride, fx=x%1,fy=y%1;
        return (grid[j]*(1-fx)+grid[j+1]*fx)*(1-fy)+(grid[j+stride]*(1-fx)+grid[j+stride+1]*fx)*fy;
      };
    });
    let i=0;
    for(let y=0;y<h;y++)for(let x=0;x<w;x++,i+=4) {
      const small=fields[0](x,y), med=fields[1](x,y), tooth=fields[2](x,y);
      const veil=fields[3](x,y)+fields[4](x,y);
      const lum=(copy[i]+copy[i+1]+copy[i+2])/765;
      const grain=(small*5.2+med*4.3+tooth*5.1+veil*3.1+(r()+r()+r()-1.5)*15.9)*roughness*(.63+Math.min(1-lum,lum)*1.6);
      const j=(x>0&&x<w-1&&y>0&&y<h-1)?
        i+4*(Math.round((small*.63+tooth*.32)*roughness)+w*Math.round((med*.49+small*.33)*roughness)):i;
      for(let k=0;k<3;k++)d[i+k]=copy[i+k]*.53+copy[j+k]*.47+grain;
    }
    ctx.putImageData(ink,0,0);
  }
  function finish(id,roughness=1) {
    const out=createCanvas(width,height);
    const ctx=out.getContext('2d');
    ctx.imageSmoothingQuality='high';
    ctx.drawImage(block,0,0,width,height);
    paper(ctx,width,height,roughness);
    const saveTo=process.env.PLATE_DIR || 'public/scenes';
    fs.mkdirSync(saveTo,{recursive:true});
    const buffer=out.toBuffer('image/webp',91);
    fs.writeFileSync(saveTo+'/'+id+'.webp',buffer);
    if(process.env.PLATE_PROOF) {
      let proof=createCanvas(960,Math.round(height*960/width));
      proof.getContext('2d').drawImage(out,0,0,proof.width,proof.height);
      fs.writeFileSync(process.env.PLATE_PROOF,proof.toBuffer('image/png'));
    }
    console.log(id,buffer.length);
  }
  return { c,P,S,L,E,B,G,R,group,clip,brush,hatch,wash,r,pick,finish };
};

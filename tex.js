// ---------- canvas texture helpers ----------
function cvs(w,h){const c=document.createElement('canvas');c.width=w;c.height=h;return c;}
function tex(w,h,draw,rep){const c=cvs(w,h);draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.anisotropy=8;t.colorSpace=THREE.SRGBColorSpace;if(rep){t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rep[0],rep[1]);}return t;}
function shade(hex,amt){const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;r=Math.max(0,Math.min(255,r));g=Math.max(0,Math.min(255,g));b=Math.max(0,Math.min(255,b));return '#'+((r<<16)|(g<<8)|b).toString(16).padStart(6,'0');}
function rnd(a,b){return a+Math.random()*(b-a);}

function woodTex(base,dark,rep){
  return tex(1024,1024,(x,w,h)=>{
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,shade(base,8));g.addColorStop(.45,base);g.addColorStop(1,shade(base,-16));
    x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let i=0;i<260;i++){
      const y=Math.random()*h, amp=rnd(2,9), ph=Math.random()*6, lw=rnd(.4,2.6);
      x.strokeStyle='rgba(0,0,0,'+rnd(.02,.11).toFixed(3)+')';x.lineWidth=lw;x.beginPath();
      for(let px=0;px<=w;px+=16){x.lineTo(px,y+Math.sin(px*.012+ph)*amp+Math.sin(px*.06+ph)*1.2);}
      x.stroke();
    }
    for(let i=0;i<9;i++){ // knots
      const cx=Math.random()*w,cy=Math.random()*h,r=rnd(6,22);
      for(let k=0;k<7;k++){x.strokeStyle='rgba(0,0,0,'+rnd(.05,.14).toFixed(2)+')';x.lineWidth=1.4;x.beginPath();x.ellipse(cx,cy,r*(1-k*.12),r*(.45-k*.05),Math.random()*3,0,6.3);x.stroke();}
    }
    for(let i=0;i<70;i++){ // scratches / wear
      x.strokeStyle='rgba(255,220,170,'+rnd(.01,.05).toFixed(3)+')';x.lineWidth=rnd(.5,1.6);
      const sx=Math.random()*w,sy=Math.random()*h,a=Math.random()*6.3,l=rnd(10,70);
      x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+Math.cos(a)*l,sy+Math.sin(a)*l);x.stroke();
    }
    const vg=x.createRadialGradient(w/2,h/2,w*.2,w/2,h/2,w*.72);
    vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.35)');x.fillStyle=vg;x.fillRect(0,0,w,h);
  },rep);
}

function plasterTex(base,rep){
  return tex(1024,1024,(x,w,h)=>{
    x.fillStyle=base;x.fillRect(0,0,w,h);
    for(let i=0;i<900;i++){ // mottling
      const cx=Math.random()*w,cy=Math.random()*h,r=rnd(8,70);
      const g=x.createRadialGradient(cx,cy,0,cx,cy,r);
      const dark=Math.random()>.5;
      g.addColorStop(0,dark?'rgba(40,24,10,.06)':'rgba(255,225,180,.05)');g.addColorStop(1,'rgba(0,0,0,0)');
      x.fillStyle=g;x.beginPath();x.arc(cx,cy,r,0,6.3);x.fill();
    }
    for(let i=0;i<40;i++){ // stains running down
      const sx=Math.random()*w, sy=rnd(0,h*.5), len=rnd(80,420);
      const g=x.createLinearGradient(sx,sy,sx,sy+len);
      g.addColorStop(0,'rgba(50,32,14,.13)');g.addColorStop(1,'rgba(50,32,14,0)');
      x.fillStyle=g;x.fillRect(sx,sy,rnd(6,26),len);
    }
    for(let i=0;i<300;i++){ // chips
      x.fillStyle='rgba(0,0,0,'+rnd(.02,.07).toFixed(2)+')';x.beginPath();x.arc(Math.random()*w,Math.random()*h,rnd(1,4),0,6.3);x.fill();
    }
  },rep);
}

function tileTex(){
  return tex(1024,1024,(x,w,h)=>{
    x.fillStyle='#2a2118';x.fillRect(0,0,w,h);
    const n=8,s=w/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      const base=['#6b5a44','#75634a','#5d4d3a','#6f5c44'][(i*3+j*7)%4];
      x.fillStyle=shade(base,Math.floor(rnd(-12,12)));
      x.fillRect(i*s+3,j*s+3,s-6,s-6);
      // worn centre
      const g=x.createRadialGradient(i*s+s/2,j*s+s/2,2,i*s+s/2,j*s+s/2,s*.6);
      g.addColorStop(0,'rgba(255,235,200,.07)');g.addColorStop(1,'rgba(0,0,0,.18)');
      x.fillStyle=g;x.fillRect(i*s+3,j*s+3,s-6,s-6);
      for(let k=0;k<12;k++){x.strokeStyle='rgba(0,0,0,'+rnd(.03,.1).toFixed(2)+')';x.lineWidth=1;x.beginPath();
        x.moveTo(i*s+rnd(4,s-4),j*s+rnd(4,s-4));x.lineTo(i*s+rnd(4,s-4),j*s+rnd(4,s-4));x.stroke();}
    }
  },[3,3]);
}

function brassTex(){
  return tex(512,512,(x,w,h)=>{
    const g=x.createRadialGradient(w/2,h/2,10,w/2,h/2,w*.55);
    g.addColorStop(0,'#e8c074');g.addColorStop(.5,'#c99a45');g.addColorStop(1,'#8c6423');
    x.fillStyle=g;x.fillRect(0,0,w,h);
    for(let r=20;r<w*.5;r+=rnd(8,20)){x.strokeStyle='rgba(90,60,10,'+rnd(.1,.3).toFixed(2)+')';x.lineWidth=1;x.beginPath();x.arc(w/2,h/2,r,0,6.3);x.stroke();}
    for(let i=0;i<200;i++){x.strokeStyle='rgba(255,240,200,'+rnd(.02,.09).toFixed(2)+')';x.lineWidth=1;
      const a=Math.random()*6.3,r1=rnd(20,w*.45);x.beginPath();x.moveTo(w/2+Math.cos(a)*r1,h/2+Math.sin(a)*r1);x.lineTo(w/2+Math.cos(a)*(r1+rnd(10,50)),h/2+Math.sin(a)*(r1+rnd(10,50)));x.stroke();}
  });
}

function smokeTex(){
  return tex(256,256,(x,w,h)=>{
    const g=x.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);
    g.addColorStop(0,'rgba(255,250,240,.85)');g.addColorStop(.35,'rgba(240,230,215,.35)');g.addColorStop(1,'rgba(220,210,195,0)');
    x.fillStyle=g;x.fillRect(0,0,w,h);
  });
}

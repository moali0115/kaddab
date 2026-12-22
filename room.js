// ---------- room ----------
function buildRoom(scene){
  const W=8.2,D=8.0,H=3.35;
  const floorMat=new THREE.MeshStandardMaterial({map:tileTex(),roughness:.82,metalness:.02});
  const floor=mesh(new THREE.PlaneGeometry(W,D),floorMat,0,0,0);floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
  const wallMat=new THREE.MeshStandardMaterial({map:plasterTex('#8d6b46',[2,1]),roughness:.95});
  const wallMat2=new THREE.MeshStandardMaterial({map:plasterTex('#7d5e3e',[2,1]),roughness:.95});
  const back=mesh(new THREE.PlaneGeometry(W,H),wallMat,0,H/2,-D/2);scene.add(back);
  const left=mesh(new THREE.PlaneGeometry(D,H),wallMat2,-W/2,H/2,0);left.rotation.y=Math.PI/2;scene.add(left);
  const right=mesh(new THREE.PlaneGeometry(D,H),wallMat2,W/2,H/2,0);right.rotation.y=-Math.PI/2;scene.add(right);
  const front=mesh(new THREE.PlaneGeometry(W,H),wallMat,0,H/2,D/2);front.rotation.y=Math.PI;scene.add(front);
  const ceil=mesh(new THREE.PlaneGeometry(W,D),new THREE.MeshStandardMaterial({color:0x2a2018,roughness:1}),0,H,0);ceil.rotation.x=Math.PI/2;scene.add(ceil);
  // skirting / tile band
  const bandMat=new THREE.MeshStandardMaterial({color:0x4a3a2a,roughness:.9});
  const band=mesh(new THREE.BoxGeometry(W,0.42,0.04),bandMat,0,0.21,-D/2+0.03);scene.add(band);
  // ceiling beams
  for(let i=-2;i<=2;i++){
    const b=mesh(new THREE.BoxGeometry(W,0.12,0.14),new THREE.MeshStandardMaterial({color:0x2b1f16,roughness:1}),0,H-0.09,i*1.6);
    scene.add(b);
  }
  // wall wires
  for(let i=0;i<3;i++){
    const p=new THREE.CatmullRomCurve3([new THREE.Vector3(-W/2+0.1,H-0.22,-2.6+i*1.5),new THREE.Vector3(-1,H-0.5,-2.4+i*1.5),new THREE.Vector3(2,H-0.28,-2.6+i*1.5)]);
    const t=mesh(new THREE.TubeGeometry(p,24,0.008,6,false),new THREE.MeshStandardMaterial({color:0x15100c,roughness:1}),0,0,0);scene.add(t);
  }
  return {W,D,H};
}

function buildTable(scene){
  const g=new THREE.Group();
  const R=0.60, TOP=0.78;
  const woodMat=new THREE.MeshStandardMaterial({map:woodTex('#5a3a20','#2c1a0d',[1,1]),roughness:.66,metalness:.04});
  const gold=new THREE.MeshStandardMaterial({color:0xd8a53c,roughness:.20,metalness:1.0});
  const goldD=new THREE.MeshStandardMaterial({color:0xa87a24,roughness:.34,metalness:1.0});
  const felt=new THREE.MeshStandardMaterial({color:0x1c1410,roughness:.90,metalness:0.02});
  // dark wood body under the felt
  const body=mesh(new THREE.CylinderGeometry(R+0.055,R+0.055,0.052,64),woodMat,0,TOP-0.030,0);
  body.receiveShadow=true;body.castShadow=true;g.add(body);
  // felt inlay
  const inlay=mesh(new THREE.CylinderGeometry(R-0.010,R-0.010,0.014,64),felt,0,TOP-0.010,0);
  inlay.receiveShadow=true;g.add(inlay);
  // gold trim rings (top and bottom of the wood band)
  const t1=new THREE.Mesh(new THREE.TorusGeometry(R+0.056,0.0055,8,80),gold);t1.rotation.x=Math.PI/2;t1.position.y=TOP-0.004;g.add(t1);
  const t2=new THREE.Mesh(new THREE.TorusGeometry(R+0.056,0.0045,8,80),goldD);t2.rotation.x=Math.PI/2;t2.position.y=TOP-0.056;g.add(t2);
  // brass studs around the rim
  for(let i=0;i<28;i++){
    const a=i/28*Math.PI*2;
    const st=mesh(new THREE.SphereGeometry(0.0072,10,8),gold,Math.cos(a)*(R+0.058),TOP-0.030,Math.sin(a)*(R+0.058));
    st.scale.set(1,1,0.7);g.add(st);
  }
  // pale green marker lines on the felt
  const lineM=new THREE.MeshBasicMaterial({color:0x9fd9b4,transparent:true,opacity:0.30,depthWrite:false});
  [0.155,0.315].forEach(rr=>{
    const rg=new THREE.Mesh(new THREE.RingGeometry(rr,rr+0.0035,80),lineM);
    rg.rotation.x=-Math.PI/2;rg.position.y=TOP-0.0026;g.add(rg);
  });
  [[-0.42,0.0,0.42,0.0],[0.0,-0.42,0.0,0.42]].forEach(([x1,z1,x2,z2])=>{
    const len=Math.hypot(x2-x1,z2-z1);
    const ln=new THREE.Mesh(new THREE.PlaneGeometry(len,0.0035),lineM);
    ln.rotation.x=-Math.PI/2;ln.rotation.z=-Math.atan2(z2-z1,x2-x1);
    ln.position.set((x1+x2)/2,TOP-0.0026,(z1+z2)/2);g.add(ln);
  });
  // pedestal + foot
  g.add(mesh(new THREE.CylinderGeometry(0.075,0.115,TOP-0.056,20),new THREE.MeshStandardMaterial({color:0x2b2018,roughness:.85}),0,(TOP-0.056)/2,0));
  g.add(mesh(new THREE.CylinderGeometry(0.30,0.34,0.05,32),new THREE.MeshStandardMaterial({color:0x241a13,roughness:.85}),0,0.025,0));
  const ring=new THREE.Mesh(new THREE.TorusGeometry(0.30,0.008,8,48),goldD);ring.rotation.x=Math.PI/2;ring.position.y=0.052;g.add(ring);
  scene.add(g);
  return g;
}

function chair(x,z,ry,scene){
  const g=new THREE.Group();
  const m=new THREE.MeshStandardMaterial({map:woodTex('#5c3f26','#31200f',[1,1]),roughness:.78});
  const seat=mesh(new THREE.BoxGeometry(0.44,0.05,0.42),m,0,0.44,0);g.add(seat);
  const backr=mesh(new THREE.BoxGeometry(0.44,0.42,0.045),m,0,0.66,-0.20);backr.rotation.x=-0.12;g.add(backr);
  [[-0.18,-0.16],[0.18,-0.16],[-0.18,0.16],[0.18,0.16]].forEach(([lx,lz])=>{
    g.add(limb([lx,0.42,lz],[lx*1.12,0.01,lz*1.12],0.022,0.018,m));
  });
  g.position.set(x,0,z);g.rotation.y=ry;scene.add(g);return g;
}

// hanging lantern (fanous) with light
function lantern(scene,x,y,z,scale,color,intensity,castShadow){
  const g=new THREE.Group();
  const brass=new THREE.MeshStandardMaterial({map:brassTex(),roughness:.35,metalness:.85});
  const glass=new THREE.MeshStandardMaterial({color:0xffd9a0,emissive:color||0xffb04a,emissiveIntensity:2.4,roughness:.4,transparent:true,opacity:.92});
  g.add(mesh(new THREE.CylinderGeometry(0.012,0.012,0.5,6),brass,0,0.30,0));
  const cap=mesh(new THREE.ConeGeometry(0.155,0.10,8),brass,0,0.02,0);g.add(cap);
  const body=mesh(new THREE.CylinderGeometry(0.135,0.105,0.24,8,1,true),glass,0,-0.14,0);body.material.side=THREE.DoubleSide;g.add(body);
  const bot=mesh(new THREE.ConeGeometry(0.105,0.09,8),brass,0,-0.30,0);bot.rotation.x=Math.PI;g.add(bot);
  for(let i=0;i<8;i++){ // brass ribs
    const a=i/8*Math.PI*2;
    g.add(limb([Math.cos(a)*0.138,0.0,Math.sin(a)*0.138],[Math.cos(a)*0.108,-0.28,Math.sin(a)*0.108],0.007,0.006,brass));
  }
  const light=new THREE.PointLight(color||0xffa94d,intensity||7,9,2);
  light.position.set(0,-0.14,0);
  if(castShadow){light.castShadow=true;light.shadow.mapSize.set(1024,1024);light.shadow.bias=-0.0012;light.shadow.camera.near=0.05;light.shadow.camera.far=10;light.shadow.radius=3;}
  g.add(light);
  g.position.set(x,y,z);g.scale.setScalar(scale||1);
  scene.add(g);
  return {group:g,light:light};
}

function shisha(scene,x,z,rot){
  const g=new THREE.Group();
  const brass=new THREE.MeshStandardMaterial({map:brassTex(),roughness:.32,metalness:.9});
  const glassMat=new THREE.MeshStandardMaterial({color:0x2e6b58,roughness:.15,metalness:.1,transparent:true,opacity:.85});
  const base=mesh(new THREE.SphereGeometry(0.10,20,16),glassMat,0,0.10,0);base.scale.y=1.25;g.add(base);
  g.add(mesh(new THREE.CylinderGeometry(0.018,0.024,0.46,12),brass,0,0.36,0));
  const plate=mesh(new THREE.CylinderGeometry(0.075,0.075,0.012,18),brass,0,0.58,0);g.add(plate);
  const bowl=mesh(new THREE.CylinderGeometry(0.055,0.04,0.07,16),new THREE.MeshStandardMaterial({color:0x7a3a2a,roughness:.9}),0,0.64,0);g.add(bowl);
  const coal=mesh(new THREE.SphereGeometry(0.028,10,8),new THREE.MeshStandardMaterial({color:0xff5a1e,emissive:0xff4a10,emissiveIntensity:3}),0,0.695,0);g.add(coal);
  const coalLight=new THREE.PointLight(0xff5a20,0.9,1.6,2);coalLight.position.set(0,0.72,0);g.add(coalLight);
  const hoseP=new THREE.CatmullRomCurve3([new THREE.Vector3(0.03,0.44,0),new THREE.Vector3(0.28,0.30,0.12),new THREE.Vector3(0.34,0.10,0.30),new THREE.Vector3(0.20,0.05,0.44)]);
  g.add(mesh(new THREE.TubeGeometry(hoseP,24,0.016,8,false),new THREE.MeshStandardMaterial({color:0x6d2020,roughness:.85}),0,0,0));
  g.position.set(x,0,z);g.rotation.y=rot||0;scene.add(g);return g;
}

function bottle(scene,x,y,z,h,col){
  const g=new THREE.Group();
  const m=new THREE.MeshStandardMaterial({color:col,roughness:.25,metalness:.05,transparent:true,opacity:.85});
  g.add(mesh(new THREE.CylinderGeometry(0.035,0.038,h,12),m,0,h/2,0));
  g.add(mesh(new THREE.CylinderGeometry(0.012,0.02,0.09,10),m,0,h+0.045,0));
  g.position.set(x,y,z);scene.add(g);return g;
}

function buildBackground(scene,env){
  // bar counter along back wall
  const woodMat=new THREE.MeshStandardMaterial({map:woodTex('#4a3220','#241608',[1,1]),roughness:.7});
  const counter=mesh(new THREE.BoxGeometry(3.2,1.05,0.55),woodMat,-2.1,0.525,-env.D/2+0.35);scene.add(counter);
  const ctop=mesh(new THREE.BoxGeometry(3.3,0.06,0.62),new THREE.MeshStandardMaterial({color:0x1d1410,roughness:.4,metalness:.3}),-2.1,1.08,-env.D/2+0.35);scene.add(ctop);
  // shelves
  for(let s=0;s<2;s++){
    scene.add(mesh(new THREE.BoxGeometry(2.6,0.04,0.26),woodMat,-2.2,1.55+s*0.42,-env.D/2+0.16));
    for(let i=0;i<11;i++)bottle(scene,-3.35+i*0.235,1.57+s*0.42,-env.D/2+0.16,0.26+s*0.02,[0x3a5a2a,0x6b3a12,0x2a4a6a,0x7a5a20][i%4]);
  }
  // TV on the right of back wall
  const tvBody=mesh(new THREE.BoxGeometry(0.86,0.52,0.07),new THREE.MeshStandardMaterial({color:0x14110e,roughness:.6}),1.55,2.05,-env.D/2+0.09);scene.add(tvBody);
  const tvScreen=mesh(new THREE.PlaneGeometry(0.76,0.43),new THREE.MeshStandardMaterial({color:0x2a4a6a,emissive:0x2f6fa8,emissiveIntensity:1.5,roughness:.3}),1.55,2.05,-env.D/2+0.055);scene.add(tvScreen);
  const tvLight=new THREE.PointLight(0x3f7fd0,2.2,5,2);tvLight.position.set(1.55,2.0,-env.D/2+0.5);scene.add(tvLight);
  // poster
  const poster=tex(512,720,(x,w,h)=>{
    x.fillStyle='#0e2a24';x.fillRect(0,0,w,h);
    x.strokeStyle='#c9a24a';x.lineWidth=8;x.strokeRect(20,20,w-40,h-40);
    x.fillStyle='#d8b25a';x.textAlign='center';x.font='700 86px AmiriX, serif';
    x.fillText('قهوة',w/2,190);x.fillText('الكدابين',w/2,290);
    drawCrescentStar(x,w/2,400,1.1,'#c9a24a');
    x.font='700 40px CairoX, sans-serif';x.fillStyle='#e8dcc0';
    x.fillText('الكدب مسموح',w/2,530);x.fillText('بس متتكشفش',w/2,585);
  });
  const pm=mesh(new THREE.PlaneGeometry(0.62,0.87),new THREE.MeshStandardMaterial({map:poster,roughness:.95}),-3.1,1.95,-env.D/2+0.03);scene.add(pm);
  // door on the right wall with street light
  const door=mesh(new THREE.BoxGeometry(0.06,2.1,0.95),new THREE.MeshStandardMaterial({color:0x2a3a2e,roughness:.8}),env.W/2-0.05,1.05,1.7);scene.add(door);
  const doorLight=new THREE.PointLight(0x6a8fbf,3.0,7,2);doorLight.position.set(env.W/2-0.5,1.7,1.7);scene.add(doorLight);
  const spill=mesh(new THREE.PlaneGeometry(1.3,1.9),new THREE.MeshBasicMaterial({color:0x2a3f5e,transparent:true,opacity:.25}),env.W/2-0.12,1.05,1.7);spill.rotation.y=-Math.PI/2;scene.add(spill);
  // mashrabiya window on the right wall with street light behind it
  const mash=tex(512,640,(x,w,h)=>{
    x.fillStyle='#0a0d10';x.fillRect(0,0,w,h);
    x.fillStyle='#c9a24a';
    const n=9,sx=w/n,sy=h/n;
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){
      x.globalAlpha=.9;x.fillRect(i*sx+sx*0.10,j*sy+sy*0.10,sx*0.80,sy*0.12);
      x.fillRect(i*sx+sx*0.10,j*sy+sy*0.10,sx*0.12,sy*0.80);
      x.globalAlpha=.55;x.beginPath();x.arc(i*sx+sx*0.55,j*sy+sy*0.55,sx*0.18,0,6.3);x.stroke();
    }
    x.globalAlpha=1;x.strokeStyle='#8a6a26';x.lineWidth=14;x.strokeRect(7,7,w-14,h-14);
  });
  const win=mesh(new THREE.PlaneGeometry(1.05,1.35),new THREE.MeshStandardMaterial({map:mash,roughness:.9,emissive:0x1a2a3a,emissiveIntensity:.35}),env.W/2-0.04,2.0,-1.5);
  win.rotation.y=-Math.PI/2;scene.add(win);
  const winLight=new THREE.PointLight(0xffb066,2.6,4,2);winLight.position.set(env.W/2-0.45,1.95,-1.5);scene.add(winLight);
  // wall bulb on the right
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(0.045,12,10),new THREE.MeshStandardMaterial({color:0xffe0b0,emissive:0xffb45a,emissiveIntensity:3}));
  bulb.position.set(env.W/2-0.12,2.45,-0.2);scene.add(bulb);
  const bulbL=new THREE.PointLight(0xffa850,3.0,5,2);bulbL.position.set(env.W/2-0.3,2.4,-0.2);scene.add(bulbL);
  // backgammon board on a side stool
  const bgTex=tex(512,320,(x,w,h)=>{
    x.fillStyle='#4a2f1c';x.fillRect(0,0,w,h);
    x.fillStyle='#e8dcc0';x.fillRect(10,10,w-20,h-20);
    for(let i=0;i<12;i++){
      const col=i<6?i:11-i, cx=30+ (i%6)*36 + (i<6?0:0);
      const top=i<6;
      x.fillStyle=(i%2)?'#7a1f1f':'#1f3a5a';
      const bx=30+(i%6)*37;
      x.beginPath();
      if(top){x.moveTo(bx,20);x.lineTo(bx+30,20);x.lineTo(bx+15,120);}
      else{x.moveTo(bx,h-20);x.lineTo(bx+30,h-20);x.lineTo(bx+15,h-120);}
      x.closePath();x.fill();
    }
    x.fillStyle='#3a2416';x.fillRect(w/2-8,10,16,h-20);
    x.strokeStyle='#b08a3c';x.lineWidth=4;x.strokeRect(10,10,w-20,h-20);
  });
  const bg=mesh(new THREE.BoxGeometry(0.62,0.03,0.40),new THREE.MeshStandardMaterial({map:bgTex,roughness:.7}),-1.95,0.62,-1.85);
  bg.rotation.y=0.5;scene.add(bg);
  scene.add(mesh(new THREE.CylinderGeometry(0.22,0.24,0.6,12),new THREE.MeshStandardMaterial({color:0x2b1e14,roughness:.9}),-1.95,0.30,-1.85));
  // (old primitive patrons and bartender removed - nothing from the old build stays in frame)
  // ceiling fan-ish hanging bulb over the bar
  lantern(scene,-2.2,2.35,-2.2,0.8,0xffb45a,3.2,false);
  lantern(scene,-1.2,2.3,-2.9,0.55,0xff9a3a,1.6,false);
}

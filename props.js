// ---------- table props ----------
const PORC=new THREE.MeshStandardMaterial({color:0xf1e7d6,roughness:.35,metalness:.02});
const COFFEE=new THREE.MeshStandardMaterial({color:0x2a1206,roughness:.25,metalness:.1});

function finjan(full){
  const g=new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.026,0.019,0.040,18),PORC,0,0.020,0));
  const h=new THREE.Mesh(new THREE.TorusGeometry(0.011,0.0035,8,14),PORC);
  h.position.set(0.030,0.024,0);h.rotation.y=Math.PI/2;g.add(h);
  g.add(mesh(new THREE.CylinderGeometry(0.024,0.024,0.004,18),new THREE.MeshStandardMaterial({color:0xd8cbb4,roughness:.4}),0,0.041,0));
  if(full!==false){
    const c=mesh(new THREE.CylinderGeometry(0.021,0.021,0.002,18),COFFEE,0,0.039,0);g.add(c);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.048,0.052,0.008,22),PORC,0,0.004,0));
  return g;
}
function tray(nCups,x,y,z,rot){
  const g=new THREE.Group();
  const brass=new THREE.MeshStandardMaterial({map:brassTex(),roughness:.52,metalness:.62});
  g.add(mesh(new THREE.CylinderGeometry(0.235,0.235,0.008,40),brass,0,0.004,0));
  const rim=new THREE.Mesh(new THREE.TorusGeometry(0.235,0.012,10,44),brass);rim.rotation.x=Math.PI/2;rim.position.y=0.010;g.add(rim);
  for(let i=0;i<nCups;i++){
    const a=i/nCups*Math.PI*2+0.4;
    const c=finjan(true);c.position.set(Math.cos(a)*0.135,0.010,Math.sin(a)*0.135);g.add(c);
  }
  // empty cups tipped at the tray edge (already drunk)
  g.position.set(x,y,z);g.rotation.y=rot||0;
  return g;
}
function teaGlass(x,y,z){
  const g=new THREE.Group();
  const glassM=new THREE.MeshStandardMaterial({color:0xdfe8e4,roughness:.08,metalness:.0,transparent:true,opacity:.45});
  const teaM=new THREE.MeshStandardMaterial({color:0x8a3a0c,roughness:.2,transparent:true,opacity:.9});
  g.add(mesh(new THREE.CylinderGeometry(0.026,0.020,0.082,16),glassM,0,0.041,0));
  g.add(mesh(new THREE.CylinderGeometry(0.024,0.019,0.062,16),teaM,0,0.033,0));
  g.add(mesh(new THREE.CylinderGeometry(0.042,0.045,0.006,20),PORC,0,0.003,0));
  g.position.set(x,y,z);return g;
}
function ashtray(x,y,z){
  const g=new THREE.Group();
  const gl=new THREE.MeshStandardMaterial({color:0x2b2620,roughness:.15,metalness:.2,transparent:true,opacity:.75});
  g.add(mesh(new THREE.CylinderGeometry(0.062,0.055,0.020,22),gl,0,0.010,0));
  g.add(mesh(new THREE.CylinderGeometry(0.050,0.048,0.004,22),new THREE.MeshStandardMaterial({color:0x17130f,roughness:.9}),0,0.021,0));
  // cigarette butt
  const cig=mesh(new THREE.CylinderGeometry(0.0042,0.0042,0.048,8),new THREE.MeshStandardMaterial({color:0xe8e2d2,roughness:.9}),0.012,0.024,0.006);
  cig.rotation.z=Math.PI/2;cig.rotation.y=0.5;g.add(cig);
  const ash=mesh(new THREE.CylinderGeometry(0.0045,0.0045,0.010,8),new THREE.MeshStandardMaterial({color:0x2a2622,roughness:1}),0.036,0.024,0.012);ash.rotation.z=Math.PI/2;g.add(ash);
  g.position.set(x,y,z);return g;
}
function cigPack(x,y,z,rot){
  const t=tex(256,384,(c,w,h)=>{
    c.fillStyle='#7a1414';c.fillRect(0,0,w,h);
    c.fillStyle='#e8dcc0';c.fillRect(14,14,w-28,60);
    c.fillStyle='#7a1414';c.textAlign='center';c.font='700 42px CairoX, sans-serif';c.fillText('كليوباترا',w/2,58);
    c.fillStyle='#d8b25a';c.font='700 30px CairoX, sans-serif';c.fillText('سجائر',w/2,200);
    c.strokeStyle='#d8b25a';c.lineWidth=3;c.strokeRect(14,90,w-28,h-110);
  });
  const g=new THREE.Group();
  g.add(mesh(new THREE.BoxGeometry(0.058,0.086,0.021),new THREE.MeshStandardMaterial({map:t,roughness:.65}),0,0.043,0));
  g.position.set(x,y,z);g.rotation.y=rot||0;return g;
}
function masbaha(x,y,z,rot){
  const g=new THREE.Group();
  const beadM=new THREE.MeshStandardMaterial({color:0x2a1a10,roughness:.35,metalness:.15});
  for(let i=0;i<30;i++){
    const a=i/30*Math.PI*2;
    const b=mesh(new THREE.SphereGeometry(0.0062,10,8),beadM,Math.cos(a)*0.055,0.006,Math.sin(a)*0.055);
    g.add(b);
  }
  g.add(mesh(new THREE.CylinderGeometry(0.005,0.005,0.02,8),new THREE.MeshStandardMaterial({color:0xc9a24a,metalness:.9,roughness:.3}),0.058,0.010,0));
  g.position.set(x,y,z);g.rotation.y=rot||0;return g;
}
function dominoes(x,y,z,rot){
  const g=new THREE.Group();
  const ivory=new THREE.MeshStandardMaterial({color:0xe8dcc0,roughness:.5});
  for(let i=0;i<3;i++){
    const d=mesh(new THREE.BoxGeometry(0.024,0.008,0.048),ivory,0,0.004+i*0.0085,0);
    d.rotation.y=i*0.28;g.add(d);
  }
  g.position.set(x,y,z);g.rotation.y=rot||0;return g;
}
function smokeSprite(scene,x,y,z,scale,opacity,rot){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex(),color:0xe8ddc8,transparent:true,opacity:opacity,depthWrite:false,blending:THREE.NormalBlending}));
  s.position.set(x,y,z);s.scale.set(scale,scale*1.3,1);s.material.rotation=rot||0;scene.add(s);return s;
}
function dustMotes(scene,cx,cy,cz,r,count){
  const g=new THREE.BufferGeometry();
  const pos=new Float32Array(count*3);
  for(let i=0;i<count;i++){
    const a=Math.random()*6.3, rr=Math.pow(Math.random(),.6)*r;
    pos[i*3]=cx+Math.cos(a)*rr;pos[i*3+1]=cy+(Math.random()-.5)*r*0.8;pos[i*3+2]=cz+Math.sin(a)*rr;
  }
  g.setAttribute('position',new THREE.BufferAttribute(pos,3));
  const m=new THREE.PointsMaterial({color:0xffcf9a,size:0.0042,transparent:true,opacity:.32,depthWrite:false,blending:THREE.AdditiveBlending,sizeAttenuation:true});
  const p=new THREE.Points(g,m);scene.add(p);return p;
}

function seedsPlate(x,y,z){
  const g=new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.062,0.052,0.012,20),PORC,0,0.006,0));
  g.add(mesh(new THREE.CylinderGeometry(0.054,0.050,0.004,20),new THREE.MeshStandardMaterial({color:0x4a3a22,roughness:1}),0,0.012,0));
  const seedM=new THREE.MeshStandardMaterial({color:0x9a7a3a,roughness:.85});
  const nutM=new THREE.MeshStandardMaterial({color:0xb08a5a,roughness:.8});
  for(let i=0;i<48;i++){
    const a=Math.random()*6.3,r=Math.random()*0.046;
    const s=mesh(new THREE.SphereGeometry(0.0042,6,5),i%3?seedM:nutM,Math.cos(a)*r,0.016+Math.random()*0.004,Math.sin(a)*r);
    s.scale.set(1.5,.55,.85);s.rotation.y=Math.random()*3.14;g.add(s);
  }
  g.position.set(x,y,z);return g;
}

function glow(scene,x,y,z,size,opacity,color){
  const s=new THREE.Sprite(new THREE.SpriteMaterial({map:smokeTex(),color:color,transparent:true,opacity:opacity,depthWrite:false,blending:THREE.AdditiveBlending}));
  s.position.set(x,y,z);s.scale.set(size,size,1);scene.add(s);return s;
}

// ===== reference-matched props (round table, gold + burgundy + felt) =====
const GOLD=new THREE.MeshStandardMaterial({color:0xd8a53c,roughness:.22,metalness:1.0});
const GOLD_D=new THREE.MeshStandardMaterial({color:0xa87a24,roughness:.34,metalness:1.0});
const BURG=new THREE.MeshStandardMaterial({color:0x5e1220,roughness:.62});
const FELT_M=new THREE.MeshStandardMaterial({color:0x1d5a38,roughness:.95});

function goldPedestal(x,y,z,h){
  const g=new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(0.030,0.036,0.006,20),GOLD,0,0.003,0));
  g.add(mesh(new THREE.CylinderGeometry(0.018,0.026,0.010,20),GOLD_D,0,0.010,0));
  g.add(mesh(new THREE.CylinderGeometry(0.030,0.024,0.006,20),GOLD,0,0.018,0));
  const hh=h||0.024; if(hh>0.02) g.add(mesh(new THREE.CylinderGeometry(0.022,0.022,hh-0.02,16),GOLD_D,0,0.010+hh/2,0));
  g.position.set(x,y,z);return g;
}
function teaGlassGold(x,y,z){
  const g=new THREE.Group();
  const glass=new THREE.MeshStandardMaterial({color:0xdfe9e4,roughness:.05,metalness:0,transparent:true,opacity:.30});
  const tea=new THREE.MeshStandardMaterial({color:0x6e2a08,roughness:.15,transparent:true,opacity:.92});
  const ped=goldPedestal(0,0,0,0.030);g.add(ped);
  const base=0.040;
  g.add(mesh(new THREE.CylinderGeometry(0.024,0.017,0.052,18,1,true),glass,0,base+0.026,0));
  g.add(mesh(new THREE.CylinderGeometry(0.022,0.016,0.040,18),tea,0,base+0.020,0));
  g.add(mesh(new THREE.CylinderGeometry(0.025,0.025,0.003,18),glass,0,base+0.052,0));
  g.add(mesh(new THREE.TorusGeometry(0.0245,0.0018,6,18),glass,0,base+0.052,0).rotateX(Math.PI/2));
  g.position.set(x,y,z);return g;
}
function dallah(x,y,z,s){
  const g=new THREE.Group();
  const body=mesh(new THREE.SphereGeometry(0.070,24,18),GOLD,0,0.085,0);
  body.scale.set(1,1.18,1);g.add(body);
  g.add(mesh(new THREE.CylinderGeometry(0.030,0.046,0.030,20),GOLD_D,0,0.012,0));
  g.add(mesh(new THREE.CylinderGeometry(0.026,0.032,0.016,20),GOLD,0,0.150,0));
  const lid=mesh(new THREE.ConeGeometry(0.026,0.034,18),GOLD,0,0.172,0);g.add(lid);
  g.add(mesh(new THREE.SphereGeometry(0.010,12,10),GOLD,0,0.194,0));
  // spout: curved, front
  const sp=mesh(new THREE.CylinderGeometry(0.007,0.013,0.10,12),GOLD,0,0.108,0.082);
  sp.rotation.x=0.72;g.add(sp);
  g.add(mesh(new THREE.SphereGeometry(0.009,10,8),GOLD,0,0.140,0.124));
  // handle: back
  const h=new THREE.Mesh(new THREE.TorusGeometry(0.040,0.0065,8,18,Math.PI*1.1),GOLD);
  h.position.set(0,0.105,-0.062);h.rotation.set(Math.PI/2,0,0);h.rotation.z=0.35;g.add(h);
  g.scale.setScalar(s||1);
  g.position.set(x,y,z);return g;
}
function cardStack(x,y,z,n,rot){
  const g=new THREE.Group();
  for(let i=0;i<(n||5);i++){
    const c=mesh(new THREE.BoxGeometry(0.063,0.0018,0.088),BURG,0,0.001+i*0.0022,0);
    c.rotation.y=(Math.random()-.5)*0.12;
    g.add(c);
  }
  g.position.set(x,y,z);g.rotation.y=rot||0;return g;
}
function chipStack(x,y,z,n,color,rad){
  const g=new THREE.Group();
  const m=new THREE.MeshStandardMaterial({color:color,roughness:.42,metalness:.05});
  const m2=new THREE.MeshStandardMaterial({color:color,roughness:.3,metalness:.15});
  const r=rad||0.019;
  for(let i=0;i<n;i++){
    const c=mesh(new THREE.CylinderGeometry(r,r,0.0042,20),i%2?m2:m,0,0.0022+i*0.0046,0);
    c.rotation.y=Math.random()*0.4;g.add(c);
  }
  g.position.set(x,y,z);return g;
}
function goldCoin(x,y,z){
  const c=mesh(new THREE.CylinderGeometry(0.0125,0.0125,0.0022,18),GOLD,0,0.0011,0);
  c.rotation.set((Math.random()-.5)*0.14,Math.random()*3,(Math.random()-.5)*0.14);
  c.position.set(x,y,z);return c;
}
function goldBowl(x,y,z){
  const g=new THREE.Group();
  const bowl=mesh(new THREE.CylinderGeometry(0.056,0.030,0.028,26,1,true),GOLD,0,0.014,0);
  bowl.material=GOLD;bowl.material.side=THREE.DoubleSide;g.add(bowl);
  g.add(mesh(new THREE.CylinderGeometry(0.030,0.028,0.004,20),GOLD_D,0,0.003,0));
  const piece=new THREE.MeshStandardMaterial({color:0xe6d9bd,roughness:.62});
  for(let i=0;i<16;i++){
    const a=Math.random()*6.283,r=Math.random()*0.040;
    const p=mesh(new THREE.SphereGeometry(0.0085,10,8),piece,Math.cos(a)*r,0.021+Math.random()*0.008,Math.sin(a)*r);
    p.scale.set(1.25,0.72,0.95);p.rotation.y=Math.random()*3;g.add(p);
  }
  g.position.set(x,y,z);return g;
}
function revolver(x,y,z,rot){
  const g=new THREE.Group();
  const steel=new THREE.MeshStandardMaterial({color:0x2a2a2c,roughness:.34,metalness:.85});
  const wood=new THREE.MeshStandardMaterial({color:0x4a2a16,roughness:.6});
  g.add(mesh(new THREE.CylinderGeometry(0.0095,0.0095,0.115,16),steel,0,0.019,0).rotateX(Math.PI/2));
  g.add(mesh(new THREE.CylinderGeometry(0.010,0.010,0.045,16),steel,0,0.019,-0.052).rotateX(Math.PI/2));
  const cyl=mesh(new THREE.CylinderGeometry(0.024,0.024,0.032,18),steel,0,0.019,0.012);cyl.rotation.x=Math.PI/2;g.add(cyl);
  const grip=mesh(new THREE.BoxGeometry(0.018,0.062,0.026),wood,0,0.006,-0.070);grip.rotation.x=-0.28;g.add(grip);
  const guard=new THREE.Mesh(new THREE.TorusGeometry(0.014,0.0022,6,14,Math.PI),steel);
  guard.position.set(0,0.002,-0.016);guard.rotation.set(Math.PI/2,0,0);g.add(guard);
  g.position.set(x,y,z);g.rotation.y=rot||0;g.rotation.z=0.06;return g;
}
function goldCoaster(x,y,z,r){
  const g=new THREE.Group();
  g.add(mesh(new THREE.CylinderGeometry(r||0.085,r||0.085,0.004,32),GOLD,0,0.002,0));
  const rim=new THREE.Mesh(new THREE.TorusGeometry((r||0.085)-0.003,0.004,8,32),GOLD_D);rim.rotation.x=Math.PI/2;rim.position.y=0.004;g.add(rim);
  g.position.set(x,y,z);return g;
}
function leatherStrap(x,y,z,rot,len){
  const g=new THREE.Group();
  const m=new THREE.MeshStandardMaterial({color:0x2a1a10,roughness:.72});
  const L=len||0.10;
  for(let i=0;i<6;i++){
    const b=mesh(new THREE.BoxGeometry(L,0.004,0.014),m,0,0.003,-0.03+i*0.012);
    b.rotation.y=Math.sin(i*0.9)*0.10;g.add(b);
  }
  g.position.set(x,y,z);g.rotation.y=rot||0;return g;
}

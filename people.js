// ---------- people ----------
const MATS={};
function fabricTex(base,stripe,stripes,noise){
  return tex(512,512,(x,w,h)=>{
    x.fillStyle=base;x.fillRect(0,0,w,h);
    if(stripes){
      for(let i=0;i<stripes;i++){
        const bw=w/stripes;
        x.fillStyle=stripe;x.fillRect(i*bw+bw*0.62,0,bw*0.16,h);
      }
    }
    for(let i=0;i<2600;i++){
      x.fillStyle='rgba(0,0,0,'+rnd(.02,.07).toFixed(3)+')';
      x.fillRect(Math.random()*w,Math.random()*h,rnd(1,3),rnd(1,2));
    }
    for(let i=0;i<400;i++){
      x.fillStyle='rgba(255,255,255,'+rnd(.01,.05).toFixed(3)+')';
      x.fillRect(Math.random()*w,Math.random()*h,1,1);
    }
  });
}
const FAB={};
function M(name,color,rough,metal){if(MATS[name])return MATS[name];const m=new THREE.MeshStandardMaterial({color:color,roughness:rough===undefined?.9:rough,metalness:metal||0});MATS[name]=m;return m;}
function fabric(name,base,stripe,stripes){
  if(FAB[name])return FAB[name];
  const m=new THREE.MeshStandardMaterial({map:fabricTex(base,stripe,stripes),roughness:.96});
  FAB[name]=m;return m;
}
function mesh(geo,mat,x,y,z){const m=new THREE.Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.castShadow=true;m.receiveShadow=true;return m;}
function limb(a,b,r1,r2,mat){
  const A=new THREE.Vector3(...a),B=new THREE.Vector3(...b);
  const d=new THREE.Vector3().subVectors(B,A),len=d.length();
  const g=new THREE.CylinderGeometry(r2,r1,len,12,1,false);
  const m=new THREE.Mesh(g,mat);m.castShadow=true;m.receiveShadow=true;
  m.position.copy(A).addScaledVector(d,.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());
  return m;
}
function sphere(r,mat,x,y,z,sx,sy,sz){const m=new THREE.Mesh(new THREE.SphereGeometry(r,20,16),mat);m.position.set(x,y,z);m.scale.set(sx||1,sy||1,sz||1);m.castShadow=true;m.receiveShadow=true;return m;}

// seated character. origin at floor, faces +z
function seatedPerson(o){
  o=o||{};
  const g=new THREE.Group();
  const skin=M('skin'+(o.skin||'a'),o.skin||0xb9865c,.78);
  const robe=o.robeMat?o.robeMat:M('robe'+(o.robe||'w'),o.robe||0xe6dfcd,.95);
  const dark=M('dark',0x2a241f,.95);
  const seatY=0.44;
  // torso
  const torso=mesh(new THREE.CylinderGeometry(o.shoulder||0.152,(o.shoulder||0.152)+0.085,0.70,18),robe,0,seatY+0.36,0.02);
  torso.rotation.x=-0.06;g.add(torso);
  // shoulders
  g.add(sphere(0.138,robe,0,seatY+0.695,0.02,1.10,.46,.84));
  const collar=new THREE.Mesh(new THREE.TorusGeometry(0.056,0.012,8,16),M('collar'+(o.robe||'w'),o.robe||0xe6dfcd,.95));
  collar.position.set(0,seatY+0.735,0.02);collar.rotation.x=Math.PI/2;g.add(collar);
  // lap
  const lap=mesh(new THREE.BoxGeometry(0.40,0.13,0.44),robe,0,seatY+0.04,0.24);
  lap.rotation.x=0.08;g.add(lap);
  // knees + shins
  [-0.11,0.11].forEach(sx=>{
    g.add(limb([sx,seatY+0.02,0.40],[sx*1.05,0.07,0.46],0.062,0.052,dark));
    g.add(mesh(new THREE.BoxGeometry(0.10,0.06,0.19),M('shoe',0x211a15,.9),sx*1.05,0.035,0.52));
  });
  // neck & head
  g.add(limb([0,seatY+0.70,0.01],[0,seatY+0.80,0.03],0.056,0.050,skin));
  const head=sphere(0.091,skin,0,seatY+0.866,0.03,1.03,1.16,1.06);g.add(head);
  g.add(sphere(0.032,skin,0,seatY+0.796,0.080,1.30,.72,.95)); // chin
  // jaw / cheeks
  g.add(sphere(0.078,skin,0,seatY+0.805,0.048,1.06,.82,.96));
  // ears
  g.add(sphere(0.023,skin,-0.104,seatY+0.875,0.018,.7,1.2,.8));
  g.add(sphere(0.023,skin,0.104,seatY+0.875,0.018,.7,1.2,.8));
  // nose
  const nose=new THREE.Mesh(new THREE.ConeGeometry(0.024,0.062,8),skin);
  nose.position.set(0,seatY+0.856,0.122);nose.rotation.x=Math.PI*0.52;nose.castShadow=true;g.add(nose);
  // eye sockets (shadow)
  g.add(sphere(0.029,M('socket',0x8a5630,.95),-0.046,seatY+0.895,0.078,.95,.68,.5));
  g.add(sphere(0.029,M('socket',0x8a5630,.95),0.046,seatY+0.895,0.078,.95,.68,.5));
  // eyes
  const white=M('eyew',0xf6efe2,.35), pupil=M('pupil',0x140f0a,.3);
  [-0.046,0.046].forEach(sx=>{
    g.add(sphere(0.0205,white,sx,seatY+0.897,0.096,.95,1,.66));
    g.add(sphere(0.0118,pupil,sx,seatY+0.895,0.110,.95,1,.62));
    const glint=new THREE.Mesh(new THREE.SphereGeometry(0.0034,6,6),new THREE.MeshBasicMaterial({color:0xfff3dc}));
    glint.position.set(sx-0.004,seatY+0.901,0.117);g.add(glint);
    const brow=mesh(new THREE.BoxGeometry(0.048,0.010,0.014),M('brow',o.brow||0x2b211a,.9),sx,seatY+0.921,0.102);
    brow.rotation.z=sx>0?-0.16:0.16;g.add(brow);
  });
  // mouth line
  g.add(mesh(new THREE.BoxGeometry(0.040,0.006,0.008),M('mouth',0x53251c,.9),0,seatY+0.786,0.107));
  // moustache / beard
  if(o.moustache!==false){
    const mst=sphere(0.030,M('hair',o.hair||0x2b211a,.9),0,seatY+0.828,0.104,1.55,.40,.7);g.add(mst);
  }
  if(o.beard){
    const bm=M('beard',o.beardColor||0xe8e4da,.98);
    g.add(sphere(0.058,bm,0,seatY+0.792,0.058,1.08,1.05,1.02));
    g.add(sphere(0.042,bm,0,seatY+0.750,0.072,1.20,.80,.92));
  }
  if(o.hat==='skullcap'){
    const cap=sphere(0.088,M('cap',o.hatColor||0xf2ede1,.9),0,seatY+0.945,0.02,1.02,.55,1.02);g.add(cap);
  }
  if(o.hat==='cap'){
    const cap=sphere(0.095,M('cap',o.hatColor||0x2f3a4a,.9),0,seatY+0.945,0.02,1.02,.62,1.02);g.add(cap);
    const brim=mesh(new THREE.CylinderGeometry(0.075,0.075,0.012,14,1,false,0,Math.PI),M('cap',o.hatColor||0x2f3a4a,.9),0,seatY+0.945,0.085);
    brim.rotation.x=0.15;brim.rotation.y=Math.PI;g.add(brim);
  }
  if(o.hat==='turban'){
    const t=mesh(new THREE.TorusGeometry(0.085,0.032,10,18),M('cap',o.hatColor||0xe8e2d2,.95),0,seatY+0.935,0.02);
    t.rotation.x=Math.PI/2;g.add(t);
    g.add(sphere(0.07,M('cap',o.hatColor||0xe8e2d2,.95),0,seatY+0.95,0.02,1,.6,1));
  }
  if(!o.hat){
    g.add(sphere(0.090,M('hair',o.hair||0x2b211a,.95),0,seatY+0.905,0.012,1.03,.72,1.05));
  }
  if(o.hairSide){
    g.add(sphere(0.075,M('hair',o.hair||0x2b211a,.9),0,seatY+0.905,0.0,1.1,.7,1.05));
  }
  // arms resting on table
  [-1,1].forEach(s=>{
    const sh=[s*0.20,seatY+0.66,0.02], el=[s*0.25,seatY+0.36,0.20], hd=[s*0.21,seatY+0.34,0.50];
    g.add(limb(sh,el,0.062,0.052,robe));
    g.add(limb(el,hd,0.045,0.038,o.sleeves?robe:skin));
    const hand=mesh(new THREE.BoxGeometry(0.052,0.020,0.062),skin,hd[0],hd[1]-0.004,hd[2]+0.012);
    hand.rotation.y=s*0.16;g.add(hand);
    for(let fi=0;fi<3;fi++){
      const fg=mesh(new THREE.BoxGeometry(0.011,0.014,0.030),skin,hd[0]+s*(fi-1)*0.014,hd[1]-0.006,hd[2]+0.048);
      fg.rotation.x=-0.25;g.add(fg);
    }
  });
  g.userData.headY=seatY+0.86;
  return g;
}
function standingPerson(o){
  o=o||{};
  const g=new THREE.Group();
  const skin=M('skin'+(o.skin||'a'),o.skin||0xb9865c,.78);
  const robe=o.robeMat?o.robeMat:M('robe'+(o.robe||'w'),o.robe||0xe6dfcd,.95);
  g.add(mesh(new THREE.CylinderGeometry(0.17,0.28,1.18,16),robe,0,0.72,0));
  g.add(sphere(0.145,robe,0,1.34,0,1.2,.55,.9));
  g.add(limb([0,1.36,0],[0,1.44,0.01],0.05,0.048,skin));
  const head=sphere(0.098,skin,0,1.52,0.02,1,1.1,1.02);g.add(head);
  const white=M('eyew',0xf3ece0,.5),pupil=M('pupil',0x1a1410,.4);
  [-0.042,0.042].forEach(sx=>{g.add(sphere(0.015,white,sx,1.55,0.09,.9,1,.7));g.add(sphere(0.008,pupil,sx,1.548,0.10,.9,1,.6));});
  const nose=new THREE.Mesh(new THREE.ConeGeometry(0.02,0.05,8),skin);nose.position.set(0,1.515,0.105);nose.rotation.x=Math.PI*0.52;g.add(nose);
  g.add(sphere(0.028,M('hair',0x241c15,.9),0,1.48,0.09,1.4,.4,.7));
  if(o.hat==='skullcap')g.add(sphere(0.088,M('cap',o.hatColor||0xf2ede1,.9),0,1.60,0.02,1.02,.55,1.02));
  // arms
  g.add(limb([-0.19,1.30,0],[-0.26,1.02,0.14],0.055,0.045,robe));
  g.add(limb([-0.26,1.02,0.14],[-0.30,0.92,0.30],0.042,0.035,skin));
  g.add(limb([0.19,1.30,0],[0.27,1.06,0.12],0.055,0.045,robe));
  g.add(limb([0.27,1.06,0.12],[0.29,0.95,0.30],0.042,0.035,skin));
  g.userData.headY=1.52;
  return g;
}
// player's hand holding a fan of cards, built in camera space
function handWithCards(faces,opts){
  opts=opts||{};
  const g=new THREE.Group();
  const skin=M('skinHand',opts.skin||0xa5713f,.72);
  const sleeve=M('sleeve',0x2f3a46,.95);
  // forearm going off-screen, then wrist and palm
  const fore=limb([0.10,-0.075,0.10],[0.012,-0.006,0.0],0.030,0.024,skin);
  g.add(fore);
  g.add(limb([0.16,-0.11,0.16],[0.10,-0.072,0.10],0.036,0.031,sleeve));
  const palm=mesh(new THREE.BoxGeometry(0.062,0.020,0.072),skin,0,0,0.004);
  palm.rotation.x=-0.18;g.add(palm);
  // cards fanned, faces toward the camera
  const n=faces.length;
  const fan=new THREE.Group();
  faces.forEach((f,i)=>{
    const c=makeCard(f);
    const t=(i-(n-1)/2);
    const card=new THREE.Group();card.add(c);
    c.position.y=0.045;
    card.rotation.z=-t*0.150;
    card.rotation.y=t*0.030;
    card.rotation.x=-0.06;
    card.position.set(t*0.028,0.016+t*0.007,-0.002*Math.abs(t));
    fan.add(card);
  });
  fan.rotation.set(-0.10,0,0);
  g.add(fan);
  // fingers curling over the front of the fan
  for(let i=0;i<4;i++){
    const f=mesh(new THREE.BoxGeometry(0.016,0.020,0.040),skin,-0.026+i*0.0175,0.030,0.036);
    f.rotation.set(-0.55,0,0.06);g.add(f);
    const tip=mesh(new THREE.BoxGeometry(0.015,0.017,0.022),skin,-0.026+i*0.0175,0.012,0.058);
    tip.rotation.set(-1.15,0,0.06);g.add(tip);
  }
  const thumb=mesh(new THREE.BoxGeometry(0.020,0.017,0.048),skin,-0.040,0.016,0.024);
  thumb.rotation.set(-0.35,0,0.5);g.add(thumb);
  g.rotation.set(0.10,0.10,0.06);
  return g;
}
// open hand reaching for a cup
function openHand(opts){
  opts=opts||{};
  const g=new THREE.Group();
  const skin=M('skinHand',opts.skin||0xa5713f,.72);
  const palm=mesh(new THREE.BoxGeometry(0.082,0.03,0.095),skin,0,0,0);
  g.add(palm);
  for(let i=0;i<4;i++){
    const f=mesh(new THREE.BoxGeometry(0.018,0.019,0.055),skin,-0.028+i*0.019,0.002,-0.070);
    f.rotation.x=0.45;g.add(f);
  }
  const thumb=mesh(new THREE.BoxGeometry(0.022,0.019,0.05),skin,0.048,0.006,-0.02);
  thumb.rotation.z=-0.5;g.add(thumb);
  return g;
}

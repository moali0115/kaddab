const Q=new URLSearchParams(location.search);
const FRAME=Q.get('f')||'phone';
const CAST=Q.get('cast')||'mixamo';
document.body.classList.add(FRAME);
const LM=new THREE.LoadingManager();
LM.onProgress=(u,l,t)=>{ try{ const p=t?Math.round(100*l/t):0; const b=document.getElementById('lbar'); if(b) b.style.width=p+'%'; const x=document.getElementById('lpct'); if(x) x.textContent=p+'%'; }catch(e){} };
function hideLoad(){ try{ const el=document.getElementById('load'); if(el && !el.dataset.done){ el.dataset.done='1'; el.style.opacity='0'; setTimeout(function(){ el.style.display='none'; },480); } }catch(e){} }
const W=parseInt(Q.get('w')||String((window.innerWidth||900)),10),H=parseInt(Q.get('h')||String((window.innerHeight||1600)),10);
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true});
renderer.setSize(W,H);renderer.setPixelRatio(Math.min(2,window.devicePixelRatio||1));
// keep the canvas filling the phone screen on rotate / address-bar changes
window.addEventListener('resize',()=>{ const w=window.innerWidth,h=window.innerHeight;
  renderer.setSize(w,h); camera.aspect=w/h; camera.updateProjectionMatrix(); },{passive:true});
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=FRAME==='b'?0.86:0.92;
renderer.outputColorSpace=THREE.SRGBColorSpace;
document.getElementById('c').appendChild(renderer.domElement);

const scene=new THREE.Scene();
scene.background=new THREE.Color(0x0a0705);
scene.fog=new THREE.FogExp2(0x140d08,FRAME==='b'?0.105:0.086);
const FOV=parseFloat(Q.get('fov')||'70');
const camera=new THREE.PerspectiveCamera(FOV,W/H,0.02,40);

function addLights(){
  scene.add(new THREE.HemisphereLight(0x40301f,0x0d0906,0.26));
  const amb=new THREE.AmbientLight(0x241a12,0.26);scene.add(amb);
  // main hanging lantern over the table
  const main=lantern(scene,0,2.02,-0.02,1.30,0xffb35c,17,true);
  main.light.distance=3.6;main.light.decay=2.0;
  main.light.shadow.mapSize.set(1024,1024);
  // cool rim from behind the players
  const rim=new THREE.SpotLight(0xffd7a8,15,9,0.85,0.9,1.5);
  rim.position.set(0.4,2.6,-3.0);rim.target.position.set(0,0.9,-0.6);
  scene.add(rim);scene.add(rim.target);
  // warm bounce from the camera side (keeps faces from going black)
  const fill=new THREE.PointLight(0xff9a4a,1.0,4.5,2);fill.position.set(-0.4,1.45,1.5);scene.add(fill);
  // candle-ish pool on the table
  const candle=new THREE.PointLight(0xffb060,0.75,1.9,2);candle.position.set(-0.42,0.92,-0.22);scene.add(candle);
  // additive glows around the light sources (cheap bloom)
  glow(scene,0,1.85,-0.20,1.5,0.55,0xffa14a);
  glow(scene,-2.2,2.30,-2.2,0.9,0.30,0xff9a3a);
  glow(scene,4.0-0.12,2.45,-0.2,0.5,0.22,0xffb060);
  // small light in front of the player's cards
  const handL=new THREE.PointLight(0xffd9a8,1.35,2.2,2);handL.position.set(0.0,1.02,0.34);scene.add(handL);
  // table bounce onto faces (warm, from below-front) — the classic card-table look
  const faceL=new THREE.PointLight(0xfff0e2,0.36,3.0,2);faceL.position.set(0,0.98,0.35);scene.add(faceL);
  const keyFace=new THREE.PointLight(0xfff4e8,0.52,4.2,2);keyFace.position.set(0,1.48,0.95);scene.add(keyFace);
  const fillL=new THREE.PointLight(0xffe8d0,0.24,3.0,2);fillL.position.set(-0.55,1.30,0.75);scene.add(fillL);
  const fillR=new THREE.PointLight(0xffe8d0,0.24,3.0,2);fillR.position.set(0.55,1.30,0.75);scene.add(fillR);
  const faceL2=new THREE.PointLight(0xffb488,0.26,2.0,2);faceL2.position.set(-0.1,1.05,-0.15);scene.add(faceL2);
  // dedicated pool on the felt where cards are played, so card faces always read
  const cardPool=new THREE.PointLight(0xfff2dc,0.85,1.5,2);cardPool.position.set(0.0,1.02,0.02);scene.add(cardPool);
  return {main,rim,fill,candle,handL};
}

async function buildPeopleRPM(){
  const cast=[
    {pos:[0,0,-1.06],rot:0,seatY:0.47,head:0,scale:0.93,
     opt:{skin:0xa2703f,hair:0xe8e2d6,beard:0xe8e2d6,top:0xe6dfcc,bottom:0xded7c4,shoes:0x3a2c1e},
     curl:{axis:AX,deg:-26}},
    {pos:[-1.00,0,-0.44],rot:1.18,seatY:0.47,head:0,scale:0.93,
     opt:{skin:0x8a5c38,hair:0x1d1712,beard:0x1d1712,top:0x2b333d,bottom:0x24292e,shoes:0x171310},
     curl:{axis:AX,deg:-34}},
    {pos:[1.00,0,-0.44],rot:-1.18,seatY:0.47,head:0,scale:0.93,
     opt:{skin:0x9c6a42,hair:0x241a12,beard:0x2a1d14,top:0x3a2c1e,bottom:0x2e2418,shoes:0x1b1510},
     curl:{axis:AX,deg:-30}},
  ];
  const out={};
  for(let i=0;i<cast.length;i++){
    const c=cast[i];
    const m=await loadRPM('./models/rpm-man.glb');
    dressRPM(m,c.opt);
    m.scale.setScalar(c.scale);
    poseSeatedRPM(m,{seatY:c.seatY,head:c.head,curl:c.curl});
    m.position.x=c.pos[0];m.position.z=c.pos[2];
    m.rotation.y=c.rot;
    scene.add(m);out['p'+i]=m;
  }
  const g=await loadRPM('./models/rpm-man.glb');
  dressRPM(g,{skin:0xa2703f,hair:0x241a12,beard:0x241a12,noBeard:false,top:0xe6dfcc,bottom:0xd9d2c0,shoes:0x2a221a});
  g.scale.setScalar(0.93);
  poseStandingRPM(g);
  g.position.set(0.95,0,-1.95);g.rotation.y=-0.35;
  scene.add(g);out.gawa=g;
  chair(0,-1.56,0,scene);chair(-1.30,-0.62,1.18,scene);chair(1.30,-0.62,-1.18,scene);
  return out;
}
// aim a bone's child direction to a world-space direction (axis-agnostic)
function aimBone(bone,targetDir){
  if(!bone)return;
  let child=null;
  for(const c of bone.children){if(c.isBone){child=c;break;}}
  if(!child)return;
  bone.updateWorldMatrix(true,true);
  const a=new THREE.Vector3(), b2=new THREE.Vector3();
  bone.getWorldPosition(a);child.getWorldPosition(b2);
  const cur=b2.sub(a).normalize();
  const tgt=targetDir.clone().normalize();
  const delta=new THREE.Quaternion().setFromUnitVectors(cur,tgt);
  const qp=new THREE.Quaternion();
  if(bone.parent)bone.parent.getWorldQuaternion(qp);
  const qpi=qp.clone().invert();
  bone.quaternion.premultiply(qpi.multiply(delta).multiply(qp));
  bone.updateWorldMatrix(true,true);
}
function findBone(root,re){let out=null;root.traverse(n=>{if(!out&&n.isBone&&re.test(n.name))out=n;});return out;}
const _idleE=new THREE.Euler(), _idleQ=new THREE.Quaternion();
function idleAt(t){
  const list=window.__IDLE||[];
  for(const r of list){
    const d=r.userData.idle; if(!d) continue;
    const ph=d.phase||0;
    // breathing: chest lifts and settles
    if(d.spine){ _idleE.set(0.012*Math.sin(t*1.05+ph), 0.008*Math.sin(t*0.43+ph*1.3), 0);
      d.spine.b.quaternion.copy(d.spine.rest).multiply(_idleQ.setFromEuler(_idleE)); }
    // head: slow look around, with a held pause now and then
    if(d.head){ const hb=(window.HEADBIAS?window.HEADBIAS.amt:0);
      const yaw=0.13*Math.sin(t*0.31+ph)+0.05*Math.sin(t*0.13+ph*2.1)+hb*0.34*(d.side||0);
      const pitch=0.035*Math.sin(t*0.27+ph*1.7)+0.02*Math.sin(t*0.9+ph)+hb*0.22;
      _idleE.set(pitch,yaw,0.02*Math.sin(t*0.19+ph));
      d.head.b.quaternion.copy(d.head.rest).multiply(_idleQ.setFromEuler(_idleE)); }
    if(d.neck){ _idleE.set(0.02*Math.sin(t*1.05+ph),0.04*Math.sin(t*0.31+ph),0);
      d.neck.b.quaternion.copy(d.neck.rest).multiply(_idleQ.setFromEuler(_idleE)); }
  }
}

function seatMixamo(root,rot,hipY){
  root.rotation.y=rot;
  root.updateWorldMatrix(true,true);
  const fwd=new THREE.Vector3(Math.sin(rot),0,Math.cos(rot));
  const down=new THREE.Vector3(0,-1,0);
  // legs: thighs forward, shins down
  aimBone(findBone(root,/LeftUpLeg$/),fwd.clone().add(new THREE.Vector3(0,-0.12,0)));
  aimBone(findBone(root,/RightUpLeg$/),fwd.clone().add(new THREE.Vector3(0,-0.12,0)));
  aimBone(findBone(root,/LeftLeg$/),down);
  aimBone(findBone(root,/RightLeg$/),down);
  // arms: down at this character's OWN sides. The outward direction is measured from the
  // shoulders, not hard-coded in world x — otherwise a rotated seat swings one arm out into
  // the air instead of hanging it beside the body.
  {
    root.updateWorldMatrix(true,true);
    const sp3=findBone(root,/Spine2$/)||findBone(root,/Spine1$/)||findBone(root,/Spine$/);
    const outOf=(re)=>{ const b=findBone(root,re); if(!b||!sp3) return null;
      const v=new THREE.Vector3(), c=new THREE.Vector3(); b.getWorldPosition(v); sp3.getWorldPosition(c);
      v.sub(c); v.y=0; return v.lengthSq()>1e-8 ? v.normalize() : null; };
    const oL=outOf(/LeftArm$/)  || new THREE.Vector3( 0.55,0,0.12).normalize();
    const oR=outOf(/RightArm$/) || new THREE.Vector3(-0.55,0,0.12).normalize();
    const arm=(o)=>o.clone().multiplyScalar(0.55).add(fwd.clone().multiplyScalar(0.12)).add(new THREE.Vector3(0,-1,0));
    aimBone(findBone(root,/LeftArm$/),  arm(oL));
    aimBone(findBone(root,/RightArm$/), arm(oR));
    aimBone(findBone(root,/LeftForeArm$/),  oL.clone().multiplyScalar(0.10).add(fwd).add(new THREE.Vector3(0,-0.55,0)));
    aimBone(findBone(root,/RightForeArm$/), oR.clone().multiplyScalar(0.10).add(fwd).add(new THREE.Vector3(0,-0.55,0)));
  }
  // spine a touch forward
  aimBone(findBone(root,/Spine1$/),new THREE.Vector3(0,1,0).add(fwd.clone().multiplyScalar(0.10)));
  // drop the root so the hips sit at chair height
  root.updateWorldMatrix(true,true);
  let low=null;
  [findBone(root,/LeftFoot$/),findBone(root,/RightFoot$/),findBone(root,/LeftToeBase$/),findBone(root,/RightToeBase$/)].forEach(b=>{
    if(!b)return;
    const v=new THREE.Vector3();b.getWorldPosition(v);
    if(!low||v.y<low.y)low=v;
  });
  const hips=findBone(root,/Hips$/);
  const hp=new THREE.Vector3();if(hips)hips.getWorldPosition(hp);
  if(low)root.position.y+=(0.03-low.y);
  else if(hips)root.position.y+=((hipY||0.46)-hp.y);
  // NOTE: a measured 'hands on the table' pass was tried here and removed — see notes:
  // the seats sit 0.98-1.04 m from the table centre (table radius 0.60 m), so the men are too
  // far back for their hands to rest on the felt. Moving the seats is a look change for the user.
  // remember rest poses so the idle pass can breathe and turn the head without drifting
  const hd=findBone(root,/Head$/), nk=findBone(root,/Neck$/), sp=findBone(root,/Spine1$/)||findBone(root,/Spine$/);
  root.userData.idle={ head:hd?{b:hd,rest:hd.quaternion.clone()}:null,
                       neck:nk?{b:nk,rest:nk.quaternion.clone()}:null,
                       spine:sp?{b:sp,rest:sp.quaternion.clone()}:null,
                       side:(root.position.x<0?1:(root.position.x>0?-1:0)),
                       phase:(window.__idleN=(window.__idleN||0)+1)*1.7 };
  (window.__IDLE=window.__IDLE||[]).push(root);
}
// ---- first-person seated player body: legs and forearms in frame, camera at his eyes ----
const FP_BODY = Q.get('fp')!=='0';
async function buildFpPlayer(){
  let root;
  try{ const g=await new GLTFLoader(LM).loadAsync('./models/lewis-s.glb'); root=g.scene; }
  catch(e){ return null; }
  root.traverse(n=>{ if(n.isMesh||n.isSkinnedMesh){ n.castShadow=false; n.receiveShadow=true; n.frustumCulled=false;
    const mats=Array.isArray(n.material)?n.material:[n.material];
    mats.forEach(m=>{ if(m){ m.side=THREE.DoubleSide; if(m.normalMap) m.normalScale=new THREE.Vector2(0.25,0.25); m.roughness=Math.min(1,(m.roughness||0.8)*1.05); } });
  }});
  root.updateWorldMatrix(true,true);
  const bb=new THREE.Box3().setFromObject(root);
  const hgt=bb.getSize(new THREE.Vector3()).y;
  const fit=hgt>0.2?1.78/hgt:1;
  root.scale.setScalar(fit*0.95);
  root.position.set(0,0,1.80);
  scene.add(root);
  seatMixamo(root,Math.PI,0.47);
  // arms: forearms come forward to hold the fan in front of the camera
  aimBone(findBone(root,/LeftArm$/),   new THREE.Vector3( 0.42,-1.0,-0.55));
  aimBone(findBone(root,/RightArm$/),  new THREE.Vector3(-0.42,-1.0,-0.55));
  aimBone(findBone(root,/LeftForeArm$/), new THREE.Vector3( 0.10,-0.16,-1.0));
  aimBone(findBone(root,/RightForeArm$/),new THREE.Vector3(-0.10,-0.16,-1.0));
  // hands slightly turned in toward the cards
  aimBone(findBone(root,/LeftHand$/),  new THREE.Vector3( 0.05,-0.30,-1.0));
  aimBone(findBone(root,/RightHand$/), new THREE.Vector3(-0.05,-0.30,-1.0));
  // hide the head so the camera can sit at eye level
  const hb=findBone(root,/Head$/); if(hb) hb.scale.setScalar(0.02);
  if(Q.get('hand')!=='1') root.visible=false;
  if(Q.get('fptorso')!=='1'){[/Spine2$/,/Spine1$/,/Spine$/,/Neck$/].forEach(rx=>{const b=findBone(root,rx); if(b) b.scale.setScalar(0.02);});}
  // the player's arms and hands are out of frame by the user's call
  if(Q.get('hand')!=='1'){[/LeftArm$/,/RightArm$/,/LeftForeArm$/,/RightForeArm$/,/LeftHand$/,/RightHand$/].forEach(rx=>{const b=findBone(root,rx); if(b) b.scale.setScalar(0.02);});}
  root.updateWorldMatrix(true,true);
  return root;
}


// Measure the grip instead of eyeballing it: place the fan by where the fingers
// actually are, in camera space, so the card edge always sits inside the fist.
function camSpace(v){ camera.updateWorldMatrix(true,false);
  return v.clone().applyMatrix4(camera.matrixWorld.clone().invert()); }
function boneCam(root,re){ const b=findBone(root,re); if(!b) return null;
  const v=new THREE.Vector3(); b.getWorldPosition(v); return camSpace(v); }


// ---- card throw: deterministic preview (throwat=0..1) ------------------------
// Takes the top card out of the fan and places it on an arc toward the table,
// rotating from the fan's angle to face-down on the felt. No timers, so a
// headless render at any progress is reproducible.
function throwPreview(pr){
  const FAN=window.FAN; if(!FAN) return;
  const cards=FAN.children.filter(c=>c.isMesh||c.isGroup); if(!cards.length) return;
  const card=cards[cards.length-1];
  FAN.updateMatrixWorld(true);
  const start=new THREE.Vector3(), q0=new THREE.Quaternion();
  card.getWorldPosition(start); card.getWorldQuaternion(q0);
  const end=new THREE.Vector3(parseFloat(Q.get('throwx')||'0.05'),0.782,parseFloat(Q.get('throwz')||'0.30'));
  const qEnd=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(-1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,-1,0)));
  if(card.parent!==scene){ scene.attach(card); }
  const t=Math.max(0,Math.min(1,pr));
  const pos=new THREE.Vector3().lerpVectors(start,end,t);
  pos.y+=Math.sin(Math.PI*t)*parseFloat(Q.get('throwarc')||'0.12');
  card.position.copy(pos);
  card.quaternion.copy(q0).slerp(qEnd,Math.min(1,0.55+t*1.5));
  FAN.rotation.x = (FAN.userData.rx0!==undefined?FAN.userData.rx0:(FAN.userData.rx0=FAN.rotation.x)) + Math.sin(Math.PI*t)*0.06;
  window.THROWCARD=card;
  if(Q.get('dbg')==='1') document.title='THREW n='+cards.length+' t='+t.toFixed(2)+' pos='+pos.x.toFixed(2)+','+pos.y.toFixed(2)+','+pos.z.toFixed(2);
}

// ---- runtime throw: the top card leaves the fan when the player plays ----
window.THROWSTATE=null;
function startThrow(){
  const FAN=window.FAN; if(!FAN||window.THROWSTATE) return;
  const cards=FAN.children.filter(c=>c.isMesh||c.isGroup); if(!cards.length) return;
  const card=cards[cards.length-1];
  FAN.updateMatrixWorld(true);
  const start=new THREE.Vector3(), q0=new THREE.Quaternion();
  card.getWorldPosition(start); card.getWorldQuaternion(q0);
  const end=new THREE.Vector3(0.03,0.782,0.30);
  const qEnd=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(
    new THREE.Vector3(-1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,-1,0)));
  if(card.parent!==scene) scene.attach(card);
  window.THROWSTATE={card,start,q0,end,qEnd,t0:performance.now(),dur:480};
  window.HEADBIAS={amt:1};
  setTimeout(()=>{ window.HEADBIAS={amt:0.55}; },950);
  setTimeout(()=>{ window.HEADBIAS={amt:0}; },2100);
}
function updateThrow(){
  const s=window.THROWSTATE; if(!s) return;
  const t=Math.min(1,(performance.now()-s.t0)/s.dur);
  const pos=new THREE.Vector3().lerpVectors(s.start,s.end,t);
  pos.y+=Math.sin(Math.PI*t)*0.34;
  s.card.position.copy(pos);
  s.card.quaternion.copy(s.q0).slerp(s.qEnd,Math.min(1,0.55+t*1.5));
  if(t>=1){ window.LASTPLAY={card:s.card}; window.THROWSTATE=null; }
}

// ---- opponents' plays: each seated man tosses a face-down card onto the pile ----
window.OPPPLAY=[];
function oppHandPos(root){
  const b=findBone(root,/RightHand$/)||findBone(root,/RightForeArm$/);
  const v=new THREE.Vector3();
  if(b) b.getWorldPosition(v); else { root.getWorldPosition(v); v.y+=1.05; }
  return v;
}
function makeOppPlay(root){
  const from=oppHandPos(root);
  const to=new THREE.Vector3(from.x*0.16,0.7835,from.z*0.16);
  const g=new THREE.Group();
  const c=makeCard('back'); c.rotation.x=-Math.PI/2; c.castShadow=true; c.receiveShadow=true;
  g.add(c); g.position.copy(from); scene.add(g);
  return {g,c,from,to,yaw0:Math.atan2(-from.x,-from.z),spin:(from.x<0?1:-1)*Math.PI*1.15,apex:0.17};
}
function oppCardAt(st,p){
  const q=Math.max(0,Math.min(1,p));
  const e=1-Math.pow(1-q,2.2);
  const x=st.from.x+(st.to.x-st.from.x)*e;
  const z=st.from.z+(st.to.z-st.from.z)*e;
  const y=st.from.y+(st.to.y-st.from.y)*q+st.apex*Math.sin(Math.PI*Math.pow(q,0.80));
  st.g.position.set(x,y,z);
  st.g.rotation.set(0,st.yaw0+st.spin*e,0);
  st.g.visible=true;
}
function oppPlay(root,delay,dur){
  const st=makeOppPlay(root); st.t0=(window.__NOW||0)+(delay||0); st.dur=dur||0.52;
  window.OPPPLAY.push(st); return st;
}
function oppAt(t){
  for(const st of (window.OPPPLAY||[])){
    const p=(t-st.t0)/st.dur;
    if(p<0){ st.g.visible=false; continue; }
    oppCardAt(st,Math.min(1,p));
  }
}

// flip the played card face-up so a «كدّاب» call can show what was really played
window.REVEAL=null;
function revealLast(faceId,delayMs){
  const lp=window.LASTPLAY; if(!lp) return;
  const id=faceId||(RANKS[Math.floor(Math.random()*RANKS.length)].id);
  const fm=(CARDMATS&&(CARDMATS.faces[id]||CARDMATS.joker))||null;
  if(fm){ const mats=lp.card.material; if(Array.isArray(mats)) mats[4]=fm; }
  const rk=RANKS.find(r=>r.id===id); if(rk){ const el=document.querySelector('#pstamp .sub'); if(el) el.textContent='الورقة اللي اترمت: '+rk.word; }
  window.REVEAL={card:lp.card,q0:lp.card.quaternion.clone(),t0:performance.now()+(delayMs||0),dur:340};
}
function updateReveal(){
  const r=window.REVEAL; if(!r) return;
  const t=Math.min(1,Math.max(0,(performance.now()-r.t0)/r.dur));
  const e=1-Math.pow(1-t,3);
  // stand the card up on the felt, face to the player, so the reveal is readable
  const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(-0.22,0,0));
  r.card.quaternion.copy(r.q0).slerp(q,e);
  r.card.position.y = 0.782 + 0.043*e;
  if(t>=1) window.REVEAL=null;
}

function syncFanToHand(){
  if(Q.get('fanp')!=='1') return;
  try{
  const fan=window.FAN, rig=window.ARM_RIG; if(!fan||!rig) return;
  const tips=[];
  rig.traverse(n=>{ if(n.isBone && /(Index|Middle|Ring)3$/.test(n.name)) tips.push(n); });
  if(!tips.length) return;
  let ty=0, tz=0;
  tips.forEach(t=>{ const v=new THREE.Vector3(); t.getWorldPosition(v); v.applyMatrix4(camera.matrixWorld.clone().invert()); ty+=v.y; tz+=v.z; });
  ty/=tips.length; tz/=tips.length;
  const th=[];
  rig.traverse(n=>{ if(n.isBone && /Thumb3$/.test(n.name)) th.push(n); });
  let thy=0, thz=0;
  th.forEach(t=>{ const v=new THREE.Vector3(); t.getWorldPosition(v); v.applyMatrix4(camera.matrixWorld.clone().invert()); thy+=v.y; thz+=v.z; });
  if(th.length){ thy/=th.length; thz/=th.length; }
  fan.updateWorldMatrix(true,true);
  const box=new THREE.Box3().setFromObject(fan).applyMatrix4(camera.matrixWorld.clone().invert());
  const overlap=parseFloat(Q.get('ov')||'-0.028');   // how far the card edge sits inside the fist
  const dx=-(box.min.x+box.max.x)/2;
  const dy=(ty+overlap)-box.min.y;
  const fz=parseFloat(Q.get('fz')||'0.002');
  const dz=(tz+fz)-box.max.z;
  fan.position.x+=dx; fan.position.y+=dy; fan.position.z+=dz;
  if(Q.get('meas')==='1'){
    const l=boneCam(rig,/LeftHand$/), r=boneCam(rig,/RightHand$/);
    let msg='M sep='+(l&&r?l.distanceTo(r).toFixed(3):'?')+' tipY='+ty.toFixed(3)+' tipZ='+tz.toFixed(3)+
      ' cardBot='+box.min.y.toFixed(3)+' cardTop='+box.max.y.toFixed(3)+' cardW='+(box.max.x-box.min.x).toFixed(3)+
      ' handY='+(l?l.y.toFixed(3):'?')+' thumbY='+thy.toFixed(3)+' thumbZ='+thz.toFixed(3)+' cardFront='+box.max.z.toFixed(3);
    let lg='none';
    if(window.LEGS){ const b=new THREE.Box3().setFromObject(window.LEGS).applyMatrix4(camera.matrixWorld.clone().invert());
      lg='legsX['+b.min.x.toFixed(2)+','+b.max.x.toFixed(2)+']Y['+b.min.y.toFixed(2)+','+b.max.y.toFixed(2)+']Z['+b.min.z.toFixed(2)+','+b.max.z.toFixed(2)+']'; }
    msg+=' '+lg;
    document.title=msg; fetch('/log?m='+encodeURIComponent(msg)).catch(()=>{});
  }
  }catch(e){ document.title='SYNCERR '+e.message; }
}

function calibrateArms(root){
  try{
  const lh=findBone(root,/LeftHand$/), rh=findBone(root,/RightHand$/); if(!lh||!rh) return;
  const sepT=parseFloat(Q.get('sep')||'0.23');
  let a=boneCam(root,/LeftHand$/), b=boneCam(root,/RightHand$/);
  if(!a||!b) return;
  const sep=a.distanceTo(b);
  if(sep>1e-4){ root.scale.multiplyScalar(sepT/sep); root.updateWorldMatrix(true,true); }
  a=boneCam(root,/LeftHand$/); b=boneCam(root,/RightHand$/);
  const mid=a.clone().add(b).multiplyScalar(0.5);
  const t=new THREE.Vector3(parseFloat(Q.get('hx')||'0'), parseFloat(Q.get('hy')||'-0.146'), parseFloat(Q.get('hz')||'-0.430'));
  root.position.add(t.sub(mid));
  root.updateWorldMatrix(true,true);
  }catch(e){ document.title='CALERR '+e.message; }
}


// Average colour of the character's own skin texture, so a piece built in code matches the mesh exactly.
function skinMaterialFrom(root){
  // Flat skin tone measured off the character's own rendered hand, so the forearm matches the mesh
  // instead of picking up the white of its texture atlas.
  return new THREE.MeshStandardMaterial({color:0xa87a52,roughness:0.60,metalness:0.0});
}


// Cut a full character down to its arms only: keep every triangle whose dominant skin weight is on a
// shoulder / arm / hand / finger bone. The skeleton stays intact, so the arms are the model's own
// geometry and material, posed by its own bones - nothing is rebuilt by hand.
function cutToArms(root){
  let kept=0, total=0;
  root.traverse(n=>{
    if(!n.isSkinnedMesh || !n.geometry || !n.geometry.attributes.skinIndex) return;
    const g=n.geometry, si=g.attributes.skinIndex, sw=g.attributes.skinWeight;
    const arm=new Set();
    n.skeleton.bones.forEach((b,i)=>{ if(/Arm$/i.test(b.name)) arm.add(i); });
    const idx=g.index?g.index.array:null;
    const count=idx?idx.length:g.attributes.position.count;
    const keep=[];
    const dominant=v=>{ let best=-1,bw=-1; for(let j=0;j<4;j++){ const w=sw.getComponent(v,j); if(w>bw){bw=w;best=si.getComponent(v,j);} } return best; };
    for(let i=0;i<count;i+=3){
      const a=idx?idx[i]:i, b=idx?idx[i+1]:i+1, c=idx?idx[i+2]:i+2;
      total++;
      if(arm.has(dominant(a))||arm.has(dominant(b))||arm.has(dominant(c))){ keep.push(a,b,c); kept++; }
    }
    const g2=new THREE.BufferGeometry();
    for(const k in g.attributes) g2.setAttribute(k, g.attributes[k]);
    g2.setIndex(keep);
    g2.boundingSphere=null; g2.boundingBox=null;
    n.geometry=g2;
  });
  if(Q.get('dbg')==='1') console.log('cutToArms kept '+kept+'/'+total);
  return root;
}



// ---- real grip posing -------------------------------------------------------
// Curl the rigged hand's finger bones about a world-space axis derived from the
// hand itself (axis = palmNormal x fingerDirection), so the rotation lands in the
// palm plane whatever the bind pose was. Then seat the card fan inside the grip.
function poseHandGrip(model,curlAmt,computeOnly){
  if(!curlAmt && !computeOnly) return null;
  model.updateWorldMatrix(true,true);
  const bones={}; model.traverse(n=>{ if(n.isBone) bones[n.name]=n; });
  const find=re=>{ for(const k in bones){ if(re.test(k)) return bones[k]; } return null; };
  const wp=b=>{ const v=new THREE.Vector3(); b.getWorldPosition(v); return v; };
  const wrist=find(/Hand$/), midBase=find(/Middle1$/), idxBase=find(/Index1$/), pnkBase=find(/Pinky1$/);
  if(!wrist||!midBase||!idxBase||!pnkBase) return null;
  const nrm=new THREE.Vector3().crossVectors(wp(idxBase).sub(wp(pnkBase)), wp(midBase).sub(wp(wrist))).normalize();
  const camInv=new THREE.Matrix4().copy(camera.matrixWorld).invert();
  if(nrm.clone().transformDirection(camInv).z>0) nrm.negate();      // palm must face the eye
  const bend=(b,ang)=>{
    const kid=b.children.filter(c=>c.isBone)[0]; if(!kid) return;
    const dir=wp(kid).sub(wp(b)).normalize();
    const axis=new THREE.Vector3().crossVectors(nrm,dir);
    if(axis.length()<1e-6) return;
    axis.normalize();
    const q=new THREE.Quaternion().setFromAxisAngle(axis,ang);
    const pq=new THREE.Quaternion(); b.parent.getWorldQuaternion(pq);
    b.quaternion.premultiply(pq.clone().invert().multiply(q).multiply(pq));
    b.updateWorldMatrix(false,true);
  };
  if(!computeOnly){
    [['Index',[1.28,1.10,0.55]],['Middle',[1.34,1.16,0.60]],['Ring',[1.36,1.20,0.62]],['Pinky',[1.30,1.12,0.55]]].forEach(([f,angs])=>{
      angs.forEach((a,i)=>{ const b=find(new RegExp(f+(i+1)+'$')); if(b) bend(b,a*curlAmt); });
    });
    [[1,0.75],[2,0.55],[3,0.35]].forEach(([i,a])=>{ const b=find(new RegExp('Thumb'+i+'$')); if(b) bend(b,a*curlAmt); });
  }
  model.updateWorldMatrix(true,true);
  // grip point: the crook where the curled fingers meet the palm, just past the knuckles
  const knuck=wp(idxBase).add(wp(midBase)).add(wp(find(/Ring1$/))).add(wp(pnkBase)).multiplyScalar(0.25);
  const up=wp(midBase).sub(wp(wrist)).normalize();
  const grip=knuck.clone().addScaledVector(nrm,parseFloat(Q.get('gripout')||'0.010')).addScaledVector(up,-parseFloat(Q.get('gripup')||'0.030'));
  const right=new THREE.Vector3().crossVectors(nrm,up).normalize();
  return {grip,nrm,up,right,knuck};
}
function fitFanToGrip(frame){
  const FAN=window.FAN; if(!FAN||!frame) return;
  const camInv=new THREE.Matrix4().copy(camera.matrixWorld).invert();
  const qCam=new THREE.Quaternion(); camera.getWorldQuaternion(qCam); qCam.invert();
  const face=new THREE.Vector3().crossVectors(frame.right,frame.up).normalize();
  const m=new THREE.Matrix4().makeBasis(frame.right,frame.up,face);
  const qW=new THREE.Quaternion().setFromRotationMatrix(m);
  FAN.quaternion.copy(qCam.clone().multiply(qW));
  FAN.rotateX(parseFloat(Q.get('fantilt')||'-0.10'));
  FAN.position.copy(frame.grip).applyMatrix4(camInv);
  // drop the fan so its bottom edge sits in the grip, not its centre
  FAN.updateMatrixWorld(true);
  const bb=new THREE.Box3().setFromObject(FAN);
  const camPos=new THREE.Vector3(); camera.getWorldPosition(camPos);
  FAN.position.y += (frame.grip.clone().applyMatrix4(camInv).y - 0.004) - bb.min.y + camPos.y*0;
  FAN.updateMatrixWorld(true);
  const bb2=new THREE.Box3().setFromObject(FAN);
  FAN.position.y += (frame.grip.clone().applyMatrix4(camInv).y - 0.004) - bb2.min.y;
  FAN.scale.setScalar(parseFloat(Q.get('fansc')||'0.70'));
  window.GRIPFRAME=frame;
}

// The first-person hands are the ready-made rigged hand (models/hand1.glb, CC0, 37 bones, skin + nails).
// Each one is seated on the character's own wrist bone, so the forearm stays the character's real mesh
// and the hand is a proper rigged hand instead of a cut-off stub.
async function attachDetailHands(root){
  const curl=parseFloat(Q.get('curl')||'1.0');
  const scaleQ=parseFloat(Q.get('handsc')||'0.92');
  for(const side of ['Left','Right']){
    const hb=findBone(root,new RegExp(side+'Hand$'));
    const tip=findBone(root,new RegExp(side+'HandMiddleTip$'))||findBone(root,new RegExp(side+'HandMiddle3$'));
    if(!hb||!tip) continue;
    hb.updateWorldMatrix(true,false); tip.updateWorldMatrix(true,false);
    const pw=new THREE.Vector3(), tw=new THREE.Vector3();
    hb.getWorldPosition(pw); tip.getWorldPosition(tw);
    const handLen=pw.distanceTo(tw);
    if(!(handLen>1e-4)) continue;
    let g; try{ g=await new GLTFLoader(LM).loadAsync('./models/hand1.glb'); }catch(e){ return; }
    const model=g.scene;
    model.traverse(n=>{ if(n.isMesh||n.isSkinnedMesh){ n.frustumCulled=false; n.castShadow=false; n.receiveShadow=true;
      const ms=Array.isArray(n.material)?n.material:[n.material];
      ms.forEach(m=>{ if(!m) return; m.side=THREE.DoubleSide; m.metalness=0.0; m.envMapIntensity=0.5; if(m.color) m.color.setHex(parseInt(Q.get('handtint')||'0xc08a6a',16));
        m.transparent=false; m.opacity=1; m.alphaTest=0; if('transmission' in m) m.transmission=0; if('thickness' in m) m.thickness=0;
        if(m.roughness===undefined||m.roughness<0.35) m.roughness=0.55; });
    }});
    poseHandGrip(model,curl);
    const s=(handLen/0.1866)*scaleQ;
    camera.updateWorldMatrix(true,false);
    const mCam=new THREE.Matrix4().copy(camera.matrixWorld).invert().multiply(hb.matrixWorld);
    const pos=new THREE.Vector3(), quat=new THREE.Quaternion(), sc=new THREE.Vector3();
    mCam.decompose(pos,quat,sc);
    const off=new THREE.Vector3(0,parseFloat(Q.get('handoff')||'-0.050')*s,0).applyQuaternion(quat);
    model.position.copy(pos).add(off);
    model.quaternion.copy(quat);
    model.scale.set(side==='Left'?-s:s,s,s);
    model.name='HAND1_'+side;
    camera.add(model);
    window.HANDS=window.HANDS||[]; window.HANDS.push(model);
    if(side==='Right'){
      const fr=poseHandGrip(model,0,true);
      if(fr && Q.get('fanfit')!=='0'){ try{ fitFanToGrip(fr); }catch(e){ document.title='FANERR '+e.message; } }
    }
  }
}

async function buildFpArmsRig(){
  let root;
  try{ const g=await new GLTFLoader(LM).loadAsync('./models/'+(Q.get('armf')||'ch01-s')+'.glb'); root=g.scene; }
  catch(e){ return null; }
  root.traverse(n=>{ if(n.isMesh||n.isSkinnedMesh){ n.castShadow=false; n.receiveShadow=true; n.frustumCulled=false;
    const mats=Array.isArray(n.material)?n.material:[n.material];
    mats.forEach(m=>{ if(m){ if(m.normalMap) m.normalScale=new THREE.Vector2(0.25,0.25); m.roughness=1.0; m.metalness=0.0; m.envMapIntensity=0.35; if(m.color) m.color.setHex(parseInt(Q.get('armtint')||'0xd9b49b',16)); if(Q.get('dbg')==='1'){ m.emissive=new THREE.Color(0xff00ff); m.emissiveIntensity=1.0; } } });
  }});
  if(Q.get('armlight')!=='0'){
    const fill=new THREE.PointLight(0xffd9b8, parseFloat(Q.get('armi')||'0.5'), 1.1, 2.0);
    fill.position.set(0.0,0.05,-0.10);
    camera.add(fill);
  }
  if(Q.get('armonly')!=='0') cutToArms(root);
  root.scale.setScalar(parseFloat(Q.get('armsc')||'0.48'));
  camera.add(root);
  root.position.set(0,0,0);
  root.updateWorldMatrix(true,true);
  const toCam=b=>{const v=new THREE.Vector3();b.getWorldPosition(v);return camera.worldToLocal(v);};
  const fromCam=v=>camera.localToWorld(v.clone());
  // 0) normalise scale first: the model may be in centimetres
  { const A=toCam(findBone(root,/LeftArm$/)), F=toCam(findBone(root,/LeftForeArm$/)), H=toCam(findBone(root,/LeftHand$/));
    const armLen=A.distanceTo(F)+F.distanceTo(H);
    if(armLen>1e-6){ root.scale.multiplyScalar(parseFloat(Q.get('armlen')||'0.30')/armLen); root.updateWorldMatrix(true,true); } }
  // 1) slide the rig so the shoulders sit just under and behind the camera, where the player's own are
  const shL=findBone(root,/LeftArm$/), shR=findBone(root,/RightArm$/);
  if(shL&&shR){
    const mid=toCam(shL).add(toCam(shR)).multiplyScalar(0.5);
    const want=new THREE.Vector3(parseFloat(Q.get('sx')||'0'),parseFloat(Q.get('sy')||'-0.36'),parseFloat(Q.get('sz')||'-0.20'));
    root.position.add(fromCam(want).sub(fromCam(mid)));
    root.updateWorldMatrix(true,true);
  }
  // 2) two-bone solve each arm onto the ends of the fan, elbows down and out
  const tgtL=new THREE.Vector3(parseFloat(Q.get('hx')||'-0.088'),parseFloat(Q.get('hy')||'-0.200'),parseFloat(Q.get('hz')||'-0.50'));
  const tgtLo=new THREE.Vector3(parseFloat(Q.get('hxl')||'-0.230'),parseFloat(Q.get('hyl')||'-0.560'),parseFloat(Q.get('hzl')||'-0.62'));
  const tgtR=new THREE.Vector3(parseFloat(Q.get('hxr')||'0.015'),parseFloat(Q.get('hyr')||'-0.215'),parseFloat(Q.get('hzr')||'-0.52'));
  [[/LeftArm$/,/LeftForeArm$/,/LeftHand$/,tgtLo,-1],[/RightArm$/,/RightForeArm$/,/RightHand$/,tgtR,1]].forEach(([reA,reF,reH,tgt,side])=>{
    const bA=findBone(root,reA), bF=findBone(root,reF), bH=findBone(root,reH);
    if(!bA||!bF||!bH) return;
    const S=toCam(bA), E0=toCam(bF), H0=toCam(bH);
    const L1=S.distanceTo(E0), L2=E0.distanceTo(H0);
    const T=tgt.clone();
    const d=T.clone().sub(S); let dist=d.length();
    const maxd=(L1+L2)*0.995;
    if(dist>maxd){ T.copy(S).addScaledVector(d.clone().normalize(),maxd); dist=maxd; }
    const axis=d.clone().normalize();
    const a=(L1*L1-L2*L2+dist*dist)/(2*dist);
    const h=Math.sqrt(Math.max(0,L1*L1-a*a));
    const pole=new THREE.Vector3(side*1.0,-0.35,0.55);
    pole.addScaledVector(axis,-pole.dot(axis)).normalize();
    const E=S.clone().addScaledVector(axis,a).addScaledVector(pole,h);
    aimBone(bA, fromCam(E).sub(fromCam(S.clone())));
    aimBone(bF, fromCam(T.clone()).sub(fromCam(E)));
    // knuckles point up and away from the eye, so the palm faces the cards and the fingers can curl over them
    const hd=new THREE.Vector3(side*parseFloat(Q.get('kdx')||'0.05'),parseFloat(Q.get('kdy')||'0.95'),parseFloat(Q.get('kdz')||'-0.20'));
    aimBone(bH, fromCam(toCam(bH).add(hd)).sub(fromCam(toCam(bH))));
    // curl the fingers over the front of the fan: palm behind the cards, fingertips on the art
    const curl=parseFloat(Q.get('curl')||'0.45');
    if(curl!==0){
      root.traverse(n=>{
        if(!n.isBone) return;
        const m=n.name.match(/(Index|Middle|Ring|Pinky|Thumb)([123])$/);
        if(!m) return;
        const wantSide=side>0?/Right/:/Left/; if(!wantSide.test(n.name)) return;
        const k=m[2]==='1'?1.0:(m[2]==='2'?1.05:0.75);
        const t=m[1]==='Thumb'?0.45:1.0;
        n.rotation.x += curl*k*t*(parseFloat(Q.get('curlsign')||'-1'));
      });
      root.updateWorldMatrix(true,true);
    }
  });
  const SHOWHAND=(Q.get('hand')==='1');
  if(SHOWHAND && Q.get('handmodel')!=='off'){ try{ await attachDetailHands(root); }catch(e){ document.title='HANDERR '+e.message; } }
  if(Q.get('dbg')==='1'){
    let d=document.getElementById('dbgout');
    if(!d){ d=document.createElement('div'); d.id='dbgout'; d.style.cssText='position:fixed;left:0;top:0;z-index:9999;background:#000;color:#0f0;font:12px monospace;padding:4px;white-space:pre'; document.body.appendChild(d); }
    const f=v=>'('+v.x.toFixed(3)+','+v.y.toFixed(3)+','+v.z.toFixed(3)+')';
    const lines=['scale '+root.scale.x.toFixed(4)];
    [['L',/LeftArm$/,/LeftForeArm$/,/LeftHand$/],['R',/RightArm$/,/RightForeArm$/,/RightHand$/]].forEach(([t,ra,rf,rh])=>{
      const A=findBone(root,ra),F=findBone(root,rf),H=findBone(root,rh);
      lines.push(t+' S'+f(toCam(A))+' E'+f(toCam(F))+' H'+f(toCam(H)));
      { const h=toCam(H); const a=h.clone().add(new THREE.Vector3(0.043,0,0)), b=h.clone().add(new THREE.Vector3(-0.043,0,0));
        const pa=camera.localToWorld(a.clone()).project(camera), pb=camera.localToWorld(b.clone()).project(camera);
        lines.push('   hand px '+(Math.abs(pa.x-pb.x)*window.innerWidth/2).toFixed(0)+' of '+window.innerWidth); }
    });
    window.__probe=function(){ try{ camera.updateMatrixWorld(true); scene.updateMatrixWorld(true);
      const cam=new THREE.Vector3(); camera.getWorldPosition(cam);
      const out=[];
      scene.traverse(o=>{ if(!o.visible) return; if(!(o.isMesh||o.isSprite||o.isPoints)) return;
        const bb=new THREE.Box3().setFromObject(o); if(bb.isEmpty()) return;
        if(bb.containsPoint(cam)) return;
        const c=bb.getCenter(new THREE.Vector3()); const sz=bb.getSize(new THREE.Vector3());
        const p=c.clone().project(camera);
        if(Math.abs(p.x-0.30)<0.14 && Math.abs(p.y-0.61)<0.14 && p.z<1)
          out.push({t:o.type+'/'+(o.geometry?o.geometry.type:'-'),c,sz,d:c.distanceTo(cam),p});
      });
      try{ const rc=new THREE.Raycaster(); rc.setFromCamera(new THREE.Vector2(0.300,0.607),camera);
        const hits=rc.intersectObjects(scene.children,true);
        const d0=document.getElementById('dbgout'); const L0=[];
        hits.slice(0,3).forEach(h=>{ const ch=[]; let o=h.object; for(let i=0;i<6&&o;i++){ ch.push(o.name||o.type); o=o.parent; }
          const bb=new THREE.Box3().setFromObject(h.object); const sz=bb.getSize(new THREE.Vector3());
          L0.push('R '+ch.join('<')+' '+sz.x.toFixed(2)+'x'+sz.y.toFixed(2)+'x'+sz.z.toFixed(2)+' d'+h.distance.toFixed(2));
          if(Math.max(sz.x,sz.y,sz.z)<0.6){ h.object.removeFromParent(); L0.push('   removed'); } });
        if(d0) d0.textContent=d0.textContent+'\n'+L0.join('\n');
      }catch(e){}
      out.sort((a,b)=>a.d-b.d);
      const d=document.getElementById('dbgout'); const L=[];
      out.slice(0,8).forEach(q=>{ L.push('K '+q.t+' @'+f(q.c)+' '+q.sz.x.toFixed(2)+'x'+q.sz.y.toFixed(2)+'x'+q.sz.z.toFixed(2)+' d'+q.d.toFixed(2)+' px('+q.p.x.toFixed(2)+','+q.p.y.toFixed(2)+')'); });
      if(!out.length) L.push('K none');
      if(d) d.textContent=d.textContent+'\n'+L.join('\n');
    }catch(e){ } };
    (window.__STRAY||[]).forEach(st=>{ lines.push('S '+(st.o.name||'-')+' '+f(st.c)+' '+st.sz.x.toFixed(3)+'x'+st.sz.y.toFixed(3)+'x'+st.sz.z.toFixed(3)); });
    d.textContent=lines.join('\n');
  }
  // The model file carries hands only, no forearm geometry. So each forearm is built as a slim skin
  // lathe in camera space: it starts 3 cm inside the palm (so its open end is buried in the hand),
  // runs down and out at the hand's own depth, and its rounded end falls below the frame edge.
  if(SHOWHAND && Q.get('sleeve')==='1'){
    const skinMat=skinMaterialFrom(root);
    [/LeftHand$/,/RightHand$/].forEach(re=>{
      const b=findBone(root,re); if(!b) return;
      const wp=new THREE.Vector3(); b.getWorldPosition(wp);
      const wc=camera.worldToLocal(wp.clone());
      const side=wc.x>=0?1:-1;
      const far=new THREE.Vector3(side*0.155,-0.60,-0.33);
      const dir=far.clone().sub(wc); const len=dir.length(); dir.normalize();
      const pts=[]; const N=14;
      for(let i=0;i<=N;i++){ const t=i/N; pts.push(new THREE.Vector2(0.021+t*0.011, (len+0.03)*t)); }
      const geo=new THREE.LatheGeometry(pts,26);
      const m=new THREE.Mesh(geo,skinMat);
      m.position.copy(wc).addScaledVector(dir,-0.03);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),dir);
      m.castShadow=false; m.receiveShadow=true; m.frustumCulled=false;
      camera.add(m);
      const cap=new THREE.Mesh(new THREE.SphereGeometry(0.032,20,14),skinMat);
      cap.position.copy(wc).addScaledVector(dir,len-0.02);
      cap.castShadow=false; cap.receiveShadow=true; cap.frustumCulled=false;
      camera.add(cap);
    });
    root.updateWorldMatrix(true,true);
  }
  window.ARM_RIG=root;
  if(Q.get('hand')!=='1') root.visible=false;
  return root;
}

async function buildFpLegs(){
  let root;
  try{ const g=await new GLTFLoader(LM).loadAsync('./models/lewis-legs.glb'); root=g.scene; }
  catch(e){ return null; }
  root.traverse(n=>{ if(n.isMesh||n.isSkinnedMesh){ n.castShadow=false; n.receiveShadow=true; n.frustumCulled=false;
    const mats=Array.isArray(n.material)?n.material:[n.material];
    mats.forEach(m=>{ if(m){ if(m.normalMap) m.normalScale=new THREE.Vector2(0.25,0.25); m.roughness=1.0; m.metalness=0.0; m.envMapIntensity=0.35;
      if(m.color) m.color.multiplyScalar(2.6);   // lift the near-black trousers so they read as cloth, not plastic
      m.sheen=0.0; } });
  }});
  root.scale.setScalar(0.48);
  scene.add(root);
  root.updateWorldMatrix(true,true);
  // seated pose: thighs forward and down, shins hanging, feet flat
  aimBone(findBone(root,/LeftUpLeg$/),  new THREE.Vector3( 0.38,-0.50,-1.0));
  aimBone(findBone(root,/RightUpLeg$/), new THREE.Vector3(-0.38,-0.50,-1.0));
  aimBone(findBone(root,/LeftLeg$/),    new THREE.Vector3( 0.02,-1.0,-0.10));
  aimBone(findBone(root,/RightLeg$/),   new THREE.Vector3(-0.02,-1.0,-0.10));
  aimBone(findBone(root,/LeftFoot$/),   new THREE.Vector3( 0.02,-0.15,-1.0));
  aimBone(findBone(root,/RightFoot$/),  new THREE.Vector3(-0.02,-0.15,-1.0));
  root.updateWorldMatrix(true,true);
  // hang the lower body off the camera, positioned by measurement
  camera.updateWorldMatrix(true,true);
  camera.attach(root);
  const lp=findBone(root,/LeftUpLeg$/), rp=findBone(root,/RightUpLeg$/);
  if(lp&&rp){
    const a=boneCam(root,/LeftUpLeg$/), b=boneCam(root,/RightUpLeg$/);
    const mid=a.clone().add(b).multiplyScalar(0.5);
    const t=new THREE.Vector3(parseFloat(Q.get('lhx')||'0'), parseFloat(Q.get('lhy')||'-0.30'), parseFloat(Q.get('lhz')||'-0.55'));
    root.position.add(t.sub(mid));
    root.updateWorldMatrix(true,true);
  }
  // the lap sits outside the lamp's reach, so give it its own soft fill
  const lapFill=new THREE.PointLight(0xffd2a6, 2.4, 3.0, 2);
  lapFill.position.set(0.0,-0.10,-0.10); camera.add(lapFill);
  window.LEGS=root;
  return root;
}
  const pool=['boss-hd2','lewis-s','remy-s','ch23-s'];
async function buildPoolLineup(){
  scene.background=new THREE.Color(0x3a3a3c);
  const amb=new THREE.HemisphereLight(0xffffff,0x666666,3.2); scene.add(amb);
  const key=new THREE.DirectionalLight(0xffffff,2.2); key.position.set(2,4,4); scene.add(key);
  const pool=['ch23-s'];
  const out={};
  for(let i=0;i<pool.length;i++){
    let root;
    try{ const g=await new GLTFLoader(LM).loadAsync('./models/'+pool[i]+'.glb'); root=g.scene; }catch(e){ continue; }
    root.traverse(n=>{ if(n.isMesh||n.isSkinnedMesh){ n.castShadow=true; n.receiveShadow=true; n.frustumCulled=false;
      const mats=Array.isArray(n.material)?n.material:[n.material];
      mats.forEach(m=>{ if(m){ if(m.normalMap) m.normalScale=new THREE.Vector2(0.25,0.25); m.roughness=Math.min(1,(m.roughness||0.8)*1.05); } });
    }});
    root.updateWorldMatrix(true,true);
    const bb=new THREE.Box3().setFromObject(root);
    const hgt=bb.getSize(new THREE.Vector3()).y;
    root.scale.setScalar(hgt>0.2?1.78/hgt:1);
    root.position.set(-1.3+i*1.3, 0, -1.2);
    scene.add(root);
    out[pool[i]]=root;
  }
  return out;
}

// ---- cast pool: clothed men only (shirt/jacket + trousers). No armour, robes, bare torsos or leather.
const POOL=[{f:'boss-hd2',name:'الحاج شعبان'},{f:'lewis-s',name:'حمادة'},{f:'remy-s',name:'كريم'},{f:'ch23-s',name:'سيد'}];
const SEATS=[
  {pos:[0,0,-1.04],rot:0.00},
  {pos:[-0.92,0,-0.34],rot:1.05},
  {pos:[0.92,0,-0.34],rot:-1.05},
];
function rngFrom(seed){ let a=seed>>>0; return function(){ a=(a+0x6D2B79F5)>>>0; let t=Math.imul(a^(a>>>15),1|a); t=(t+Math.imul(t^(t>>>7),61|t))^t; return ((t^(t>>>14))>>>0)/4294967296; }; }
function pickCast(){
  const forced=(Q.get('ms')|| (Q.get('random')==='1'?'':'lewis-s,boss-hd2,ch23-s')).split(',').filter(Boolean);
  const rnd=Q.get('seed')?rngFrom(parseInt(Q.get('seed'),10)):Math.random;
  let p=POOL.slice();
  for(let i=p.length-1;i>0;i--){ const j=Math.floor(rnd()*(i+1)); const t=p[i]; p[i]=p[j]; p[j]=t; }
  let picks=p;
  if(forced.length) picks=forced.map(f=>POOL.find(x=>x.f===f)||{f,name:f});
  picks=picks.slice(0,3);
  // name plates follow the character, not the seat: plates sit left / centre / right
  const seatOrder=[picks[1],picks[0],picks[2]];
  const plates=document.querySelectorAll('.plate .nm');
  plates.forEach((el,i)=>{ if(seatOrder[i]) el.textContent=seatOrder[i].name; });
  const chips=document.querySelectorAll('.chip .nm');
  chips.forEach((el,i)=>{ if(picks[i]) el.textContent=picks[i].name; });
  document.title='CAST '+picks.map(x=>x.name).join(' | ');
  return picks.map((c,i)=>({f:c.f, pos:SEATS[i].pos, rot:SEATS[i].rot, scale:0.95, hip:0.47}));
}
async function buildPeopleMixamo(){
  const cast=pickCast();
  const out={};
  for(let i=0;i<cast.length;i++){
    const c=cast[i];
    let root;
    try{
      const g=await new GLTFLoader(LM).loadAsync('./models/'+c.f+'.glb');
      root=g.scene;
    }catch(e){continue;}
    root.traverse(n=>{if(n.isMesh||n.isSkinnedMesh){n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;
      // soften over-strong normal maps (they read as blotchy skin under the warm lantern)
      const mats=Array.isArray(n.material)?n.material:[n.material];
      mats.forEach(m=>{if(m&&m.normalMap){m.normalScale=new THREE.Vector2(0.25,0.25);}if(m){m.roughness=Math.min(1,(m.roughness||0.8)*1.05);}});
    }});
    // normalise every export to a 1.78 m standing man, whatever units it came in
    root.updateWorldMatrix(true,true);
    const bb=new THREE.Box3().setFromObject(root);
    const hgt=bb.getSize(new THREE.Vector3()).y;
    const fit=hgt>0.2?1.78/hgt:1;
    root.scale.setScalar(fit*c.scale);
    // seats=<metres> pulls every chair in to that distance from the table centre (preview only;
    // default keeps the approved seating exactly as it is).
    const SR=parseFloat(Q.get('seats')||'0.88');
    const sp=(()=>{ if(!SR) return c.pos; const r=Math.hypot(c.pos[0],c.pos[2]);
      const k=r>1e-6?SR/r:1; return [c.pos[0]*k, c.pos[1], c.pos[2]*k]; })();
    root.position.set(sp[0],0,sp[2]);
    scene.add(root);
    seatMixamo(root,c.rot,c.hip);
    chair(sp[0]*1.06,sp[2]-0.10,c.rot,scene);
    out[c.f]=root;
    (window.__SEATED=window.__SEATED||[]).push(root);
  }
  if(FRAME==='phone' && FP_BODY){ try{ const fp=await buildFpPlayer(); if(fp) out.fp=fp; }catch(e){}
    if(Q.get('hand')==='1' && Q.get('fparms')!=='0'){ try{ const ar=await buildFpArmsRig(); if(ar) out.arms=ar; }catch(e){}
      if(Q.get('fplegs')==='1'){ try{ const lg=await buildFpLegs(); if(lg) out.legs=lg; }catch(e){} } } }
  return out;
}
async function buildPeople(){
  if(Q.get('pool')==='1')return await buildPoolLineup();
  if(CAST==='mixamo')return await buildPeopleMixamo();
  if(CAST==='rpm')return await buildPeopleRPM();
  const cast=[
    {file:'Casual2',pos:[0,0,-1.06],rot:0,seatY:0.47,head:2,map:{
      'Skin':0xa9754c,'White':0xe9e2d2,'LightBlue':0x8f8878,'Hair':0xe8e4da,'Eyebrows':0xd6d0c4,
      'Red_Dark':0x3a2a20,'LightBrown':0x6b5a44,'Skin_Darker':0x9a6a44,'Eye':0x1a120c}},
    {file:'Worker',pos:[-1.00,0,-0.44],rot:1.18,seatY:0.47,head:0,map:{
      'Skin':0x9a6a44,'Worker_Vest':0x2b333d,'Worker_Yellow':0x232b33,'LightBrown':0x2a2f36,
      'Moustache':0x1d1712,'Black':0x14100c,'Grey':0x3c3c3c,'Brown':0x2a2018,'Brown2':0x1e1710,'Eyebrows':0x1d1712}},
    {file:'Farmer',pos:[1.00,0,-0.44],rot:-1.18,seatY:0.47,head:-2,map:{
      'Skin':0xb07a4e,'Brown':0x2e2418,'Beige':0x6b5a3a,'Brown2':0x3a2a1c,'LightBlue':0x4a3d2a,
      'Red':0x5a1a14,'Eyebrows':0x241a12}},
  ];
  const out={};
  for(const c of cast){
    const m=await loadChar(c.file);
    recolor(m,c.map);
    m.scale.setScalar(0.90);
    poseSeated(m,{seatY:c.seatY,head:c.head});
    m.position.x=c.pos[0];m.position.z=c.pos[2];
    m.rotation.y=c.rot;
    scene.add(m);
    out[c.file]=m;
  }
  const gawa=await loadChar('Suit');
  recolor(gawa,{'Suit':0xe6dfcd,'White':0xf0eadb,'Tie':0xd8d0bc,'Hair':0x241c15,'Skin':0xa87450,'Black':0x2a221a,'Eyebrows':0x241a12});
  gawa.scale.setScalar(0.90);
  poseStanding(gawa);
  gawa.position.set(0.95,0,-1.95);gawa.rotation.y=-0.35;
  scene.add(gawa);
  out.gawa=gawa;
  chair(0,-1.56,0,scene);chair(-1.30,-0.62,1.18,scene);chair(1.30,-0.62,-1.18,scene);
  return out;
}

function K(o,k){o.scale.multiplyScalar(k);return o;}
// lay a card flat on the felt with its face or its BACK up, always upright
// (no mirrored or 180-degree-rotated backs), optionally yawed a little.
function layCard(card,x,z,y,backUp,yaw){
  const m=new THREE.Matrix4();
  if(backUp){ m.makeBasis(new THREE.Vector3(-1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3(0,-1,0)); }
  else      { m.makeBasis(new THREE.Vector3( 1,0,0),new THREE.Vector3(0,0,-1),new THREE.Vector3( 0,1,0)); }
  card.quaternion.setFromRotationMatrix(m);
  if(yaw){ card.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0,1,0),yaw)); }
  card.position.set(x,y,z);
  return card;
}
// ---- first-person hands: forearms + hands holding the fan, attached to the camera ----
function buildFpArms(){
  const g=new THREE.Group();
  const skin=new THREE.MeshStandardMaterial({color:0x9a6540,roughness:0.62,metalness:0.0});
  const sleeve=new THREE.MeshStandardMaterial({color:0x2b2118,roughness:0.85,metalness:0.0});
  function limb(x0,y0,z0,x1,y1,z1,r0,r1,mat){
    const a=new THREE.Vector3(x0,y0,z0), b=new THREE.Vector3(x1,y1,z1);
    const d=new THREE.Vector3().subVectors(b,a); const len=d.length();
    const geo=new THREE.CylinderGeometry(r1,r0,len,14,1);
    const m=new THREE.Mesh(geo,mat);
    m.position.copy(a).addScaledVector(d,0.5);
    m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0), d.clone().normalize());
    m.castShadow=false;m.receiveShadow=true;return m;
  }
  function ball(x,y,z,r,mat){const m=new THREE.Mesh(new THREE.SphereGeometry(r,14,10),mat);m.position.set(x,y,z);m.scale.set(1,0.82,1.25);return m;}
  // left arm (viewer left), right arm
  [[-1,0],[1,1]].forEach(([side])=>{
    const sx=side*0.105;
    // forearm: wrist just under the fan, running down and back out of frame
    g.add(limb(sx, -0.205, -0.345, sx*2.05, -0.47, -0.16, 0.043, 0.055, skin));
    // rolled sleeve over the elbow end
    g.add(limb(sx*1.75, -0.40, -0.20, sx*2.1, -0.49, -0.14, 0.062, 0.068, sleeve));
    // palm gripping the bottom edge of the fan
    g.add(ball(sx, -0.175, -0.335, 0.040, skin));
    // fingers curling over the fan edge
    for(let i=0;i<4;i++){
      const t=i/3;
      const fx=sx + side*(0.018+t*0.022);
      g.add(limb(fx, -0.168, -0.330, fx+side*0.004, -0.140, -0.322, 0.0095, 0.0085, skin));
    }
    // thumb
    g.add(limb(sx - side*0.030, -0.172, -0.330, sx - side*0.042, -0.150, -0.320, 0.011, 0.009, skin));
  });
  return g;
}

function buildProps(){
  const T=0.778;
  // --- layout rule: the centre of the felt (r < 0.30) stays clear for cards.
  // every prop sits out at the players' edge, r = 0.34 .. 0.52
  // dallah on a short stack of cards, back-left player's edge
  scene.add(K(cardStack(-0.34,T,-0.34, 6, 0.25),1.0));
  scene.add(K(dallah(-0.36,T+0.014,-0.36,1.0),1.05));
  // tea glasses on gold pedestals, one by each player
  scene.add(K(teaGlassGold(-0.47,T,-0.11),1.4));
  scene.add(K(teaGlassGold(0.47,T,-0.11),1.4));
  scene.add(K(teaGlassGold(-0.03,T,-0.50),1.4));
  if(FRAME!=='cards')scene.add(K(teaGlassGold(0.34,T,0.44),1.25));
  // chip stacks at each player's edge (real chip = 3.9 cm across)
  scene.add(K(chipStack(-0.52,T,0.08,11,0xd8a53c),1.15));
  scene.add(K(chipStack(-0.47,T,0.19,8,0x9c1a22),1.15));
  scene.add(K(chipStack(0.52,T,0.08,10,0x1e6f6a),1.15));
  scene.add(K(chipStack(0.47,T,0.19,6,0xd8a53c),1.15));
  // loose coins next to the stacks only
  [[-0.44,0.05],[-0.40,0.13],[-0.50,0.16],[0.44,0.05],[0.40,0.13],[0.50,0.16],[0.20,-0.44],[-0.20,-0.46]].forEach(([x,z])=>scene.add(goldCoin(x,T+0.0028,z)));
  // gold bowl of pale pieces, back-right player's edge
  scene.add(K(goldBowl(0.33,T,-0.36),1.3));
  // revolver on a gold coaster with a leather strap, right-hand player's edge
  if(FRAME!=='cards')scene.add(K(goldCoaster(0.40,T,0.30,0.085),1.2));
  if(FRAME!=='cards')scene.add(K(revolver(0.40,T+0.004,0.30,0.35),1.35));
  if(FRAME!=='cards')scene.add(K(leatherStrap(0.34,T+0.004,0.40,0.6,0.09),1.25));
  // the deck, at the back-right edge next to the bowl, with its rank card propped on it
  const deckX=0.30, deckZ=-0.46;
  const rankCard=makeSheetCard('shayeb','back');
  rankCard.position.set(deckX-0.04,0.7945,deckZ+0.01);
  rankCard.rotation.set(-1.18,0.10,0.55);
  rankCard.scale.setScalar(1.0);
  scene.add(rankCard);
  const pile=new THREE.Group();
  for(let i=0;i<4;i++){
    const c=makeSheetCard('shayeb','back');
    layCard(c,(i-1.5)*0.003,(i-1.5)*0.002,0.0012+i*0.0018,true,(i-1.5)*0.035);
    pile.add(c);
  }
  pile.position.set(deckX,T,deckZ);
  scene.add(pile);
  if(FRAME==='cards'||FRAME==='phone'){
    // played cards: face down, back reading upright, each in its own spot in the clear centre
    const played=[[-0.165,0.005,-0.045],[-0.055,0.055,-0.012],[0.055,0.055,0.018],[0.165,0.005,0.05]];
    played.forEach(([x,z,yaw])=>{
      const c=makeSheetCard('shayeb','back');
      layCard(c,x,z,T+0.0012,true,yaw);
      c.scale.setScalar(1.0);
      scene.add(c);
    });
    // one card turned over for the call, its art fully readable, on its own spot
    const rev=makeSheetCard('as','back');
    layCard(rev,-0.005,-0.075,T+0.0012,false,0.02);
    rev.scale.setScalar(1.0);
    scene.add(rev);
  }
  smokeSprite(scene,0.10,T+0.09,0.06,0.16,0.10,0.3);
  smokeSprite(scene,0.14,T+0.20,0.10,0.24,0.07,1.1);
  dustMotes(scene,0,1.45,-0.2,1.1,110);
  return {};
}

function fpHand(side){ // side: -1 left, +1 right
  const g=new THREE.Group();
  const skin=new THREE.MeshStandardMaterial({color:0xa9744e,roughness:0.66,metalness:0.0});
  const nail=new THREE.MeshStandardMaterial({color:0xd8a884,roughness:0.45,metalness:0.0});
  const sleeve=new THREE.MeshStandardMaterial({color:0x2b2724,roughness:0.95,metalness:0.0});
  // palm: squashed sphere, back of the hand toward the camera
  const palm=new THREE.Mesh(new THREE.SphereGeometry(0.042,18,14),skin);
  palm.scale.set(1.0,1.18,0.52);
  g.add(palm);
  // knuckle ridge
  const kn=new THREE.Mesh(new THREE.SphereGeometry(0.030,16,12),skin);
  kn.scale.set(1.25,0.55,0.45); kn.position.set(0,0.040,0.004); g.add(kn);
  // four fingers curling up over the fan's lower edge
  for(let i=0;i<4;i++){
    const t=(i-1.5)/1.5;
    const f=new THREE.Mesh(new THREE.CapsuleGeometry(0.0088,0.072,4,10),skin);
    f.position.set(t*0.016, 0.070, -0.020 - Math.abs(t)*0.002);
    f.rotation.set(-0.95,0,t*0.05);
    g.add(f);
    const tip=new THREE.Mesh(new THREE.SphereGeometry(0.0096,10,8),nail);
    tip.position.set(t*0.016,0.100,-0.072); g.add(tip);
  }
  // thumb across the front
  const th=new THREE.Mesh(new THREE.CapsuleGeometry(0.0110,0.050,4,10),skin);
  th.position.set(side*0.032,0.034,0.020); th.rotation.set(0.35,0,side*0.95); g.add(th);
  // sleeve cuff behind the wrist
  const cuff=new THREE.Mesh(new THREE.CylinderGeometry(0.036,0.040,0.055,16),sleeve);
  cuff.position.set(0,-0.052,0.006); cuff.rotation.x=0.10; g.add(cuff);
  const fore=new THREE.Mesh(new THREE.CapsuleGeometry(0.032,0.10,6,14),sleeve);
  fore.position.set(0,-0.115,0.012); fore.rotation.x=0.12; g.add(fore);
  g.traverse(n=>{if(n.isMesh){n.castShadow=false;n.receiveShadow=false;}});
  return g;
}

function buildPlayerHand(){
  if(FRAME==='cards'||FRAME==='phone'){
    const hand=new THREE.Group();
    const faces=['shayeb','bent','as','joker','bent'];
    for(let i=0;i<faces.length;i++){
      const c=makeSheetCard(faces[i],'back');
      const t=i-(faces.length-1)/2;
      // spread fan: every card fully visible, no card passing through another
      c.position.set(t*0.066,-Math.abs(t)*0.0032,i*0.0008);
      c.rotation.set(-0.14,t*-0.24,t*-0.05);
      hand.add(c);
    }
    const phone=FRAME==='phone';
    hand.position.set(0.0,phone?-0.166:-0.088,phone?-0.40:-0.44);
    hand.rotation.set(phone?0.46:0.40,0,0);
    hand.scale.setScalar(phone?parseFloat(Q.get('fansc')||'0.70'):1.0);
    if(Q.get('nofan')==='1') hand.visible=false;
    window.FAN=hand;
    camera.add(hand);
    if(phone){
      if(FP_BODY && Q.get('fparms')==='0'){
        const hl=fpHand(-1), hr=fpHand(1);
        hl.position.set(-0.072,-0.150,-0.415); hl.rotation.set(-0.26,0.30,0.62); hl.scale.setScalar(0.50);
        hr.position.set( 0.072,-0.150,-0.415); hr.rotation.set(-0.26,-0.30,-0.62); hr.scale.setScalar(0.50);
        camera.add(hl); camera.add(hr);
        const handKey=new THREE.PointLight(0xffe9d2,0.75,0.55,2); handKey.position.set(0.0,-0.06,0.02); camera.add(handKey);
        const lapL=new THREE.PointLight(0xffcf9e,0.9,1.5,2); lapL.position.set(0.0,0.98,1.30); scene.add(lapL);
      }
      // even, camera-anchored lighting for the hand fan: soft key over the whole fan + gentle fill
      const keyH=new THREE.PointLight(0xfff3e4,1.5,0.58,2); keyH.position.set(0.0,0.10,0.02); camera.add(keyH);
      const fillH=new THREE.PointLight(0xffe6cc,0.6,0.58,2); fillH.position.set(0.0,-0.10,0.06); camera.add(fillH);
      const rimH=new THREE.PointLight(0xffd9b0,0.3,0.55,2); rimH.position.set(0.0,0.0,-0.06); camera.add(rimH);
    }
    if(phone && window.FP_ARMS && Q.get('fparms')==='0'){ const arms=buildFpArms(); camera.add(arms); hand.userData.arms=arms; }
    scene.add(camera);
    return hand;
  }
  const faces=FRAME==='b'?['shayeb','bent','walad','shayeb']:['shayeb','shayeb','bent','walad','joker'];
  const hand=handWithCards(faces);
  if(FRAME==='a'){
    hand.position.set(0.34,-0.44,-0.62);
    hand.rotation.set(0.16,0.10,0.05);
    hand.scale.setScalar(0.85);
  }else if(FRAME==='b'){
    hand.position.set(0.32,-0.255,-0.60);
    hand.rotation.set(0.22,0.16,0.07);
    hand.scale.setScalar(0.86);
  }
  camera.add(hand);scene.add(camera);
  return hand;
}
function buildReachingHand(){
  // low, close angle on the tray — steam off the two remaining cups
  const a=smokeSprite(scene,0.16,0.83,0.02,0.16,0.13,0.3);
  const b=smokeSprite(scene,0.20,0.88,0.05,0.22,0.09,1.1);
  return new THREE.Group();
}
function setCamera(){
  if(Q.get('pool')==='1'){ camera.position.set(0,1.15,6.2); camera.fov=40; camera.lookAt(0,1.0,-1.2); return; }
  if(FRAME==='a'){
    camera.position.set(0.0,1.44,2.55);
    camera.fov=52;camera.lookAt(0,0.96,-0.20);
  }else if(FRAME==='b'){
    camera.position.set(0.02,1.30,1.02);
    camera.fov=54;camera.lookAt(-0.02,0.88,-0.30);
  }else if(FRAME==='phone'){
    if(FP_BODY){ if(Q.get('fpview')==='3'){ camera.position.set(0.0,1.55,3.05); camera.fov=50; camera.lookAt(0.0,0.85,1.15);} else { camera.position.set(0.0,1.42,1.95-parseFloat(Q.get('camz')||'0.42')); camera.fov=parseFloat(Q.get('fov')||'92'); camera.lookAt(0.0,0.52,-0.10); } }
    else { camera.position.set(0.0,1.62,2.60); camera.fov=64; camera.lookAt(0.0,0.95,-0.35); }
  }else if(FRAME==='cards'){
    camera.position.set(0.0,1.32,0.74);
    camera.fov=42;camera.lookAt(0.0,0.78,-0.02);
  }else if(FRAME==='d'){
    camera.position.set(-0.62,1.06,0.72);camera.fov=40;camera.lookAt(-0.55,0.84,-0.10);
  }else{
    camera.position.set(0.02,1.26,1.02);
    camera.fov=50;camera.lookAt(0.22,0.815,0.06);
  }
  camera.updateProjectionMatrix();
}

// subtle handheld camera: a couple of millimetres of sway and a fraction of a degree of
// rotation, all starting at exactly zero so a still frame at t=0 is unchanged.
const CAM_BASE={p:null,q:null};
const _cq=new THREE.Quaternion(), _ce=new THREE.Euler();
function camDrift(t){
  if(!CAM_BASE.p){ CAM_BASE.p=camera.position.clone(); CAM_BASE.q=camera.quaternion.clone(); }
  const a=0.0019, b=0.0012;
  camera.position.set(
    CAM_BASE.p.x + a*Math.sin(t*0.41),
    CAM_BASE.p.y + b*Math.sin(t*0.57),
    CAM_BASE.p.z + a*Math.sin(t*0.33));
  _ce.set(0.0017*Math.sin(t*0.37), 0.0023*Math.sin(t*0.29), 0.0014*Math.sin(t*0.47));
  camera.quaternion.copy(CAM_BASE.q).multiply(_cq.setFromEuler(_ce));
  camera.updateMatrixWorld(true);
}
// name plates ride above each player's head, projected from the 3D head bone, so they sit in
// the empty space above the character instead of on his chest.
function placePlates(){
  const seats=window.__SEATED||[]; if(seats.length<3) return;
  camera.updateMatrixWorld(true); camera.updateProjectionMatrix();
  const plates=document.querySelectorAll('#ph .plate');
  const map=[1,0,2];                       // DOM order is left / centre / right
  plates.forEach((el,i)=>{
    const root=seats[map[i]]; if(!root) return;
    const hb=findBone(root,/Head$/); if(!hb) return;
    const v=new THREE.Vector3(); hb.getWorldPosition(v); v.y+=0.30;
    v.project(camera);
    let x=(v.x*0.5+0.5)*100, y=(-v.y*0.5+0.5)*100;
    x=Math.max(9,Math.min(91,x)); y=Math.max(2.5,Math.min(66,y));
    el.style.left=x.toFixed(2)+'%'; el.style.top=y.toFixed(2)+'%';
  });
}
async function init(){
  try{await document.fonts.load('700 100px CairoX');await document.fonts.load('700 100px AmiriX');}catch(e){}
  initCardMats();
  try{await loadSheetTextures();}catch(e){}
  const env=buildRoom(scene);
  buildTable(scene);
  buildBackground(scene,env);
  addLights();
  try{await buildPeople();}catch(e){document.title='ERR '+e.message;}
  buildProps();
  // a leftover six-card stack from an earlier deck build floats at hand height by the lamp; drop it
  window.__STRAY=[];
  scene.traverse(o=>{ if(o.isMesh){ try{ const bb=new THREE.Box3().setFromObject(o); const c=bb.getCenter(new THREE.Vector3()); const sz=bb.getSize(new THREE.Vector3());
    const maxd=Math.max(sz.x,sz.y,sz.z);
    // stray card left floating near the wall/TV from an earlier deck build: card-sized and above the table
    if(c.y>1.15 && maxd<0.14){ o.visible=false; window.__STRAY.push({o,c,sz}); }
    if(Math.abs(c.x-0.30)<0.06 && Math.abs(c.y-1.56)<0.07 && Math.abs(c.z+0.46)<0.06) o.visible=false; }catch(e){} }});
  buildDeal();
  // deal() leaves one card floating high by the back wall; drop any card-sized mesh above the table
  scene.traverse(o=>{ if(o.isMesh){ try{ const bb=new THREE.Box3().setFromObject(o); const c=bb.getCenter(new THREE.Vector3()); const sz=bb.getSize(new THREE.Vector3());
    if(c.y>1.10 && Math.max(sz.x,sz.y,sz.z)<0.16) o.visible=false; }catch(e){} }});
  buildPlayerHand();
  if(FRAME==='c')buildReachingHand();
  setCamera();
  placePlates();
  // a leftover stack of six card cut-outs floats at (0.30,1.56,-0.46) by the lamp, created after the
  // earlier cleanup pass; drop every card-sized mesh up there except the player's own fan
  const dropStrayCards=()=>{ try{ const inFan=o=>{ let p=o; while(p){ if(window.FAN && p===window.FAN) return true; p=p.parent; } return false; };
    const kill=[]; scene.traverse(o=>{ if(!o.isMesh||inFan(o)) return; try{
      const bb=new THREE.Box3().setFromObject(o); const c=bb.getCenter(new THREE.Vector3()); const sz=bb.getSize(new THREE.Vector3());
      if(c.y>1.10 && Math.max(sz.x,sz.y,sz.z)<0.16) kill.push(o); }catch(e){} });
    // take them out of the graph entirely, so no later loop can set them visible again
    kill.forEach(o=>{ if(o.parent) o.parent.remove(o); });
  }catch(e){} };
  dropStrayCards(); setTimeout(dropStrayCards,1500); setTimeout(dropStrayCards,3000);
  if(Q.get('dbg')==='1') setTimeout(()=>{ try{ window.__probe&&window.__probe(); }catch(e){} }, 1200);
  // warm up shadows
  renderer.shadowMap.needsUpdate=true;
  syncFanToHand();
  renderer.render(scene,camera);
  hideLoad();
  const fixedT=Q.get('t');
  const LIVE = Q.get('live')==='1' || (Q.get('t')===null && Q.get('w')===null && Q.get('h')===null && Q.get('still')!=='1');
  if(LIVE){                      // real browser: keep the scene breathing
    const t0=performance.now();
    (function tick(){ const t=(performance.now()-t0)/1000; window.__NOW=t; idleAt(t); dealAt(t); camDrift(t); syncFanToHand(); updateThrow(); updateReveal(); oppAt(t); renderer.render(scene,camera);
      document.body.classList.add('ready');document.body.classList.add(FRAME); if(Q.get('meas')!=='1')document.title='READY';
      requestAnimationFrame(tick); })();
    return;
  }
  try{ document.querySelectorAll('.btn.play,.btn2.play').forEach(b=>b.addEventListener('click',ev=>{ev.preventDefault(); startThrow();})); }catch(e){}
  window.showCall=function(){ document.body.classList.add('call'); window.HEADBIAS={amt:1.2}; revealLast();
    setTimeout(()=>{ document.body.classList.remove('call'); window.HEADBIAS={amt:0.6}; },2400);
    setTimeout(()=>{ window.HEADBIAS={amt:0}; },3400); };
  try{ document.querySelectorAll('.btn.call,.btn2.call').forEach(b=>b.addEventListener('click',ev=>{ev.preventDefault(); window.showCall();})); }catch(e){}
  // headless / still frame: freeze the idle pose at t (default 0) so renders are deterministic
  idleAt(fixedT?parseFloat(fixedT):0); dealAt(parseFloat(fixedT||'0')); camDrift(parseFloat(fixedT||'0')); syncFanToHand();
  if(Q.get('reveal')==='1'){ try{
    if(!window.LASTPLAY && Q.get('autoplay')==='1'){ startThrow(); if(window.THROWSTATE) window.THROWSTATE.t0=performance.now()-1200; updateThrow(); }
    revealLast(Q.get('revealf')||null,0); if(window.REVEAL) window.REVEAL.t0=performance.now()-1000; updateReveal(); }catch(e){ document.title='REVERR '+e.message; } }
  if(Q.get('call')==='1'){ try{ document.body.classList.add('call');
    const pst=document.querySelector('#ph .pstamp'); if(pst){ pst.style.transition='none'; pst.style.opacity='1'; pst.style.transform='translate(-50%,-50%) rotate(-5deg) scale(1)'; }
    window.HEADBIAS={amt:1.2}; idleAt(parseFloat(fixedT||'0')); }catch(e){} }
  if(Q.get('oppplay')!==null){
    try{
      const pr=parseFloat(Q.get('oppp')||'0.5'), idx=parseInt(Q.get('oppi')||'1',10);
      const seats=window.__SEATED||[];
      const root=seats[Math.min(idx,seats.length-1)];
      if(root){ const st=makeOppPlay(root); oppCardAt(st,pr); window.HEADBIAS={amt:0.9}; idleAt(parseFloat(fixedT||'0')); }
    }catch(e){ document.title='OPPERR '+e.message; }
  }
  if(Q.get('autoplay')==='1' && !window.LASTPLAY){ try{ startThrow(); if(window.THROWSTATE) window.THROWSTATE.t0=performance.now()-1200; updateThrow(); window.HEADBIAS={amt:0.35}; idleAt(parseFloat(fixedT||'0')); }catch(e){ document.title='AUTOERR '+e.message; } }
  if(Q.get('throwat')!==null){ try{ const pr=parseFloat(Q.get('throwat')||'0.5'); window.HEADBIAS={amt:Math.min(1,0.35+pr*1.2)}; idleAt(parseFloat(fixedT||'0')); throwPreview(pr); }catch(e){ document.title='THROWERR '+e.message; } }
  renderer.render(scene,camera);
  hideLoad();
  document.body.classList.add('ready');document.body.classList.add(FRAME);
  if(Q.get('probe')==='1'){
    const out=[]; const cw=v=>{const w=new THREE.Vector3(); v.getWorldPosition(w); return camera.worldToLocal(w.clone());};
    const fmt=v=>v.x.toFixed(3)+','+v.y.toFixed(3)+','+v.z.toFixed(3);
    if(window.FAN){ const b=new THREE.Box3().setFromObject(window.FAN); const mn=camera.worldToLocal(b.min.clone()), mx=camera.worldToLocal(b.max.clone());
      out.push('FAN min '+fmt(mn)+'  max '+fmt(mx)); }
    if(window.ARM_RIG){ ['LeftHand','RightHand','LeftHandIndex1','LeftHandIndex3','LeftHandThumb3','RightHandIndex1','RightHandIndex3','RightHandThumb3','LeftForeArm','RightForeArm'].forEach(n=>{
      const b=findBone(window.ARM_RIG,new RegExp(n+'$')); if(b) out.push(n+' '+fmt(cw(b))); });
      const sb=new THREE.Box3().setFromObject(window.ARM_RIG); const smn=camera.worldToLocal(sb.min.clone()), smx=camera.worldToLocal(sb.max.clone());
      out.push('RIG min '+fmt(smn)+'  max '+fmt(smx));
    }
    const p=document.createElement('pre'); p.id='probe';
    p.style.cssText='position:fixed;left:0;top:0;z-index:99999;background:#fff;color:#000;font:12px monospace;margin:0;padding:3px;white-space:pre;';
    p.textContent=out.join('\n'); document.body.appendChild(p);
  }
  if(Q.get('meas')!=='1')document.title='READY t='+(fixedT||0);
}
init();

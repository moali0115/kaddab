// ---------- real character models (Quaternius "Ultimate Modular Men", CC0) ----------
const CHAR_PALETTE={
  'Skin':0xb07a4e,'Skin.001':0xb07a4e,
  'Hair':0x2a1d14,'Eyebrows':0x241a12,'Eye':0x171009,'Moustache':0x2a1d14,
};
function recolor(model,map){
  model.traverse(o=>{
    if(!o.isMesh)return;
    const mats=Array.isArray(o.material)?o.material:[o.material];
    const out=mats.map(m=>{
      const c=m.clone();
      const key=m.name;
      if(map[key]!==undefined){c.color.setHex(map[key]);}
      c.roughness=0.92;c.metalness=0.0;
      return c;
    });
    o.material=Array.isArray(o.material)?out:out[0];
    o.castShadow=true;o.receiveShadow=true;o.frustumCulled=false;
  });
}
function boneMap(root){
  // each skinned mesh carries its own skeleton instance; pose every copy
  const b={};const seen=new Set();
  const add=(bone)=>{if(!bone||seen.has(bone))return;seen.add(bone);(b[bone.name]=b[bone.name]||[]).push(bone);};
  root.traverse(o=>{
    if(o.isSkinnedMesh&&o.skeleton)o.skeleton.bones.forEach(add);
    else if(o.isBone)add(o);
  });
  return b;
}
const AX=new THREE.Vector3(1,0,0),AY=new THREE.Vector3(0,1,0),AZ=new THREE.Vector3(0,0,1);
function rotW(bones,axis,deg){
  if(!bones)return;
  const list=Array.isArray(bones)?bones:[bones];
  const q=new THREE.Quaternion().setFromAxisAngle(axis,deg*Math.PI/180);
  for(const bone of list){
    if(!bone.parent)continue;
    bone.updateWorldMatrix(true,false);
    const pw=new THREE.Quaternion();bone.parent.getWorldQuaternion(pw);
    const local=pw.clone().invert().multiply(q).multiply(pw);
    bone.quaternion.premultiply(local);
    bone.updateMatrixWorld(true);
  }
}
function poseSeated(model,o){
  o=o||{};
  const b=boneMap(model);
  const G=n=>b[n]||b[n.replace(/\./g,'')]||null;
  rotW(G('Hips'),AX,4);
  rotW(G('Abdomen'),AX,4);
  rotW(G('Chest'),AX,-2);
  // legs: thighs forward, shins down
  rotW(G('UpperLeg.L'),AX,-84);rotW(G('LowerLeg.L'),AX,84);rotW(G('Foot.L'),AX,-6);
  rotW(G('UpperLeg.R'),AX,-84);rotW(G('LowerLeg.R'),AX,84);rotW(G('Foot.R'),AX,-6);
  // arms down and forward, forearms onto the table
  const s=o.arm||1;
  rotW(G('UpperArm.L'),AZ,-72);rotW(G('UpperArm.L'),AX,-26);
  rotW(G('LowerArm.L'),AX,-58*s);rotW(G('Hand.L'),AX,20);
  rotW(G('UpperArm.R'),AZ,72);rotW(G('UpperArm.R'),AX,-26);
  rotW(G('LowerArm.R'),AX,-58*s);rotW(G('Hand.R'),AX,20);
  if(o.head){rotW(G('Head'),AX,o.head);}
  model.updateMatrixWorld(true);
  // drop the hips onto the seat
  const hips=G('Hips')[0].getWorldPosition(new THREE.Vector3());
  const target=o.seatY||0.47;
  model.position.y+=(target-hips.y);
  model.updateMatrixWorld(true);
  return b;
}
function poseStanding(model){
  const b=boneMap(model);
  const G=n=>b[n]||b[n.replace(/\./g,'')]||null;
  rotW(G('UpperArm.L'),AZ,-72);rotW(G('UpperArm.R'),AZ,72);
  rotW(G('LowerArm.L'),AX,-18);rotW(G('LowerArm.R'),AX,-18);
  model.updateMatrixWorld(true);
  return b;
}
async function loadChar(name){
  const loader=new window.GLTFLoader();
  return new Promise((res,rej)=>loader.load('./models/'+name+'.glb',g=>res(g.scene),undefined,rej));
}

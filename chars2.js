// ---------- Ready Player Me style rigged humans (CC-BY 4.0, non-commercial) ----------
const FINGERS=['Thumb','Index','Middle','Ring','Little'];
function dressRPM(root,o){
  o=o||{};
  const pick={
    'Wolf3D_Skin':o.skin||0xd8a878,
    'Wolf3D_Headwear':o.hair||0x241a12,
    'Wolf3D_Beard':o.beard||0x241a12,
    'Wolf3D_Outfit_Top':o.top||0xe9e2d2,
    'Wolf3D_Outfit_Bottom':o.bottom||0xd9d2c0,
    'Wolf3D_Outfit_Footwear':o.shoes||0x2a2118,
    'Wolf3D_Body':o.skin||0xd8a878,
  };
  root.traverse(n=>{
    if(!n.isMesh&&!n.isSkinnedMesh)return;
    const mats=Array.isArray(n.material)?n.material:[n.material];
    const out=mats.map(m=>{
      const c=m.clone();
      const key=m.name;
      if(pick[key]!==undefined)c.color.setHex(pick[key]);
      if(key==='Wolf3D_Headwear'&&o.bald)n.visible=false;
      if(key==='Wolf3D_Beard'&&o.noBeard)n.visible=false;
      c.roughness=0.88;c.metalness=0.0;
      if(c.map)c.map.colorSpace=THREE.SRGBColorSpace;
      return c;
    });
    n.material=Array.isArray(n.material)?out:out[0];
    n.castShadow=true;n.receiveShadow=true;n.frustumCulled=false;
  });
}
function curlFingers(model,axis,deg,scale){
  const b=boneMap(model);
  for(const side of ['Left','Right']){
    for(const f of FINGERS){
      for(let i=1;i<=3;i++){
        const list=b[side+'Hand'+f+i];
        if(!list)continue;
        const d=deg*(f==='Thumb'?0.5:1)*(i===1?1:0.9)*(scale||1);
        rotW(list,axis,d);
      }
    }
  }
}
function poseSeatedRPM(model,o){
  o=o||{};
  const b=boneMap(model);const G=n=>b[n]||null;
  rotW(G('Hips'),AX,7);rotW(G('Spine'),AX,4);rotW(G('Spine1'),AX,2);
  for(const s of ['Left','Right']){
    rotW(G(s+'UpLeg'),AX,-82);rotW(G(s+'Leg'),AX,82);rotW(G(s+'Foot'),AX,-10);
    rotW(G(s+'UpLeg'),AZ,s==='Left'?-5:5);
    rotW(G(s+'Arm'),AZ,s==='Left'?-66:66);
    rotW(G(s+'Arm'),AX,-30);
    rotW(G(s+'ForeArm'),AX,-70);
    rotW(G(s+'Hand'),AX,44);
    rotW(G(s+'Hand'),AZ,s==='Left'?14:-14);
    rotW(G(s+'Shoulder'),AZ,s==='Left'?-6:6);
  }
  if(o.head)rotW(G('Head'),AY,o.head);
  if(o.curl)curlFingers(model,o.curl.axis||AX,o.curl.deg||-35,o.curl.scale);
  model.updateMatrixWorld(true);
  const hips=G('Hips')[0].getWorldPosition(new THREE.Vector3());
  const target=o.seatY||0.47;
  model.position.y+=(target-hips.y);
  model.updateMatrixWorld(true);
}
function poseStandingRPM(model){
  const b=boneMap(model);const G=n=>b[n]||null;
  rotW(G('LeftArm'),AZ,-6);rotW(G('RightArm'),AZ,6);
  rotW(G('LeftForeArm'),AX,-12);rotW(G('RightForeArm'),AX,-12);
  curlFingers(model,AX,-18,0.8);
}
async function loadRPM(url){
  const g=await new GLTFLoader().loadAsync(url);
  return g.scene;
}

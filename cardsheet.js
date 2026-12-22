// ---------- real cards from Mohamed's own art ----------
const CARD_W=0.063, CARD_H=0.088, CARD_T=0.0016, CARD_R=0.0055;
const SHEET={shayeb:0,bent:1,as:2,joker:3,back:4};

function roundedShape(w,h,r){
  const s=new THREE.Shape();
  const x=-w/2,y=-h/2;
  s.moveTo(x+r,y);
  s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);
  s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
  s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);
  s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);
  return s;
}
const SHEET_TEX={};
async function loadSheetTextures(){
  const L=new THREE.TextureLoader();
  for(let i=0;i<5;i++){
    if(SHEET_TEX[i])continue;
    try{
      const t=await L.loadAsync('./cards/card_'+i+'.jpg');
      t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
      SHEET_TEX[i]=t;
    }catch(e){}
  }
}
function sheetTex(idx){
  if(SHEET_TEX[idx])return SHEET_TEX[idx];
  const t=new THREE.TextureLoader().load('./cards/card_'+idx+'.jpg');
  t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;
  return t;
}
// shape UVs are in shape units -> normalise to 0..1 over the card box
function shapeGeoUV(geo,w,h){
  const uv=geo.attributes.uv, pos=geo.attributes.position;
  for(let i=0;i<uv.count;i++){
    uv.setXY(i,(pos.getX(i)+w/2)/w,(pos.getY(i)+h/2)/h);
  }
  uv.needsUpdate=true;
  return geo;
}
const _cardCache={};
function makeSheetCard(face,back){
  const key=face+'|'+(back||'back');
  const g=new THREE.Group();
  const faceTex=sheetTex(SHEET[face]!==undefined?SHEET[face]:0);
  const backTex=sheetTex(SHEET[back||'back']);
  const edgeMat=new THREE.MeshStandardMaterial({color:0xe8dfc9,roughness:.88});
  const faceMat=new THREE.MeshStandardMaterial({map:faceTex,roughness:.82,metalness:0,emissive:0xffffff,emissiveMap:faceTex,emissiveIntensity:0.26});
  const backMat=new THREE.MeshStandardMaterial({map:backTex,roughness:.82,metalness:0,emissive:0xffffff,emissiveMap:backTex,emissiveIntensity:0.26});
  // body with thickness and rounded corners
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(roundedShape(CARD_W,CARD_H,CARD_R),{depth:CARD_T,bevelEnabled:false,curveSegments:6}),edgeMat);
  body.position.z=-CARD_T/2;body.castShadow=true;body.receiveShadow=true;g.add(body);
  // printed faces, inset a hair so the edge shows
  const fg=shapeGeoUV(new THREE.ShapeGeometry(roundedShape(CARD_W*0.985,CARD_H*0.985,CARD_R*0.95),6),CARD_W*0.985,CARD_H*0.985);
  const front=new THREE.Mesh(fg,faceMat);front.position.z=CARD_T/2+0.0002;front.receiveShadow=true;g.add(front);
  const bg=shapeGeoUV(new THREE.ShapeGeometry(roundedShape(CARD_W*0.985,CARD_H*0.985,CARD_R*0.95),6),CARD_W*0.985,CARD_H*0.985);
  const backM=new THREE.Mesh(bg,backMat);backM.position.z=-CARD_T/2-0.0002;backM.rotation.y=Math.PI;backM.receiveShadow=true;g.add(backM);
  g.userData.face=face;
  return g;
}

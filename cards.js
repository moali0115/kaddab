// ---------- card art ----------
const RANKS=[{id:'shayeb',word:'شايب',glyph:'♛'},{id:'bent',word:'بنت',glyph:'✦'},{id:'walad',word:'ولد',glyph:'❖'}];

function drawCup(x,cx,cy,s,color){ // little finjan icon
  x.save();x.translate(cx,cy);x.scale(s,s);
  x.fillStyle=color;x.beginPath();x.moveTo(-16,-10);x.lineTo(16,-10);x.lineTo(11,14);x.lineTo(-11,14);x.closePath();x.fill();
  x.strokeStyle=color;x.lineWidth=3.5;x.beginPath();x.arc(18,-1,7,-1.2,1.2);x.stroke();
  x.beginPath();x.moveTo(-14,18);x.lineTo(14,18);x.stroke();
  x.restore();
}
function drawCrescentStar(x,cx,cy,s,color){
  x.save();x.translate(cx,cy);x.scale(s,s);
  x.fillStyle=color;x.beginPath();x.arc(0,0,34,0,6.3);x.fill();
  x.globalCompositeOperation='destination-out';x.beginPath();x.arc(14,-6,29,0,6.3);x.fill();
  x.globalCompositeOperation='source-over';
  // star
  x.fillStyle=color;x.beginPath();
  for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?6:15;x.lineTo(Math.cos(a)*r+34,Math.sin(a)*r-4);}
  x.closePath();x.fill();x.restore();
}
function cardBackTex(){
  return tex(512,716,(x,w,h)=>{
    x.fillStyle='#0d0b0a';x.fillRect(0,0,w,h);
    // gold frame
    x.strokeStyle='#c9a24a';x.lineWidth=10;x.strokeRect(18,18,w-36,h-36);
    x.strokeStyle='rgba(201,162,74,.55)';x.lineWidth=2;x.strokeRect(34,34,w-68,h-68);
    // corner flourishes
    x.strokeStyle='rgba(201,162,74,.75)';x.lineWidth=3;
    [[34,34],[w-34,34],[34,h-34],[w-34,h-34]].forEach(([cx,cy])=>{
      x.beginPath();x.arc(cx,cy,20,0,6.3);x.stroke();
    });
    drawCrescentStar(x,w/2,h/2-30,1.5,'#d8b25a');
    drawCup(x,w/2,h/2+92,1.5,'#d8b25a');
    x.fillStyle='#d8b25a';x.textAlign='center';
    x.font='700 62px AmiriX, serif';x.fillText('كدّاب',w/2,h-92);
    // subtle wear
    for(let i=0;i<120;i++){x.fillStyle='rgba(255,255,255,'+rnd(.005,.02).toFixed(3)+')';x.fillRect(Math.random()*w,Math.random()*h,rnd(1,4),rnd(1,4));}
  });
}
function cardFaceTex(word,glyph,accent){
  return tex(512,716,(x,w,h)=>{
    const g=x.createLinearGradient(0,0,w,h);g.addColorStop(0,'#e2d2ae');g.addColorStop(.5,'#d9c8a2');g.addColorStop(1,'#cdba92');
    x.fillStyle=g;x.fillRect(0,0,w,h);
    x.strokeStyle='#b08a3c';x.lineWidth=8;x.strokeRect(16,16,w-32,h-32);
    x.strokeStyle='rgba(176,138,60,.45)';x.lineWidth=2;x.strokeRect(30,30,w-60,h-60);
    // faint damask
    x.globalAlpha=.16;
    for(let i=0;i<26;i++){x.strokeStyle='#a8802f';x.lineWidth=1.2;x.beginPath();
      const cx=rnd(60,w-60),cy=rnd(60,h-60);x.arc(cx,cy,rnd(10,26),0,6.3);x.stroke();}
    x.globalAlpha=1;
    x.fillStyle=accent;x.textAlign='center';
    x.font='700 150px AmiriX, serif';x.fillText(word,w/2,h/2+22);
    x.lineWidth=3;x.strokeStyle='rgba(60,40,10,.35)';x.strokeText(word,w/2,h/2+22);
    x.font='700 40px AmiriX, serif';x.fillStyle='#8a6a26';
    x.fillText(word,w-56,86);x.save();x.translate(56,h-56);x.rotate(Math.PI);x.fillText(word,0,0);x.restore();
    x.font='700 74px serif';x.fillStyle='rgba(138,106,38,.5)';x.fillText(glyph,w/2,h/2-108);
    drawCup(x,w/2,h/2+120,.9,'rgba(150,116,40,.75)');
  });
}
function cardGeo(){return new THREE.BoxGeometry(0.063,0.088,0.0012);}
let CARDMATS=null;
function initCardMats(){
  const back=new THREE.MeshStandardMaterial({map:cardBackTex(),roughness:.72,metalness:.03});
  const faces={};
  RANKS.forEach((r,i)=>{
    const m=new THREE.MeshStandardMaterial({map:cardFaceTex(r.word,r.glyph,['#8f1f1f','#1f3f6b','#4a2a5e'][i]),roughness:.82,metalness:.0});
    faces[r.id]=m;
  });
  const joker=new THREE.MeshStandardMaterial({map:cardFaceTex('كدّاب','✦','#5c4a1f'),roughness:.65});
  CARDMATS={back,faces,joker};
}
function makeCard(face,opts){
  opts=opts||{};
  const m=CARDMATS||{};
  const faceMat = face==='back'? m.back : (face==='joker'? m.joker : m.faces[face]);
  const mats=[m.back,m.back,m.back,m.back,faceMat,m.back]; // +z is face side
  const c=new THREE.Mesh(cardGeo(),mats);
  c.castShadow=true;c.receiveShadow=true;
  if(opts.faceDown) c.rotation.x=-Math.PI/2;
  return c;
}
// a face-down card lying on a surface, rotated by azi
function lyingCard(face,x,y,z,azi,opts){
  const c=makeCard(face,opts);
  c.rotation.set(-Math.PI/2,0,0);
  c.rotation.y=azi||0;
  c.position.set(x,y,z);
  c.rotation.order='YXZ';
  c.rotation.set(-Math.PI/2,0,0);
  const wrap=new THREE.Group();wrap.add(c);wrap.rotation.y=azi||0;wrap.position.set(x,y,z);
  return wrap;
}
// card standing slightly propped (for the table card / reveals)
function propCard(face,x,y,z,azi,lean){
  const c=makeCard(face);
  const g=new THREE.Group();g.add(c);
  c.rotation.x=-Math.PI/2+ (lean||0.55);
  g.position.set(x,y,z);g.rotation.y=azi||0;
  return g;
}

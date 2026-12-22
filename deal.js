// ---------- the deal: cards leave the deck, arc over the felt, spin, and settle ----------
// Driven by t (seconds) so a still frame can be taken mid-flight; no default easing anywhere.
const DEAL=[];
const DEAL_T=0.778;
function buildDeal(){
  if(Q.get('deal')==='0') return;
  const rnd=rngFrom(parseInt(Q.get('dseed')||'7',10));
  const from=new THREE.Vector3(0.30,DEAL_T+0.016,-0.46);
  // one landing spot in front of each seated player, just off the clear centre
  const spots=[{x:0.005,z:-0.335,yaw:0.03},{x:-0.305,z:-0.10,yaw:0.92},{x:0.305,z:-0.10,yaw:-0.95}];
  const N=6;
  for(let k=0;k<N;k++){
    const g=new THREE.Group();
    const c=makeCard('back');
    c.rotation.x=-Math.PI/2;
    c.castShadow=true;c.receiveShadow=true;
    g.add(c);
    g.visible=false;
    scene.add(g);
    const s=spots[k%3];
    DEAL.push({
      g,c,
      from:from.clone().add(new THREE.Vector3((rnd()-.5)*0.005,0.0020*k,(rnd()-.5)*0.005)),
      to:new THREE.Vector3(s.x+(rnd()-.5)*0.008+(k>2?0.013:0),DEAL_T+0.0012+(k>2?0.0018:0),s.z+(rnd()-.5)*0.008+(k>2?0.010:0)),
      yaw:s.yaw+(rnd()-.5)*0.06,
      t0:0.34+k*0.21, dur:0.50+ rnd()*0.06,
      spin:(k%2?1:-1)*(Math.PI*1.10+rnd()*0.55),
      apex:0.20+rnd()*0.10,
      roll:(rnd()-.5)*0.55,
      kick:(rnd()-.5)*0.02
    });
  }
}
const _dv=new THREE.Vector3();
function dealAt(t){
  if(!DEAL.length) return;
  for(const d of DEAL){
    const p=(t-d.t0)/d.dur;
    if(p<0){ d.g.visible=false; continue; }
    d.g.visible=true;
    if(p<1){
      // travel: fast off the deck, slowing as it arrives; height follows a real arc, not a lerp
      const e=1-Math.pow(1-p,2.2);
      const y=d.from.y+(d.to.y-d.from.y)*p+d.apex*Math.sin(Math.PI*Math.pow(p,0.80));
      const x=d.from.x+(d.to.x-d.from.x)*e+d.kick*Math.sin(Math.PI*p);
      const z=d.from.z+(d.to.z-d.from.z)*e;
      d.g.position.set(x,y,z);
      d.g.rotation.y=d.yaw+d.spin*(1-e);
      // the card tumbles over on the way, then flattens out to land back-up
      d.c.rotation.x=-Math.PI/2+0.62*Math.sin(Math.PI*Math.pow(p,0.85))*(1-0.35*p);
      d.c.rotation.z=d.roll*Math.sin(Math.PI*p);
    }else{
      // settle: a short hop and a small twist that both die out
      const sec=(p-1)*d.dur;
      const q=Math.min(1,sec/0.36);
      const b=Math.exp(-7.5*q)*Math.abs(Math.sin(Math.PI*1.7*q));
      d.g.position.set(d.to.x,d.to.y+0.0095*b,d.to.z);
      d.g.rotation.y=d.yaw+0.13*Math.sin(Math.PI*1.5*q)*Math.exp(-4.5*q);
      d.c.rotation.x=-Math.PI/2;
      d.c.rotation.z=0;
    }
  }
}

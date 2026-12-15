import * as THREE from './vendor/three.module.js';

/* ── 권 목록. 4권부터는 책장 길이를 보여주려는 자리 표시(준비 중)다. ── */
const L = window.WLP, T = L.T, F = L.font, EN = L.lang==='en';
const REAL = L.vols;
const TOTAL = +(new URLSearchParams(location.search).get('n') || window.WLP.vols.length);
const VB = true;   // 시안 B: 큰 세로 전집명 + 구석 정보 + 번호 목록 + 옆 책 흐림
document.documentElement.classList.add('s13');   // 작은 글자는 13px 검정 (타미 확정)
const p2n = n => String(n).padStart(2,'0');
const BANDS = ['#8a8f86','#9a8f7d','#7f8791','#93857f','#878a7a','#8d8793'];
const vol = i => REAL[i] || { title:'', author:'', year:'', orig:'', blank:true };
const roman = n => { const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s=''; for(const [v,r] of m) while(n>=v){s+=r;n-=v;} return s; };

/* ── 표지·책등 그림 (캔버스) ── */
const W=512, H=742, SW=72;
const CLOTH=d=>d?'#1f1e1b':'#dcdbd5';   // 책등은 천(반양장): 앞표지로 조금 넘어오고 그 끝에 홈이 있다
function weave(g,x,w,h,col,k=1){ g.fillStyle=col; g.fillRect(x,0,w,h); g.save(); g.globalAlpha=k;
  for(let y=0;y<h;y+=3){ g.fillStyle='rgba(255,255,255,'+(.035+Math.random()*.05)+')'; g.fillRect(x,y,w,1); g.fillStyle='rgba(0,0,0,'+(.10+Math.random()*.10)+')'; g.fillRect(x,y+2,w,1); }
  for(let q=0;q<w;q+=3){ g.fillStyle='rgba(0,0,0,'+(.06+Math.random()*.10)+')'; g.fillRect(x+q,0,1,h); } g.restore();
  const d=g.getImageData(x,0,w,h); for(let i=0;i<d.data.length;i+=4){ const n=(Math.random()-.5)*14*(k<1?.6:1); d.data[i]+=n; d.data[i+1]+=n; d.data[i+2]+=n; } g.putImageData(d,x,0); }
const img = src => new Promise(r => { const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; });
let house, lettering; const arts={};
function grain(g,w,h,a){ const d=g.getImageData(0,0,w,h); for(let i=0;i<d.data.length;i+=4){ const n=(Math.random()-.5)*a; d.data[i]+=n; d.data[i+1]+=n; d.data[i+2]+=n; } g.putImageData(d,0,0); }
function vtext(g,t,x,y,size,gap,wt=200){ g.font=wt+' '+size+'px '+F; g.textAlign='center'; g.textBaseline='top'; let yy=y; for(const c of t){ if(c===' '){ yy+=(size+gap)*.5; continue; } g.fillText(c,x,yy); yy+=size+gap; } }
function vcols(t){ const a=[...t]; if(a.length<=7) return [t];
  const w=t.split(' '); let best=null;
  if(w.length>1) for(let k=1;k<w.length;k++){ const l=w.slice(0,k).join(' '), r=w.slice(k).join(' '), m=Math.max([...l].length,[...r].length); if(!best||m<best.m) best={m,c:[l,r]}; }
  if(!best||best.m>7){ const h=a.length/2; let cut=Math.ceil(h), drop=0, bd=99;
    a.forEach((c,k)=>{ if(k<2||k>a.length-3||Math.abs(k-h)>2.5) return; if(c==='・'&&Math.abs(k-h)<bd){ bd=Math.abs(k-h); cut=k; drop=1; } if(c==='の'&&Math.abs(k+1-h)<bd){ bd=Math.abs(k+1-h); cut=k+1; drop=0; } });
    if(!drop) while(cut<a.length-1&&'ャュョッァィゥェォー、'.includes(a[cut])) cut++;
    best={c:[a.slice(0,cut).join(''),a.slice(cut+drop).join('')]}; }
  return best.c; }
function vtitle(g,t,xr,y){ const cs=vcols(t), m=Math.max(...cs.map(c=>[...c].length)), size=cs.length>1?(m>5?38:42):(m>5?42:m>4?50:58), gap=m>4?8:10;
  cs.forEach((c,k)=>vtext(g,c.trim(),xr-k*(size+18),y,size,gap,300)); }
function htext(g,t,x,y,size,al){ g.font='400 '+size+'px "Cormorant Garamond"'; g.textAlign=al; g.textBaseline='top'; t.split(' ').forEach((w,k)=>g.fillText(w,x,y+k*size*1.08)); }
function cover(i){
  const v=vol(i), c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  if(v.dark){
    g.fillStyle='#0b0a09'; g.fillRect(0,0,W,H);
    const art=v.art&&arts[v.art];
    if(art&&v.lettered){ const J=46, s=Math.max((W-J)/art.width,H/art.height), w=art.width*s, h=art.height*s; g.drawImage(art,J+(W-J-w)/2,(H-h)/2,w,h); }   // 레터링이 그림에 들어간 표지: 어둡힘·코드 제목·저자 없음
    else if(art){ const s=Math.max(W/art.width,H/art.height), w=art.width*s, h=art.height*s; g.drawImage(art,(W-w)/2,(H-h)/2,w,h);
      let gr=g.createLinearGradient(0,0,0,H*.55); gr.addColorStop(0,'rgba(11,10,9,.92)'); gr.addColorStop(.5,'rgba(11,10,9,.6)'); gr.addColorStop(1,'rgba(11,10,9,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*.55);
      gr=g.createLinearGradient(0,H-130,0,H); gr.addColorStop(0,'rgba(11,10,9,0)'); gr.addColorStop(1,'rgba(11,10,9,.85)'); g.fillStyle=gr; g.fillRect(0,H-130,W,130); }
    else if(house){ const s=W/house.width; g.drawImage(house,0,H-house.height*s*0.62,W,house.height*s);
      const gr=g.createLinearGradient(0,0,0,H*.5); gr.addColorStop(0,'#0b0a09'); gr.addColorStop(.55,'rgba(11,10,9,.9)'); gr.addColorStop(1,'rgba(11,10,9,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*.5); }
    if(art&&v.lettered){}
    else if(art){ g.fillStyle='#f1f1ef'; if(EN) htext(g,v.title,W-44,56,v.title.split(' ').length>4?34:44,'right'); else vtitle(g,v.title,W-92,54); }
    else if(EN){ g.fillStyle='#f1f1ef'; htext(g,v.title,W/2,96,50,'center'); }
    else if(L.lang==='ja'){ g.fillStyle='#f1f1ef'; vtext(g,v.title,W/2,70,110,10); }
    else if(lettering){ const lh=300, lw=lettering.width*lh/lettering.height; g.drawImage(lettering,(W-lw)/2,54,lw,lh); }
    else { g.fillStyle='#f1f1ef'; vtext(g,v.title,W/2,70,110,10); }
    if(!(art&&v.lettered)){ g.fillStyle='rgba(241,241,239,.75)'; g.font='20px '+F; g.textAlign='center'; g.fillText(v.author,W/2,H-46); }
  } else {
    g.fillStyle='#e9e8e3'; g.fillRect(0,0,W,H);
    g.fillStyle=BANDS[i%BANDS.length]; g.fillRect(0,H-150,W,150);
    g.strokeStyle='rgba(23,23,22,.55)'; g.lineWidth=1.5; g.strokeRect(28,28,W-56,H-56-150+28);
    const art=v.art&&arts[v.art];
    if(art){ const s=Math.max(W/art.width,(H-150)/art.height), w=art.width*s, h=art.height*s; g.save(); g.beginPath(); g.rect(0,0,W,H-150); g.clip(); g.drawImage(art,(W-w)/2,(H-150-h)/2,w,h);
      const gr=g.createLinearGradient(0,0,0,H*.6); gr.addColorStop(0,'rgba(11,10,9,.78)'); gr.addColorStop(1,'rgba(11,10,9,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*.6); g.restore(); }
    g.fillStyle=art?'#f1f1ef':'#171716';
    if(v.title&&EN){ g.textAlign='center'; htext(g,v.title,W/2,96,v.title.split(' ').length>3?44:56,'center'); }
    else if(v.title){ const cs=vcols(v.title); if(cs.length>1){ const m=Math.max(...cs.map(c=>[...c].length)), size=m>5?58:66; cs.forEach((c,k)=>vtext(g,c.trim(),W/2+(size+20)/2-k*(size+20),84,size,10)); } else { const n=[...v.title].length, size=n>5?66:n>4?78:96; vtext(g,v.title,W/2,84,size,12); } }
    else { g.font='italic 60px "Cormorant Garamond"'; g.textAlign='center'; g.fillStyle='rgba(23,23,22,.45)'; g.fillText(roman(i+1),W/2,250); }
    g.fillStyle='#f1f1ef'; g.textAlign='center';
    g.font='22px '+F; g.fillText(v.author||T.soon,W/2,H-86);
    g.font='15px "Cormorant Garamond"'; g.fillText('WORLD LITERATURE PLAY COLLECTION  ·  '+roman(i+1),W/2,H-48);
    grain(g,W,H,10);
  }
  { const J=46;
    const D=v.dark, a=D?1:.3;   // 밝은 책은 천 결·홈을 약하게: 진하면 모기장·때처럼 보인다
    weave(g,0,J,H,CLOTH(D),D?1:.28);
    if(!D){ g.fillStyle=BANDS[i%BANDS.length]; g.fillRect(0,H-150,J,150); }   // 띠지는 천 위를 감싼다
    let gr=g.createLinearGradient(J-2,0,J+22,0); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(.18,'rgba(0,0,0,'+.75*a+')'); gr.addColorStop(.5,'rgba(0,0,0,'+.45*a+')'); gr.addColorStop(.72,'rgba(255,255,255,'+(D?.16:.5)+')'); gr.addColorStop(1,'rgba(255,255,255,0)'); g.fillStyle=gr; g.fillRect(J-2,0,24,H);
    gr=g.createLinearGradient(0,0,J,0); gr.addColorStop(0,'rgba(0,0,0,'+.35*a+')'); gr.addColorStop(.5,'rgba(255,255,255,.05)'); gr.addColorStop(1,'rgba(0,0,0,'+.2*a+')'); g.fillStyle=gr; g.fillRect(0,0,J,H);
    gr=g.createLinearGradient(W-10,0,W,0); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.12)'); g.fillStyle=gr; g.fillRect(W-10,0,10,H);
  }
  return tex(c);
}
function spine(i){
  const v=vol(i), c=document.createElement('canvas'); c.width=SW; c.height=H; const g=c.getContext('2d');
  g.fillStyle=v.dark?'#0b0a09':'#e4e3de'; g.fillRect(0,0,SW,H);
  weave(g,0,SW,H,CLOTH(v.dark),v.dark?1:.28);
  if(!v.dark){ g.fillStyle=BANDS[i%BANDS.length]; g.fillRect(0,H-150,SW,150); }
  g.fillStyle=v.dark?'#f1f1ef':'#171716';
  if(v.title&&EN){ g.save(); g.translate(SW/2,56); g.rotate(Math.PI/2); g.font='400 30px "Cormorant Garamond"'; g.textAlign='left'; g.textBaseline='middle'; g.fillText(v.title,0,0); g.restore(); }
  else if(v.title){ const n=[...v.title].length; vtext(g,v.title,SW/2,60,n>9?24:n>5?30:36,n>9?5:8,400); }
  g.fillStyle=v.dark?'rgba(241,241,239,.7)':'#f1f1ef'; g.font='italic 22px "Cormorant Garamond"'; g.textAlign='center'; g.fillText(roman(i+1),SW/2,H-60);
  { const a=v.dark?1:.42, gr=g.createLinearGradient(0,0,SW,0); gr.addColorStop(0,'rgba(0,0,0,'+.6*a+')'); gr.addColorStop(.22,'rgba(0,0,0,'+.12*a+')'); gr.addColorStop(.52,'rgba(255,255,255,.10)'); gr.addColorStop(.8,'rgba(0,0,0,'+.18*a+')'); gr.addColorStop(1,'rgba(0,0,0,'+.62*a+')'); g.fillStyle=gr; g.fillRect(0,0,SW,H);
    for(const y of [0,H-7]){ const e=g.createLinearGradient(0,y,0,y+7); e.addColorStop(y?0:1,'rgba(0,0,0,0)'); e.addColorStop(y?1:0,'rgba(0,0,0,.45)'); g.fillStyle=e; g.fillRect(0,y,SW,7); }
    return tex(c); }
}
function pages(vertical){
  const c=document.createElement('canvas'); c.width=vertical?64:512; c.height=vertical?512:64; const g=c.getContext('2d');
  g.fillStyle='#f4f2ea'; g.fillRect(0,0,c.width,c.height);
  for(let k=0;k<64;k+=2){ g.fillStyle='rgba(120,112,96,'+(.10+Math.random()*.16)+')'; vertical?g.fillRect(k,0,1,512):g.fillRect(0,k,512,1); }
  return tex(c);
}
function tex(c){ const t=new THREE.CanvasTexture(c); t.colorSpace=THREE.SRGBColorSpace; t.anisotropy=8; return t; }

/* ── 장면 ── */
const canvas=document.getElementById('gl');
{ const t=document.createElement('canvas'); if(!(t.getContext('webgl2')||t.getContext('webgl'))){ document.documentElement.classList.add('nogl'); throw new Error('WebGL 없음: 글자 목록으로 대신함'); } }
const R=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2)); R.shadowMap.enabled=true; R.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(28,1,.1,100);
scene.add(new THREE.AmbientLight(0xffffff,1.55));
const sun=new THREE.DirectionalLight(0xffffff,1.9); sun.position.set(-3.2,5,10); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048); sun.shadow.radius=14; sun.shadow.blurSamples=24; sun.shadow.bias=-.0004;
Object.assign(sun.shadow.camera,{left:-12,right:12,top:8,bottom:-8,near:1,far:40}); scene.add(sun);
const wall=new THREE.Mesh(new THREE.PlaneGeometry(80,40),new THREE.ShadowMaterial({opacity:.13})); wall.position.z=-.75; wall.receiveShadow=true; scene.add(wall);

const BW=2, BH=2.9, BD=.34, BT=.035, OH=.055;                       // 책 크기, 표지 두께, 표지가 속지보다 나온 만큼
const edgeV=pages(true), edgeH=pages(false);
const std=o=>new THREE.MeshStandardMaterial(Object.assign({roughness:.8,metalness:0},o));
// 표지판: 배 쪽(펼치는 쪽) 두 모서리만 아주 조금 굴린다(양장본 표지판 느낌, 약 1~2mm). 책등 쪽은 책등에 가려서 그대로 둔다.
// 재질 순서: 0 옆면, 1 앞면(+z), 2 뒷면(-z)
const gBoard=(()=>{ const r=.03, w=BW/2, h=BH/2, sh=new THREE.Shape();
  sh.moveTo(-w,-h); sh.lineTo(w-r,-h); sh.absarc(w-r,-h+r,r,-Math.PI/2,0,false); sh.lineTo(w,h-r); sh.absarc(w-r,h-r,r,0,Math.PI/2,false); sh.lineTo(-w,h); sh.closePath();
  const e=new THREE.ExtrudeGeometry(sh,{depth:BT,bevelEnabled:false,curveSegments:6}).toNonIndexed(); e.translate(0,0,-BT/2);
  const P=e.attributes.position.array, N=e.attributes.normal.array, B=[[],[],[]];
  for(let t=0;t<P.length;t+=9){ const nz=N[t+2]+N[t+5]+N[t+8], k=nz>2.9?1:nz<-2.9?2:0; for(let j=0;j<9;j+=3) B[k].push(P[t+j],P[t+j+1],P[t+j+2],N[t+j],N[t+j+1],N[t+j+2]); }
  const g=new THREE.BufferGeometry(), pos=[], nor=[], uv=[]; let o=0;
  B.forEach((a,k)=>{ for(let i=0;i<a.length;i+=6){ pos.push(a[i],a[i+1],a[i+2]); nor.push(a[i+3],a[i+4],a[i+5]); uv.push((a[i]+w)/BW,(a[i+1]+h)/BH); } g.addGroup(o,a.length/6,k); o+=a.length/6; });
  g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3)); g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3)); g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2)); e.dispose(); return g; })();
const gBlock=new THREE.BoxGeometry(BW-OH-.03,BH-2*OH,BD-2*BT);
const gSpine=new THREE.CylinderGeometry(BD/2,BD/2,BH,20,1,false,Math.PI,Math.PI);
const paper=std({color:0xf4f2ea});
const blockMats=[std({map:edgeV}),paper,std({map:edgeH}),std({map:edgeH}),paper,paper];
function makeBook(){
  const g=new THREE.Group();
  const edge=std({color:0xdedcd6}), face=std({}), backM=std({color:0xe4e3de}), sp=std({});
  const front=new THREE.Mesh(gBoard,[edge,face,edge]); front.position.z=(BD-BT)/2;
  const back=new THREE.Mesh(gBoard,[edge,edge,backM]); back.position.z=-(BD-BT)/2;
  const bm=blockMats.map(x=>x.clone()); bm[4]=bm[5]=bm[1];
  const block=new THREE.Mesh(gBlock,bm); block.position.x=(.03-OH)/2;
  const spine=new THREE.Mesh(gSpine,[sp,edge,edge]); spine.position.x=-BW/2+.005; spine.scale.x=.62;   // 둥근 책등
  for(const m of [front,back,block,spine]){ m.castShadow=true; m.receiveShadow=true; g.add(m); }
  const all=[edge,face,backM,sp,bm[0],bm[1],bm[2],bm[3]]; for(const x of all) x.userData.base=x.color.clone();
  g.userData={i:-1,edge,face,backM,sp,all,k:1}; return g;
}
const POOL=13, books=[];
for(let k=0;k<POOL;k++){ const b=makeBook(); scene.add(b); books.push(b); }
const cache=new Map();
function skin(m,i){
  const u=m.userData; if(u.i===i) return; u.i=i;
  if(!cache.has(i)) cache.set(i,{c:cover(i),s:spine(i)});
  const t=cache.get(i), v=vol(i);
  u.face.map=t.c; u.sp.map=t.s; u.sp.bumpMap=t.s; u.sp.bumpScale=v.dark?1.2:.35; u.sp.roughness=.97;
  u.backM.userData.base.set(v.dark?0x0b0a09:0xe4e3de); u.edge.userData.base.set(v.dark?0x141312:0xdedcd6); u.k=-1;
  if(!u.skinned){ u.skinned=true; u.face.needsUpdate=u.sp.needsUpdate=true; }   // 셰이더는 그림이 처음 붙을 때만 다시 짠다(넘길 때마다 다시 짜면 느린 폰에서 끊긴다)
}

/* ── 스크롤: 값은 바로 쓰지 않고 한 박자 늦게 따라간다 ── */
const STEP=()=>innerWidth<900?150:220;
// 스크롤 매핑: 제목이 있는 권은 한 권에 STEP, 제목 없는 권(출간 예정)은 한 권에 STEP/3 만 내리면 넘어간다. 스크롤 위치(px, 책장 시작 기준) ↔ 권 번호는 이 두 함수로만 바꾼다.
const NR=REAL.length, THIN=1/3;
const posOf=i=>{ i=Math.min(TOTAL-1,Math.max(0,i)); return (i<=NR?i:NR+(i-NR)*THIN)*STEP(); };
const idxOf=y=>{ const u=y/STEP(); return u<=NR?u:NR+(u-NR)/THIN; };
const RUN=()=>posOf(TOTAL-1);
const RM=matchMedia('(prefers-reduced-motion:reduce)').matches||new URLSearchParams(location.search).get('rm')==='1';   // 동작 줄이기: 관성·회전·떠다님 없이 권이 바로 바뀐다
if(RM) document.documentElement.classList.add('rm');
const SM=RM?'auto':'smooth';
const run=document.getElementById('run');
const hero=document.getElementById('hero'), booksUI=document.getElementById('books');
let cur=0, vel=0, wide=true, idle, heroH=0, lastW=0;
const brandEl=document.querySelector('.brand'); if(VB) document.getElementById('hero').appendChild(brandEl);   // 전집명은 첫 화면 안에 둬서 다른 글자와 똑같이 스크롤된다(따로 붙이면 폰에서 떨린다)
const probe=document.createElement('div'); probe.style.cssText='position:fixed;left:0;top:0;width:0;height:100vh;height:100svh;visibility:hidden;pointer-events:none'; document.body.appendChild(probe);
const FIXH=()=>parseFloat(document.documentElement.style.getPropertyValue('--H'))||0;
function size(){
  // 폰은 주소창이 접히고 펴질 때마다 창 높이가 바뀐다. 그때마다 다시 재면 책 크기가 튀므로,
  // 캔버스는 가장 큰 높이(lvh)로 고정하고 자리 계산은 가장 작은 높이(svh)로 한 번만 한다.
  const w=innerWidth, coarse=matchMedia('(pointer:coarse)').matches, h=Math.min(FIXH()||1e9,probe.offsetHeight||1e9,innerHeight); lastW=w;
  canvas.style.height=''; const hL=coarse?Math.max(canvas.clientHeight||0,innerHeight,Math.min(screen.height||0,1400)):(canvas.clientHeight||innerHeight);
  if(coarse){ canvas.style.height=hL+'px'; if(far) far.style.height=hL+'px'; }
  let cleared=false; { const k=R.getPixelRatio(); if(canvas.width!==Math.floor(w*k)||canvas.height!==Math.floor(hL*k)||!sizeKey){ R.setSize(w,hL,false); cleared=true; } }   // 크기가 그대로면 캔버스를 건드리지 않는다(건드리면 그림이 지워져 다시 그려야 한다)
  cam.aspect=w/hL; wide=w>=900;
  cam.position.set(0,0,wide?13.5:Math.max(15,11.5/cam.aspect)); cam.updateProjectionMatrix();
  heroH=hero.offsetHeight; run.style.height=RUN()+h+'px';      // 마지막 권까지 닿게
  // 책 놓을 자리: 글자와 버튼 사이 빈 곳 한가운데, 들어갈 만큼만 크게
  for(const id of ['info','act']) document.getElementById(id).style.translate='';   // 재는 동안은 제자리
  const Hv=2*cam.position.z*Math.tan(14*Math.PI/180), ib=document.getElementById('info').getBoundingClientRect(); PPU=hL/Hv;
  const top=VB?(wide?64:72):(wide?96:ib.top+stageInfoH+20), bot=h-(VB?(wide?196:(document.documentElement.classList.contains('hs')?208:328)):(wide?120:112));   // 줄 문법 버튼(a1)은 두 줄이라 폰에서 자리를 더 준다
  if(VB){ const sp=vname.firstChild; if(EN){ vname.style.fontSize='100px'; vname.style.fontSize=Math.min(100*(h-(wide?48:40))/Math.max(1,sp.offsetHeight),(h-(wide?48:40))/9.3).toFixed(2)+'px'; }   // 영어 이름이 짧아도 한국어 전집명보다 굵어지지 않게(폭이 책·목록을 침범하지 않게)
    else vname.style.fontSize=((h-(wide?48:40))/[...T.series].reduce((n,c)=>n+(c===' '?.3:1),0)).toFixed(2)+'px';
    { const fw=wide?canvas.width:1, fh=wide?canvas.height:1; if(far.width!==fw||far.height!==fh){ far.width=fw; far.height=fh; cleared=true; } } cx=wide?0:(52/w)*Hv*cam.aspect;
    capPending=true; }
  fit=Math.min(VB&&!wide?1.3:1,Math.max(.45,(bot-top)/hL*Hv/(BH*1.22*1.1)));
  stageY=(.5-((top+bot)/2)/hL)*Hv;
  // 첫 화면에서는 책이 바닥에 윗부분만 내밀고 있다가, 내리면 제자리로 올라온다
  if(VB&&capPending){ capPending=false;                          // 저자·제목은 책 바로 아래, 책 왼쪽 끝에 맞춘다
    const s=1.22*fit, hw=BW*s/2/Hv*hL*.95, hh=BH*s/2/Hv*hL, mx=w/2+cx/Hv*hL, my=(.5-stageY/Hv)*hL;
    info.style.left=Math.round(mx-hw)+'px'; info.style.width=Math.round(Math.max(hw*2,Math.min(300,innerWidth-(mx-hw)-16)))+'px'; info.style.top=Math.round(my+hh+24)+'px'; info.style.right='auto';
    const at=Math.round(my+hh+24)+(info.offsetHeight||56)+24; Object.assign(act.style,{left:Math.round(mx-hw)+'px',right:'auto',width:Math.round(hw*2)+'px',top:at+'px',bottom:'auto',justifyContent:'flex-start'}); }
  { const sl=document.querySelector('.shelfline'), slB=sl?sl.getBoundingClientRect().bottom+scrollY+24:0;   // 첫 화면에 걸친 책은 목차 아래로만 (화면이 짧으면 가려진다)
    peekD=stageY+.5*BH*1.22*fit-(.5-Math.max(h-(wide?120:(h<700?52:240)),slB)/hL)*Hv; }
  if(wide){ peekD=stageY+.02*Hv; heroX=.21*w/hL*Hv; } else heroX=0;
  cam.updateMatrixWorld(); fr.setFromProjectionMatrix(frM.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse));
  { const k=[w,hL,wide,cam.position.z,fit,stageY,peekD,heroX,cx,PPU].map(v=>typeof v==='number'?v.toFixed(3):v).join(); if(cleared||k!==sizeKey){ sizeKey=k; kick=Math.max(kick,1); } }   // 자리가 실제로 바뀌었을 때만 다시 그린다(글꼴이 다 왔다는 신호처럼 아무것도 안 바뀌는 호출이 많다)
}
let sizeKey='', kick=1, vgN=0, PPU=0, fit=1, stageY=0, stageInfoH=180, peekD=0, rise=0, cx=0, capPending=false, heroX=0, heroK=0;
// 폰: 권 목록은 재생 버튼에서 48px 넘게 떨어질 때만 보인다(주소창이 펴져 화면이 낮으면 숨는다)
function vgap(){ if(!vlist) return; if(wide){ vlist.style.visibility=''; return; } const a={top:act.offsetParent?act.offsetParent.getBoundingClientRect().top+act.offsetTop:act.getBoundingClientRect().top}, v={top:vlist.getBoundingClientRect().top-(parseFloat(lateS)||0)}; vlist.style.visibility=(v.top-(a.top+56)>=44)?'':'hidden'; }   // 전환 중에는 목록이 밀려 있으니 그만큼 빼고 잰다
addEventListener('resize',()=>{ const H=document.documentElement, fx=FIXH();
  if(innerWidth===lastW&&matchMedia('(pointer:coarse)').matches){   // 폭이 그대로면 주소창·아래 바가 움직인 것: 다시 짜지 않는다
    // 단, 처음 잰 높이보다 조금 더 낮아졌으면(바가 숨은 채로 열렸다가 나온 경우) 한 번만 낮은 쪽으로 맞춘다. 그래야 아래 목록이 바에 안 가린다. 자판이 올라온 것(크게 줄어듦)은 무시.
    if(fx&&innerHeight<fx-8&&innerHeight>fx*.75&&!H.classList.contains('finding')){ H.style.setProperty('--H',innerHeight+'px'); size(); }
    vgap(); return; }
  if(fx) H.style.setProperty('--H',innerHeight+'px');
  size(); vgap(); });
if(window.visualViewport) visualViewport.addEventListener('resize',()=>vgap());
let lastY=0, dirY=0;
addEventListener('scroll',()=>{ const dy=scrollY-lastY; if(Math.abs(dy)>.5) dirY=Math.sign(dy); lastY=scrollY; clearTimeout(idle);
  const inHero=scrollY<heroH-1;
  idle=setTimeout(()=>{ if(scrollY>heroH+STEP()) document.body.classList.add('moved'); const y=scrollY-heroH; if(y>RUN()+4) return;
    // 첫 화면↔책장: 방향만 보고 끝까지 보낸다(내리기 시작하면 첫 권까지, 올리기 시작하면 맨 위까지). 반 넘게 굴려야 넘어가던 것 고침
    const t=y<0?(dirY>0?heroH:0):heroH+posOf(Math.max(0,Math.round(idxOf(y)))); if(Math.abs(t-scrollY)>1) scrollTo({top:t,behavior:SM}); },inHero?90:200); },{passive:true});

const ss=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
// 폰: 옆 책은 따로 그려 겹치지 않고, 같은 장면 안에서 종이색 쪽으로 옅게 한다. 캔버스 두 장을 매 프레임 맞추지 않으니 느린 폰에서도 한 프레임 어긋남이 없다.
const PAPERC=new THREE.Color(0xf1f1ef), DIM=.58;
function tint(m,k){ const u=m.userData; k=Math.round(k*50)/50; if(u.k===k) return; u.k=k; for(const x of u.all){ x.color.copy(x.userData.base).multiplyScalar(k); x.emissive.copy(PAPERC).multiplyScalar(1-k); } }
function place(m,d,t){
  const a=Math.abs(d), s=Math.sign(d), near=1-ss(0,1,a);            // near: 걸린 책일수록 1
  const gap=wide?1.3:.95, first=wide?2.25:1.98;
  const x=(VB?cx:(wide?.5:0))+s*(ss(0,1,a)*first+Math.max(0,a-1)*gap)*fit;
  m.position.set(x+heroX*heroK, stageY-rise+(near*.12+(RM?0:VB?.025*near:Math.sin(t*.9+m.userData.i)*.025*near))*fit, (-ss(0,1,a)*.5-Math.max(0,a-1)*(d<0?1.0:.05))*fit);
  m.rotation.y=.34+(d>0? ss(0,1,a)*.62 : -ss(0,1,a)*.86) + vel*.5;  // 넘어갈 때 책이 돈다
  m.rotation.z=-.05-d*.012+vel*.08; m.rotation.x=-.04;
  const out=VB? 1-(wide? ss(1.15,1.7,-d) : d>0? ss(1.15,1.7,a) : ss(.35,.95,a)) : wide? 1-ss(1.05,1.7,-d) : 1;   // 넓은 화면: 방금 지난 책 한 권은 왼쪽에 흐리게 남는다(되돌아갈 수 있다는 단서). 폰: 자리가 없어 지난 책은 바로 빠진다
  m.scale.setScalar((.92+near*.3)*Math.max(.001,out)*fit*(1+(wide?.14:0)*heroK));
  m.visible=a<6.6&&out>.01;
}

/* ── 글자: 책이 자리 잡은 뒤 줄 단위로 뒤따라 온다 ── */
const $=id=>document.getElementById(id);
const info=$('info'), act=$('act'), titleEl=info.querySelector('.title');
let shown=-1, sw;
function words(i){
  const v=vol(i);
  $('t-vol').innerHTML='제'+(i+1)+'권<i>Vol. '+roman(i+1)+'</i>';
  $('t-title').textContent=v.title||T.soon; titleEl.style.removeProperty('font-size'); requestAnimationFrame(()=>{ const sw=$('t-title').offsetWidth, cw=Math.min(titleEl.clientWidth||1e9, innerWidth-titleEl.getBoundingClientRect().left-(wide?48:20)); /* 화면 오른쪽 끝도 넘지 않게 */ if(cw&&sw>cw){ const fs=parseFloat(getComputedStyle(titleEl).fontSize); titleEl.style.setProperty('font-size',Math.max(14,Math.floor(fs*cw/sw*.96))+'px','important'); } });   // 긴 제목은 줄바꿈 대신 한 줄에 맞춰 줄인다(밑 줄과 안 겹치게) titleEl.classList.toggle('long',[...(v.title||'')].length>=5); info.classList.toggle('blank',!!v.blank);
  $('t-author').textContent=v.author||'—'; $('t-year').textContent=v.year||'—'; $('t-orig').textContent=v.orig||'—';
  act.innerHTML=v.play?`<a href="${v.play}" data-ev="hub-play-vol${p2n(v.no||i+1)}"><b></b><span>${T.play}</span><i>${T.mins}</i></a><a class="sub" href="${v.read}" data-ev="hub-read-vol${p2n(v.no||i+1)}" target="_blank" rel="noopener"><span>${T.read}</span></a>`:(v.blank?'':'<em>'+T.soon+'</em>'+(v.read?`<a class="sub pre" href="${v.read}" data-ev="hub-preread-vol${p2n(v.no||i+1)}" target="_blank" rel="noopener"><span>${T.readFirst}</span></a>`:''));
  $('count').textContent=roman(i+1)+' / '+roman(TOTAL);
  if(VB) vwords(i);
  [...info.querySelectorAll('.ln>span')].forEach(e=>e.style.setProperty('--d',e.id==='t-title'?'90ms':'0ms'));   // 들어올 때만 위에서부터 차례로: 저자 → 제목 → 플레이
}
function text(i){
  if(i===shown) return; shown=i;
  // 나갈 때는 짧게 위로 빠지고(0.2초), 다 빠진 뒤에 글자를 바꿔서, 아래에서 차례로 올라온다. 빠지는 도중에 글자가 바뀌면 튀어 보인다.
  for(const e of [info,act]){ e.classList.remove('on'); e.classList.add('out'); }
  clearTimeout(sw); sw=setTimeout(()=>{ for(const e of [info,act]){ e.classList.add('snap'); e.classList.remove('out'); }
    words(i); void info.offsetWidth; for(const e of [info,act]) e.classList.remove('snap');
    requestAnimationFrame(()=>{ info.classList.add('on'); act.classList.add('on'); }); },RM?0:215);
}

/* 클릭 수 재기 (GoatCounter, 쿠키 없음) */
function track(name){ try{ window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:name,title:name,event:true}); }catch(e){} }
act.addEventListener('click',e=>{ const a=e.target.closest('a[data-ev]'); if(a) track(a.dataset.ev); });

/* ── 진행 막대: 전집에서 지금 어디쯤인지 ── */
const rail=$('rail'), knob=$('knob'), lab=$('lab'); let labI=-1;
for(let k=0;k<=8;k++){ const t=document.createElement('i'); t.style.setProperty('--p',k/8); rail.insertBefore(t,knob); }
function progress(){
  const y=Math.max(0,cur)/Math.max(1,TOTAL-1)*(wide?rail.clientHeight:rail.clientWidth);
  rail.style.setProperty('--y',y.toFixed(1)+'px'); rail.style.setProperty('--s',(1+Math.min(.7,Math.abs(vel)*7)).toFixed(3));   // 빨리 넘길수록 표식이 늘어난다
  const i=Math.max(0,Math.round(cur)); if(i!==labI){ labI=i; lab.innerHTML='<b>'+roman(i+1)+'</b>'+(vol(i).title||T.soon); }
}

const ray=new THREE.Raycaster(), ptr=new THREE.Vector2();
function hit(e){ ptr.set(e.clientX/innerWidth*2-1,-(e.clientY/(canvas.clientHeight||innerHeight))*2+1); ray.setFromCamera(ptr,cam);
  const h=ray.intersectObjects(books.filter(b=>b.visible),true)[0]; return h?h.object.parent.userData.i:-1; }
const goTo=i=>scrollTo({top:heroH+posOf(i),behavior:SM});
addEventListener('click',e=>{ if(scrollY<heroH*.9||(e.target.closest&&e.target.closest('a,button,input,.fbar,.fveil,.pub,.plain'))) return; const i=hit(e); if(i<0) return;
  if(i===Math.round(cur)&&vol(i).play){ track('hub-play-vol'+p2n(vol(i).no||i+1)+'-cover'); leave(vol(i).play,i); } else goTo(i); });
/* 플레이: 책이 화면을 덮으며 게임으로 넘어간다. 걸린 책의 화면 자리에서 검은 판이 게임 화면 크기로 커지고 종이는 어두워진다.
   1권 한글 표지는 '변신' 글자가 게임 타이틀 자리로 옮겨 가며 흐려져, 게임 로딩(같은 자리에서 글자가 차오름)으로 그대로 이어진다. */
const corner=new THREE.Vector3();
function bookRect(i){ const b=books.find(b=>b.visible&&b.userData.i===i); if(!b) return null;
  const c=canvas.getBoundingClientRect(); let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; b.updateWorldMatrix(true,false);
  for(const sx of [-1,1]) for(const sy of [-1,1]){ corner.set(sx*BW/2,sy*BH/2,BD/2); b.localToWorld(corner).project(cam);
    const x=c.left+(corner.x+1)/2*c.width, y=c.top+(1-corner.y)/2*c.height; x0=Math.min(x0,x); x1=Math.max(x1,x); y0=Math.min(y0,y); y1=Math.max(y1,y); }
  return x1-x0>8&&y1-y0>8&&x0<innerWidth&&x1>0&&y0<innerHeight&&y1>0?{x:x0,y:y0,w:x1-x0,h:y1-y0}:null; }
let leaving=null;
function leave(url,i,from){ if(leaving) return; try{ const u=new URL(url,location.href); if(!u.searchParams.has('lang')) u.searchParams.set('lang',L.lang); url=u.href; }catch(e){}   // 게임 로딩 화면도 같은 언어로
  if(RM||!document.body.animate){ location.href=url; return; }
  const vw=innerWidth, vh=innerHeight, sw=Math.min(vw,vh*9/16), sh=Math.min(vh,vw*16/9), sx=(vw-sw)/2, sy=(vh-sh)/2;
  const r=bookRect(i)||(from&&from.getBoundingClientRect&&(q=>({x:q.left,y:q.top,w:Math.max(q.width,1),h:Math.max(q.height,1)}))(from.getBoundingClientRect()))||{x:vw/2,y:vh/2,w:1,h:1};
  const o=document.createElement('div'); o.setAttribute('aria-hidden','true');
  o.style.cssText='position:fixed;z-index:9999;overflow:hidden;pointer-events:auto;will-change:left,top,width,height';
  const ez='cubic-bezier(.7,0,.2,1)', D=1000, px=v=>v+'px';
  const a=o.animate([{left:px(r.x),top:px(r.y),width:px(r.w),height:px(r.h),borderRadius:'3px',background:'rgba(11,10,9,0)',boxShadow:'0 0 0 200vmax rgba(0,0,0,0)'},
    {background:'rgba(11,10,9,1)',boxShadow:'0 0 0 200vmax rgba(0,0,0,.05)',offset:.3},
    {left:px(sx),top:px(sy),width:px(sw),height:px(sh),borderRadius:'0px',background:'#000',boxShadow:'0 0 0 200vmax rgba(0,0,0,1)'}],{duration:D,easing:ez,fill:'forwards'});
  if(i===0&&L.lang==='ko'&&lettering){ const im=new Image(); im.src=lettering.src; im.alt='';
    im.style.cssText='position:absolute;display:block;height:auto'; o.appendChild(im);
    im.animate([{left:'37.8%',top:'7.3%',width:'24.4%',opacity:0},{opacity:0,offset:.12},{opacity:1,offset:.3},{opacity:1,offset:.6},{left:'3.3%',top:'6.6%',width:'44.4%',opacity:.09}],{duration:D,easing:ez,fill:'forwards'}); }
  document.body.appendChild(o); leaving=o;
  let gone=false; const go=()=>{ if(gone) return; gone=true; location.href=url; };
  a.onfinish=()=>setTimeout(go,120); setTimeout(go,D+600); }
/* 뒤로 돌아오면(bfcache) 덮개를 걷는다 */
addEventListener('pageshow',()=>{ if(leaving){ leaving.remove(); leaving=null; kick=3; } });
/* 플레이 링크(첫 화면·책 아래·글자 목록)는 모두 이 전환을 거친다. 새 탭·보조키는 그대로 둔다 */
addEventListener('click',e=>{ if(e.defaultPrevented||e.button||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey) return;
  const a=e.target.closest&&e.target.closest('a[href]'); if(!a||a.target==='_blank') return;
  const i=L.vols.findIndex(v=>v.play&&a.href===new URL(v.play,location.href).href); if(i<0) return;
  e.preventDefault(); leave(a.href,i,a); });
addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; document.documentElement.style.cursor=scrollY>=heroH*.9&&!(e.target.closest&&e.target.closest('a,button,input,.fbar,.pub'))&&hit(e)>=0?'pointer':''; });
/* 폰: 좌우로 밀어도 넘어간다 (위아래 스크롤은 그대로). 손가락을 따라오고, 떼면 가까운 권에 선다. */
{ let sx=0, sy=0, s0=0, lock=0, lx=0, lt=0, vx=0;
  addEventListener('touchstart',e=>{ if(e.touches.length!==1||scrollY<heroH*.9||scrollY>heroH+RUN()+4||e.target.closest('a,button,.fbar,.fveil')){ lock=-1; return; } const t=e.touches[0]; sx=lx=t.clientX; sy=t.clientY; s0=scrollY; lock=0; vx=0; lt=e.timeStamp; },{passive:true});
  addEventListener('touchmove',e=>{ if(lock<0) return; const t=e.touches[0], dx=t.clientX-sx, dy=t.clientY-sy;
    if(!lock){ if(Math.abs(dx)<8&&Math.abs(dy)<8) return; lock=Math.abs(dx)>Math.abs(dy)*1.2?1:-1; if(lock<0) return; }
    if(e.cancelable) e.preventDefault();
    const dt=Math.max(1,e.timeStamp-lt); vx=.7*vx+.3*(t.clientX-lx)/dt; lx=t.clientX; lt=e.timeStamp;
    scrollTo(0,heroH+posOf(idxOf(s0-heroH)-dx/(innerWidth*.55))); },{passive:false});   // 손가락 거리는 권 수로 센다(출간 예정 구간에서도 한 번 밀면 한 권)
  addEventListener('touchend',()=>{ if(lock!==1) return; lock=0; const x=idxOf(scrollY-heroH);
    goTo(Math.abs(vx)>.35? (vx<0?Math.ceil(x+.05):Math.floor(x-.05)) : Math.round(x)); },{passive:true}); }
/* 첫 화면 목차: 제목(또는 그 위 문진)을 누르면 그 권으로 */
document.querySelectorAll('.shelfline [data-i]').forEach(el=>{ const go=()=>{ track('hub-toc-vol'+p2n(+el.dataset.i+1)); goTo(+el.dataset.i); };
  el.addEventListener('click',go); el.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.stopPropagation(); go(); } }); });
{ const ln=document.querySelector('.lens'), first=document.querySelector('.shelfline [data-i]'); let p0=null;
  if(ln&&first){ ln.addEventListener('pointerdown',e=>{ p0=[e.clientX,e.clientY]; });
    ln.addEventListener('pointerup',e=>{ if(p0&&Math.hypot(e.clientX-p0[0],e.clientY-p0[1])<8) { const t=(window.__lensOver&&window.__lensOver())||first; window.__lensPress?window.__lensPress(()=>t.click()):t.click(); } p0=null; }); } }
addEventListener('keydown',e=>{ if(scrollY<heroH*.9||document.documentElement.classList.contains('finding')) return; const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]; if(!d) return;
  if(d<0&&Math.round(cur)===0) return; e.preventDefault(); goTo(Math.round(idxOf(scrollY-heroH))+d); });

/* ── 시안 B 부속 ── */
/* 찾기: 제목·저자(한·영·일)·원제·권 번호. 고르면 책장이 그 권으로 넘어간다. 먼 권은 1초 안에. */
{ const H=document.documentElement, fq=document.getElementById('fq'), fres=document.getElementById('fres'); let hits=[], sel=0, jump=0;
  const norm=x=>x.toLowerCase().normalize('NFKC').replace(/[\s·・.,'’-]/g,'');
  const esc=x=>x.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
  const mark=(t,q)=>{ const k=t.toLowerCase().indexOf(q.trim().toLowerCase()); return k<0||!q.trim()?esc(t):esc(t.slice(0,k))+'<mark>'+esc(t.slice(k,k+q.trim().length))+'</mark>'+esc(t.slice(k+q.trim().length)); };
  const draw=()=>{ const q=fq.value, n=norm(q); hits=[];
    if(n){ const num=/^\d+$/.test(n)?+n:0; L.keys.forEach((k,i)=>{ if(norm(k).includes(n)||num===i+1) hits.push(i); }); hits=hits.slice(0,5); }
    sel=Math.min(sel,Math.max(0,hits.length-1));
    fres.innerHTML=!n?'':hits.length?hits.map((i,k)=>'<li role="option" data-i="'+i+'"'+(k===sel?' class="on" aria-selected="true"':'')+'><b>('+String(i+1).padStart(2,'0')+')</b><span>'+mark(REAL[i].title,q)+'</span><u>'+mark(REAL[i].author,q)+'</u></li>').join(''):'<li class="none">'+T.none+'</li>'; };
  // 자판이 올라오면 iOS(특히 인앱 브라우저)가 보이는 영역(visualViewport)을 아래로 밀어서, 화면 위쪽에 고정한 입력창이 밖으로 나간다. 열려 있는 동안 입력창을 보이는 영역 위쪽에 붙여 둔다.
  const fbarEl=document.getElementById('fbar'), vv=window.visualViewport;
  const pin=()=>{ const on=H.classList.contains('finding')&&vv; fbarEl.style.translate=on?vv.offsetLeft.toFixed(1)+'px '+vv.offsetTop.toFixed(1)+'px':''; };
  if(vv){ vv.addEventListener('resize',pin); vv.addEventListener('scroll',pin); }
  const close=()=>{ H.classList.remove('finding'); fq.blur(); pin(); };
  // 찾기가 열려 있는 동안엔 뒤 책장이 넘어가지 않게 스크롤을 잠근다(손가락·휠·스와이프)
  { const lock=e=>{ if(H.classList.contains('finding')) e.preventDefault(); }; addEventListener('touchmove',lock,{passive:false}); addEventListener('wheel',lock,{passive:false}); }
  const open=()=>{ H.classList.add('finding'); fq.value=''; sel=0; draw(); fq.placeholder=T.findPh; fq.focus({preventScroll:true}); pin(); setTimeout(pin,350); };
  const far2=i=>{ const to=heroH+posOf(i), from=scrollY, d=Math.abs(to-from); if(d<STEP()*3.5||RM){ d<STEP()*3.5?goTo(i):scrollTo(0,to); return; }
    const t0=performance.now(), id=++jump; const step=t=>{ if(id!==jump) return; const p=Math.min(1,(t-t0)/900), e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2; scrollTo(0,from+(to-from)*e); if(p<1) requestAnimationFrame(step); }; requestAnimationFrame(step); };
  const pick=i=>{ close(); track('hub-find-vol'+String(i+1).padStart(2,'0')); far2(i); };
  document.getElementById('fword').addEventListener('click',open);
  document.getElementById('fclose').addEventListener('click',close);
  document.getElementById('fveil').addEventListener('click',close);
  fq.addEventListener('input',()=>{ sel=0; draw(); });
  fq.addEventListener('keydown',e=>{ if(e.isComposing) return;
    if(e.key==='Escape') close(); else if(e.key==='Enter'){ if(hits.length) pick(hits[sel]); }
    else if(e.key==='ArrowDown'||e.key==='ArrowUp'){ if(!hits.length) return; e.preventDefault(); sel=(sel+(e.key==='ArrowDown'?1:hits.length-1))%hits.length; draw(); } });
  fres.addEventListener('click',e=>{ const li=e.target.closest('li[data-i]'); if(li) pick(+li.dataset.i); });
  addEventListener('scroll',()=>{ const past=scrollY>heroH+RUN()+40; H.classList.toggle('past',past); if(H.classList.contains('finding')&&(past||scrollY<heroH*.5)) close(); },{passive:true});
}
let far, fg, vname, vlist;
const p2=n=>'('+String(n).padStart(2,'0')+')';
if(VB){
  document.documentElement.classList.add('vb');
  far=document.createElement('canvas'); far.id='far'; fg=far.getContext('2d'); canvas.before(far);
  vname=document.createElement('div'); vname.className='vname'; vname.innerHTML='<span>'+T.series+'</span>'; far.before(vname);
  vlist=document.createElement('ol'); vlist.className='vlist'; booksUI.appendChild(vlist);
  const c=document.createElement('div'); c.className='vcorner'; c.innerHTML='<span>WORLD LITERATURE PLAY COLLECTION</span><nav class="lang"></nav>'; c.querySelector('.lang').innerHTML=document.querySelector('.hero .lang').innerHTML; const ak=document.createElement('a'); ak.className='ask'; ak.href='#pub'; ak.textContent=T.ask; c.insertBefore(ak,c.querySelector('.lang')); booksUI.appendChild(c);
}
let vShown=-1, lateS='', lastSig='', idleN=0, bobS='';
function vlistDraw(i){   // 아래 권 목록은 스크롤 위치를 바로 따라간다(책·글자처럼 늦게 따라오지 않는다)
  vShown=i; const n=wide?3:1, a=Math.max(0,Math.min(TOTAL-1-2*n,i-n)); let h='';
  for(let k=a;k<=Math.min(TOTAL-1,a+2*n);k++){ const v=vol(k); h+=`<li class="${k===i?'now':''}"><b>${p2(k+1)}</b><span>${v.title||T.soon}</span><i>${v.author||''}</i></li>`; }
  vlist.innerHTML=h;
}
function vwords(i){
  vlistDraw(vShown<0?i:vShown);
  $('t-vol').innerHTML=p2(i+1)+'<i>/ '+p2(TOTAL)+'</i>';
  const v=vol(i); $('t-author').textContent=v.blank?'':L.line(v);
}
for(const ev of ['visibilitychange','pageshow','focus']) addEventListener(ev,()=>{ kick=3; }); document.addEventListener('visibilitychange',()=>{ kick=3; }); canvas.addEventListener('webglcontextrestored',()=>{ kick=3; });   // 탭을 다녀오면 한 번 다시 그린다(쉬는 동안엔 안 그리므로)
let last=performance.now(), nudged=TOTAL<2, nudgeAt=0, nudgeT=0;
// 화면 밖에 놓인 책(넓은 화면에서 오른쪽으로 줄 선 책들)은 보이는 책으로 치지 않는다. 넉넉하게 잰다(책 높이를 반지름으로).
const fr=new THREE.Frustum(), frM=new THREE.Matrix4(), frS=new THREE.Sphere();
function inView(m){ frS.center.copy(m.position); frS.radius=BH*m.scale.x; return fr.intersectsSphere(frS); }
const snap=document.createElement('canvas'), sg=snap.getContext('2d'); let snapOK=false, sceneIdle=0, lastScene='';
function frame(now){
  if(scrollY>heroH+RUN()+innerHeight+40){ last=now; requestAnimationFrame(frame); return; }   // 맨 아래 구역이 책장을 다 덮으면 그리지 않는다(배터리)
  const dt=Math.min(.05,(now-last)/1000); last=now;
  if(!wide&&(++vgN%12)===0) vgap();   // 폰: 주소창·하단 바가 나오고 들어가는 건 resize 가 안 올 때가 있어서 계속 본다
  const target=Math.min(TOTAL-1,Math.max(0,idxOf(scrollY-heroH)));
  const pr=Math.min(1,scrollY/Math.max(1,heroH)); heroK=1-pr*pr*(3-2*pr); rise=peekD*heroK;
  const show=ss(.45,.95,scrollY/Math.max(1,heroH));              // 첫 화면이 올라가면 책장이 열린다
  info.style.translate=act.style.translate=(heroX*heroK*PPU).toFixed(1)+'px '+(rise*PPU).toFixed(1)+'px';   // 저자·제목·플레이는 책에 붙어서 같이 올라온다(책 위에 먼저 뜨지 않게)
  booksUI.style.opacity='1'; booksUI.style.visibility=pr<.02?'hidden':'visible';
  // 책장은 한 장의 종이: 저자·제목·플레이는 책에 붙어 움직이고, 나머지(세로 전집명·아래 목록·찾기)는 첫 화면 바로 아래에 이어 붙은 것처럼 같이 오르내린다. 페이드 없음, 겹침 없음.
  { const sy=((1-pr)*(FIXH()||innerHeight)).toFixed(1); if(sy!==lateS){ lateS=sy; const t='0 '+sy+'px'; for(const e of booksUI.children) if(e!==info&&e!==act) e.style.translate=t; if(vname){ vname.style.translate=t; vname.style.opacity='1'; } } }
  { const vi=Math.round(target); if(VB&&vlist&&vi!==vShown&&scrollY>=heroH*.5) vlistDraw(vi); }
  const prev=cur;
  if(RM){ cur=Math.round(target); vel=0; }
  else{ cur+=(target-cur)*(1-Math.exp(-dt*7.5)); vel+=((cur-prev)-vel)*(1-Math.exp(-dt*10)); }
  // 책장이 처음 열리면 책이 한 번 옆으로 밀렸다 돌아온다: 옆에 다음 권이 있다는 표시 (한 번만, 손대면 멈춤)
  if(!RM&&!nudged&&show>.97&&target<.02&&Math.abs(cur)<.02){ if(!nudgeAt) nudgeAt=now+700; else if(now>nudgeAt){ nudged=true; nudgeT=now; } }
  else if(!nudged) nudgeAt=0;
  let nd=0; if(nudgeT){ const p=(now-nudgeT)/1100; if(p>=1||target>.04) nudgeT=0; else nd=.3*Math.sin(Math.PI*p)*Math.sin(Math.PI*p); }
  const c=Math.round(cur); let late=null;
  for(let i=c-6;i<=c+6;i++){
    const m=books[((i%POOL)+POOL)%POOL];
    if(i<0||i>=TOTAL){ m.visible=false; continue; }
    place(m,i-cur,now/1000);
    if(m.userData.i!==i){ if(m.visible&&inView(m)) skin(m,i); else if(!late||Math.abs(i-cur)<Math.abs(late[1]-cur)) late=[m,i]; }   // 표지 그림은 보이는 책만 바로 그린다. 아직 안 보이는 책은 한 프레임에 한 권씩(가까운 권부터) 미리 그려 둔다: 첫 프레임에 일곱 권을 한꺼번에 그리지 않는다
    tint(m,VB&&!wide?1-DIM*ss(.5,.9,Math.abs(i-cur)):1); if(nd){ m.position.x-=nd*1.5*fit; m.rotation.y+=nd*.8; }
  }
  if(late) skin(late[0],late[1]);
  if(Math.abs(target-cur)<.35&&pr>.02) text(Math.round(target));
  progress();
  if(VB){                                                         // 걸린 책만 또렷하게: 옆 책은 따로 그려 흐린다
    const f=books[((c%POOL)+POOL)%POOL], vis=books.map(b=>b.visible);
    // 걸린 책이 살짝 떠 있는 움직임은 캔버스를 CSS 로 움직여서 낸다(index.html @keyframes bob). 그래서 움직인 게 없으면 다시 그리지 않는다: 쉬는 동안 메인 스레드·GPU 일이 0.
    const lw=window.__lensWant&&window.__lensGrab; const sceneSig=cur.toFixed(4)+'|'+vel.toFixed(4)+'|'+pr.toFixed(4)+'|'+nd.toFixed(4)+'|'+canvas.width+'x'+canvas.height+'|'+c, sig=(lw?window.__lensKey+'|':'')+sceneSig, same=sig===lastSig&&kick<=0, forced=kick>0; sceneIdle=sceneSig===lastScene&&kick<=0?sceneIdle+1:0; lastScene=sceneSig; lastSig=sig; if(kick>0) kick--; idleN=same?idleN+1:0;   // 문진이 제자리를 떠나 움직이는 동안엔 그리고, 그린 직후 문진이 책을 떠 간다(문진이 멈추면 다시 쉰다)
    // 책은 그대로고 문진만 움직이는 동안엔 책장을 다시 그리지 않는다: 마지막으로 그린 그림을 따로 떠 두고(snap) 문진은 그걸 읽는다
    const snapFit=snapOK&&snap.width===canvas.width&&snap.height===canvas.height, draw=sceneIdle<1||(lw&&idleN<1&&!snapFit);   // 책이 움직였거나, 문진이 읽을 그림이 아직 없을 때만 그린다
    if(!draw){}
    else if(!wide) R.render(scene,cam);
    else { f.visible=false; R.render(scene,cam); fg.clearRect(0,0,far.width,far.height); fg.drawImage(canvas,0,0);
      books.forEach((b,k)=>b.visible=b===f&&vis[k]); R.render(scene,cam); books.forEach((b,k)=>b.visible=vis[k]);
      { const bv=(2*.025*fit*PPU).toFixed(1)+'px'; if(bv!==bobS){ bobS=bv; canvas.style.setProperty('--bob',bv); } } }   // 값이 바뀔 때만: 매 프레임 다시 넣으면 WebKit 이 애니메이션을 다시 계산한다
    if(draw){ if(lw||forced){ if(snap.width!==canvas.width||snap.height!==canvas.height){ snap.width=canvas.width; snap.height=canvas.height; } else sg.clearRect(0,0,snap.width,snap.height); sg.drawImage(canvas,0,0); snapOK=true; } else snapOK=false; }
    if(lw&&idleN<1) window.__lensGrab(canvas,wide?far:null,draw?null:snap);
    document.documentElement.classList.toggle('shelf',show>.5); document.documentElement.classList.toggle('in',pr>.97);
  } else { R.render(scene,cam); if(window.__lensWant&&window.__lensGrab) window.__lensGrab(canvas,null); }
  requestAnimationFrame(frame);
}

(async()=>{
  [house,lettering]=await Promise.all([img('img/house.webp'),img('img/titleV_light.png')]);
  await Promise.all(REAL.slice(0,4).filter(v=>v.art).map(async v=>{ arts[v.art]=await img(v.art); }));
  REAL.forEach((v,i)=>{ if(v.art&&!arts[v.art]) img(v.art).then(a=>{ arts[v.art]=a; cache.delete(i); for(const b of books) if(b.userData.i===i){ b.userData.i=-1; skin(b,i); kick=3; } }); });
  try{ await (window.__fontCss||0); const tx=REAL.map(v=>v.title+v.author).join('')+T.soon+T.series; await Promise.all([200,300,400].map(w=>document.fonts.load(w+' 40px '+F,tx)).concat([document.fonts.load('italic 60px "Cormorant Garamond"','IVXL'),document.fonts.load('400 40px "Cormorant Garamond"',tx),document.fonts.load('300 40px "Cormorant Garamond"',tx)])); }catch(e){}
  words(0); stageInfoH=info.offsetHeight; shown=-1; size(); words(0); vgap(); requestAnimationFrame(frame); window.__ready=true; window.__cover=cover; window.__goTo=i=>scrollTo({top:heroH+posOf(i)}); if(document.fonts&&document.fonts.ready) document.fonts.ready.then(()=>{ lastW=0; setTimeout(vgap,50); size(); });
})();

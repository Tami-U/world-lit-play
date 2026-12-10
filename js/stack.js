import * as THREE from './vendor/three.module.js';

/* ── 권 목록. 4권부터는 책장 길이를 보여주려는 자리 표시(준비 중)다. ── */
const GAME = 'https://tami-u.github.io/MET_Metamorphosis_web/';
const REAL = [
  { title:'변신', author:'프란츠 카프카', year:'1915', orig:'Die Verwandlung', line:'어느 날 아침, 가족의 자리에서 십 분.', play:GAME, read:'https://search.kyobobook.co.kr/search?keyword=' + encodeURIComponent('변신 카프카'), dark:true },
  { title:'동물농장', author:'조지 오웰', year:'1945', orig:'Animal Farm', line:'준비 중입니다.', art:'img/covers/02.jpg', dark:true }   /* art: 표지 그림 경로(img/covers/02.jpg). 비워 두면 공통 표지 */,
  { title:'오디세이아', author:'호메로스', year:'기원전 8세기경', orig:'Odysseia', line:'준비 중입니다.', art:'img/covers/03.jpg', dark:true },
];
const TOTAL = +(new URLSearchParams(location.search).get('n') || 40);
const VB = new URLSearchParams(location.search).get('v')!=='a';   // 시안 B: 큰 세로 전집명 + 구석 정보 + 번호 목록 + 옆 책 흐림
const p2n = n => String(n).padStart(2,'0');
const BANDS = ['#8a8f86','#9a8f7d','#7f8791','#93857f','#878a7a','#8d8793'];
const vol = i => REAL[i] || { title:'', author:'', year:'', orig:'', line:'준비 중입니다.', blank:true };
const roman = n => { const m=[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']]; let s=''; for(const [v,r] of m) while(n>=v){s+=r;n-=v;} return s; };

/* ── 표지·책등 그림 (캔버스) ── */
const W=512, H=742, SW=72;
const img = src => new Promise(r => { const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; });
let house, lettering; const arts={};
function grain(g,w,h,a){ const d=g.getImageData(0,0,w,h); for(let i=0;i<d.data.length;i+=4){ const n=(Math.random()-.5)*a; d.data[i]+=n; d.data[i+1]+=n; d.data[i+2]+=n; } g.putImageData(d,0,0); }
function vtext(g,t,x,y,size,gap,wt=200){ g.font=wt+' '+size+'px "Noto Serif KR"'; g.textAlign='center'; g.textBaseline='top'; [...t].forEach((c,k)=>g.fillText(c,x,y+k*(size+gap))); }
function cover(i){
  const v=vol(i), c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  if(v.dark){
    g.fillStyle='#0b0a09'; g.fillRect(0,0,W,H);
    const art=v.art&&arts[v.art];
    if(art){ const s=Math.max(W/art.width,H/art.height), w=art.width*s, h=art.height*s; g.drawImage(art,(W-w)/2,(H-h)/2,w,h);
      let gr=g.createLinearGradient(0,0,0,H*.55); gr.addColorStop(0,'rgba(11,10,9,.92)'); gr.addColorStop(.5,'rgba(11,10,9,.6)'); gr.addColorStop(1,'rgba(11,10,9,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*.55);
      gr=g.createLinearGradient(0,H-130,0,H); gr.addColorStop(0,'rgba(11,10,9,0)'); gr.addColorStop(1,'rgba(11,10,9,.85)'); g.fillStyle=gr; g.fillRect(0,H-130,W,130); }
    else if(house){ const s=W/house.width; g.drawImage(house,0,H-house.height*s*0.62,W,house.height*s);
      const gr=g.createLinearGradient(0,0,0,H*.5); gr.addColorStop(0,'#0b0a09'); gr.addColorStop(.55,'rgba(11,10,9,.9)'); gr.addColorStop(1,'rgba(11,10,9,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*.5); }
    if(art){ g.fillStyle='#f1f1ef'; const n=[...v.title].length; vtext(g,v.title,W-92,54,n>4?50:58,n>4?8:10,300); }
    else if(lettering){ const lh=300, lw=lettering.width*lh/lettering.height; g.drawImage(lettering,(W-lw)/2,54,lw,lh); }
    else { g.fillStyle='#f1f1ef'; vtext(g,v.title,W/2,70,110,10); }
    g.fillStyle='rgba(241,241,239,.75)'; g.font='20px "Noto Serif KR"'; g.textAlign='center'; g.fillText(v.author,W/2,H-46);
  } else {
    g.fillStyle='#e9e8e3'; g.fillRect(0,0,W,H);
    g.fillStyle=BANDS[i%BANDS.length]; g.fillRect(0,H-150,W,150);
    g.strokeStyle='rgba(23,23,22,.55)'; g.lineWidth=1.5; g.strokeRect(28,28,W-56,H-56-150+28);
    const art=v.art&&arts[v.art];
    if(art){ const s=Math.max(W/art.width,(H-150)/art.height), w=art.width*s, h=art.height*s; g.save(); g.beginPath(); g.rect(0,0,W,H-150); g.clip(); g.drawImage(art,(W-w)/2,(H-150-h)/2,w,h);
      const gr=g.createLinearGradient(0,0,0,H*.6); gr.addColorStop(0,'rgba(11,10,9,.78)'); gr.addColorStop(1,'rgba(11,10,9,0)'); g.fillStyle=gr; g.fillRect(0,0,W,H*.6); g.restore(); }
    g.fillStyle=art?'#f1f1ef':'#171716';
    if(v.title){ const n=[...v.title].length, size=n>4?78:96; vtext(g,v.title,W/2,84,size,12); }
    else { g.font='italic 60px "Cormorant Garamond"'; g.textAlign='center'; g.fillStyle='rgba(23,23,22,.45)'; g.fillText(roman(i+1),W/2,250); }
    g.fillStyle='#f1f1ef'; g.textAlign='center';
    g.font='22px "Noto Serif KR"'; g.fillText(v.author||'준비 중',W/2,H-86);
    g.font='15px "Cormorant Garamond"'; g.fillText('WORLD LITERATURE PLAY COLLECTION  ·  '+roman(i+1),W/2,H-48);
    grain(g,W,H,10);
  }
  hinge(g,v.dark);
  return tex(c);
}
function hinge(g,dark){
  let gr=g.createLinearGradient(34,0,62,0); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(.45,dark?'rgba(255,255,255,.13)':'rgba(0,0,0,.2)'); gr.addColorStop(.6,dark?'rgba(0,0,0,.5)':'rgba(255,255,255,.35)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(34,0,28,H);
  gr=g.createLinearGradient(0,0,26,0); gr.addColorStop(0,'rgba(0,0,0,.22)'); gr.addColorStop(1,'rgba(0,0,0,0)'); g.fillStyle=gr; g.fillRect(0,0,26,H);
  gr=g.createLinearGradient(W-10,0,W,0); gr.addColorStop(0,'rgba(0,0,0,0)'); gr.addColorStop(1,'rgba(0,0,0,.12)'); g.fillStyle=gr; g.fillRect(W-10,0,10,H);
}
function spine(i){
  const v=vol(i), c=document.createElement('canvas'); c.width=SW; c.height=H; const g=c.getContext('2d');
  g.fillStyle=v.dark?'#0b0a09':'#e4e3de'; g.fillRect(0,0,SW,H);
  if(!v.dark){ g.fillStyle=BANDS[i%BANDS.length]; g.fillRect(0,H-150,SW,150); }
  g.fillStyle=v.dark?'#f1f1ef':'#171716';
  if(v.title) vtext(g,v.title,SW/2,60,36,8,400);
  g.fillStyle=v.dark?'rgba(241,241,239,.7)':'#f1f1ef'; g.font='italic 22px "Cormorant Garamond"'; g.textAlign='center'; g.fillText(roman(i+1),SW/2,H-60);
  const gr=g.createLinearGradient(0,0,SW,0); gr.addColorStop(0,'rgba(0,0,0,.28)'); gr.addColorStop(.3,'rgba(0,0,0,0)'); gr.addColorStop(.62,v.dark?'rgba(255,255,255,.08)':'rgba(255,255,255,.3)'); gr.addColorStop(1,'rgba(0,0,0,.2)'); g.fillStyle=gr; g.fillRect(0,0,SW,H);
  return tex(c);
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
const gBoard=new THREE.BoxGeometry(BW,BH,BT);
const gBlock=new THREE.BoxGeometry(BW-OH-.03,BH-2*OH,BD-2*BT);
const gSpine=new THREE.CylinderGeometry(BD/2,BD/2,BH,20,1,false,Math.PI,Math.PI);
const paper=std({color:0xf4f2ea});
const blockMats=[std({map:edgeV}),paper,std({map:edgeH}),std({map:edgeH}),paper,paper];
function makeBook(){
  const g=new THREE.Group();
  const edge=std({color:0xdedcd6}), face=std({}), backM=std({color:0xe4e3de}), sp=std({});
  const front=new THREE.Mesh(gBoard,[edge,edge,edge,edge,face,edge]); front.position.z=(BD-BT)/2;
  const back=new THREE.Mesh(gBoard,[edge,edge,edge,edge,edge,backM]); back.position.z=-(BD-BT)/2;
  const block=new THREE.Mesh(gBlock,blockMats); block.position.x=(.03-OH)/2;
  const spine=new THREE.Mesh(gSpine,[sp,edge,edge]); spine.position.x=-BW/2+.005; spine.scale.x=.42;   // 둥근 책등
  for(const m of [front,back,block,spine]){ m.castShadow=true; m.receiveShadow=true; g.add(m); }
  g.userData={i:-1,edge,face,backM,sp}; return g;
}
const POOL=13, books=[];
for(let k=0;k<POOL;k++){ const b=makeBook(); scene.add(b); books.push(b); }
const cache=new Map();
function skin(m,i){
  const u=m.userData; if(u.i===i) return; u.i=i;
  if(!cache.has(i)) cache.set(i,{c:cover(i),s:spine(i)});
  const t=cache.get(i), v=vol(i);
  u.face.map=t.c; u.sp.map=t.s;
  u.backM.color.set(v.dark?0x0b0a09:0xe4e3de); u.edge.color.set(v.dark?0x141312:0xdedcd6);
  u.face.needsUpdate=u.sp.needsUpdate=true;
}

/* ── 스크롤: 값은 바로 쓰지 않고 한 박자 늦게 따라간다 ── */
const STEP=()=>innerWidth<900?150:220;
const run=document.getElementById('run');
const hero=document.getElementById('hero'), booksUI=document.getElementById('books');
let cur=0, vel=0, wide=true, idle, heroH=0;
function size(){
  const w=innerWidth,h=innerHeight; R.setSize(w,h,false); cam.aspect=w/h; wide=w>=900;
  cam.position.set(0,0,wide?13.5:Math.max(15,11.5/cam.aspect)); cam.updateProjectionMatrix();
  heroH=hero.offsetHeight; run.style.height=(TOTAL-1)*STEP()+h+'px';      // 마지막 권까지 닿게
  // 책 놓을 자리: 글자와 버튼 사이 빈 곳 한가운데, 들어갈 만큼만 크게
  const Hv=2*cam.position.z*Math.tan(14*Math.PI/180), ib=document.getElementById('info').getBoundingClientRect();
  const top=VB?(wide?64:122):(wide?96:ib.top+stageInfoH+20), bot=h-(VB?(wide?104:196):(wide?120:112));
  if(VB){ far.width=canvas.width; far.height=canvas.height; cx=wide?0:(52/w)*Hv*cam.aspect; }
  fit=Math.min(VB&&!wide?1.3:1,Math.max(.45,(bot-top)/h*Hv/(BH*1.22*1.1)));
  stageY=(.5-((top+bot)/2)/h)*Hv;
  // 첫 화면에서는 책이 바닥에 윗부분만 내밀고 있다가, 내리면 제자리로 올라온다
  peekD=stageY+.5*BH*1.22*fit-(.5-(h-(wide?120:(h<700?52:92)))/h)*Hv;
}
let fit=1, stageY=0, stageInfoH=180, peekD=0, rise=0, cx=0;
addEventListener('resize',size);
addEventListener('scroll',()=>{ clearTimeout(idle); idle=setTimeout(()=>{ if(scrollY>heroH+STEP()) document.body.classList.add('moved'); const y=scrollY-heroH; const t=y<-heroH*.5?0:heroH+Math.max(0,Math.round(y/STEP()))*STEP(); if(Math.abs(t-scrollY)>1) scrollTo({top:t,behavior:'smooth'}); },200); },{passive:true});

const ss=(a,b,x)=>{ x=Math.min(1,Math.max(0,(x-a)/(b-a))); return x*x*(3-2*x); };
function place(m,d,t){
  const a=Math.abs(d), s=Math.sign(d), near=1-ss(0,1,a);            // near: 걸린 책일수록 1
  const gap=wide?1.3:.95, first=wide?2.25:1.8;
  const x=(VB?cx:(wide?.5:0))+s*(ss(0,1,a)*first+Math.max(0,a-1)*gap)*fit;
  m.position.set(x, stageY-rise+(near*.12+Math.sin(t*.9+m.userData.i)*.025*near)*fit, (-ss(0,1,a)*.5-Math.max(0,a-1)*(d<0?1.0:.05))*fit);
  m.rotation.y=.34+(d>0? ss(0,1,a)*.62 : -ss(0,1,a)*.86) + vel*.5;  // 넘어갈 때 책이 돈다
  m.rotation.z=-.05-d*.012+vel*.08; m.rotation.x=-.04;
  const out=VB? 1-ss(.35,.95,wide?-d:a) : wide? 1-ss(1.05,1.7,-d) : 1;                        // 넓은 화면: 지난 책은 글자 자리 전에 사라진다
  m.scale.setScalar((.92+near*.3)*Math.max(.001,out)*fit);
  m.visible=a<6.6&&out>.01;
}

/* ── 글자: 책이 자리 잡은 뒤 줄 단위로 뒤따라 온다 ── */
const $=id=>document.getElementById(id);
const info=$('info'), act=$('act'), titleEl=info.querySelector('.title');
let shown=-1, sw;
function words(i){
  const v=vol(i);
  $('t-vol').innerHTML='제'+(i+1)+'권<i>Vol. '+roman(i+1)+'</i>';
  $('t-title').textContent=v.title||'준비 중'; titleEl.classList.toggle('long',[...(v.title||'')].length>=5); info.classList.toggle('blank',!!v.blank);
  $('t-author').textContent=v.author||'—'; $('t-year').textContent=v.year||'—'; $('t-orig').textContent=v.orig||'—';
  act.innerHTML=v.play?`<a href="${v.play}" data-ev="play-vol${p2n(i+1)}">플레이</a><a class="sub" href="${v.read}" data-ev="read-vol${p2n(i+1)}" target="_blank" rel="noopener">원작 읽기</a>`:(v.blank?'':'<em>준비 중</em>');
  $('count').textContent=roman(i+1)+' / '+roman(TOTAL);
  if(VB) vwords(i);
  [...info.querySelectorAll('.ln>span')].forEach((e,k)=>e.style.transitionDelay=(k*55)+'ms');
}
function text(i){
  if(i===shown) return; shown=i;
  info.classList.remove('on'); act.style.opacity=0;
  clearTimeout(sw); sw=setTimeout(()=>{ words(i); requestAnimationFrame(()=>{ info.classList.add('on'); act.style.opacity=1; }); },260);
}
act.style.transition='opacity .5s';
/* 클릭 수 재기 (GoatCounter, 쿠키 없음) */
function track(name){ try{ window.goatcounter&&window.goatcounter.count&&window.goatcounter.count({path:name,title:name,event:true}); }catch(e){} }
act.addEventListener('click',e=>{ const a=e.target.closest('a[data-ev]'); if(a) track(a.dataset.ev); });

/* ── 진행 막대: 전집에서 지금 어디쯤인지 ── */
const rail=$('rail'), knob=$('knob'), lab=$('lab'); let labI=-1;
for(let k=0;k<=8;k++){ const t=document.createElement('i'); t.style.setProperty('--p',k/8); rail.insertBefore(t,knob); }
function progress(){
  const y=Math.max(0,cur)/Math.max(1,TOTAL-1)*(wide?rail.clientHeight:rail.clientWidth);
  rail.style.setProperty('--y',y.toFixed(1)+'px'); rail.style.setProperty('--s',(1+Math.min(.7,Math.abs(vel)*7)).toFixed(3));   // 빨리 넘길수록 표식이 늘어난다
  const i=Math.max(0,Math.round(cur)); if(i!==labI){ labI=i; lab.innerHTML='<b>'+roman(i+1)+'</b>'+(vol(i).title||'준비 중'); }
}

const ray=new THREE.Raycaster(), ptr=new THREE.Vector2();
function hit(e){ ptr.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1); ray.setFromCamera(ptr,cam);
  const h=ray.intersectObjects(books.filter(b=>b.visible),true)[0]; return h?h.object.parent.userData.i:-1; }
const goTo=i=>scrollTo({top:heroH+Math.min(TOTAL-1,Math.max(0,i))*STEP(),behavior:'smooth'});
canvas.addEventListener('click',e=>{ if(scrollY<heroH*.9) return; const i=hit(e); if(i<0) return;
  if(i===Math.round(cur)&&vol(i).play){ track('play-vol'+p2n(i+1)+'-cover'); location.href=vol(i).play; } else goTo(i); });
canvas.addEventListener('pointermove',e=>{ if(e.pointerType!=='mouse') return; canvas.style.cursor=scrollY>=heroH*.9&&hit(e)>=0?'pointer':''; });
addEventListener('keydown',e=>{ if(scrollY<heroH*.9) return; const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key]; if(!d) return;
  if(d<0&&Math.round(cur)===0) return; e.preventDefault(); goTo(Math.round((scrollY-heroH)/STEP())+d); });

/* ── 시안 B 부속 ── */
let far, fg, vname, vlist;
const p2=n=>'('+String(n).padStart(2,'0')+')';
if(VB){
  document.documentElement.classList.add('vb');
  far=document.createElement('canvas'); far.id='far'; fg=far.getContext('2d'); canvas.before(far);
  vname=document.createElement('div'); vname.className='vname'; vname.textContent='세계문학 플레이전집'; far.before(vname);
  vlist=document.createElement('ol'); vlist.className='vlist'; booksUI.appendChild(vlist);
  const c=document.createElement('div'); c.className='vcorner'; c.innerHTML='<span>WORLD LITERATURE PLAY COLLECTION</span><span>십 분만 살아 보는 고전</span>'; booksUI.appendChild(c);
}
function vwords(i){
  const n=wide?3:1, a=Math.max(0,Math.min(TOTAL-1-2*n,i-n)); let h='';
  for(let k=a;k<=Math.min(TOTAL-1,a+2*n);k++){ const v=vol(k); h+=`<li class="${k===i?'now':''}"><b>${p2(k+1)}</b><span>${v.title||'준비 중'}</span><i>${v.author||''}</i></li>`; }
  vlist.innerHTML=h;
  $('t-vol').innerHTML=p2(i+1)+'<i>/ '+p2(TOTAL)+'</i>';
}
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000); last=now;
  const target=Math.min(TOTAL-1,Math.max(0,(scrollY-heroH)/STEP()));
  const pr=Math.min(1,scrollY/Math.max(1,heroH)); rise=peekD*(1-pr*pr*(3-2*pr));
  const show=ss(.45,.95,scrollY/Math.max(1,heroH));              // 첫 화면이 올라가면 책장이 열린다
  booksUI.style.opacity=show.toFixed(3); booksUI.style.visibility=show<.05?'hidden':'visible';
  const prev=cur; cur+=(target-cur)*(1-Math.exp(-dt*7.5));
  vel+=((cur-prev)-vel)*(1-Math.exp(-dt*10));
  const c=Math.round(cur);
  for(let i=c-6;i<=c+6;i++){
    const m=books[((i%POOL)+POOL)%POOL];
    if(i<0||i>=TOTAL){ m.visible=false; continue; }
    skin(m,i); place(m,i-cur,now/1000);
  }
  if(Math.abs(target-cur)<.35&&show>.6) text(Math.round(target));
  progress();
  if(VB){                                                         // 걸린 책만 또렷하게: 옆 책은 따로 그려 흐린다
    const f=books[((c%POOL)+POOL)%POOL], vis=books.map(b=>b.visible);
    f.visible=false; R.render(scene,cam); fg.clearRect(0,0,far.width,far.height); fg.drawImage(canvas,0,0);
    books.forEach((b,k)=>b.visible=b===f&&vis[k]); R.render(scene,cam); books.forEach((b,k)=>b.visible=vis[k]);
    document.documentElement.classList.toggle('shelf',show>.5); vname.style.opacity=show.toFixed(3);
  } else R.render(scene,cam);
  requestAnimationFrame(frame);
}

(async()=>{
  [house,lettering]=await Promise.all([img('img/house.jpg'),img('img/titleV_light.png')]);
  await Promise.all(REAL.filter(v=>v.art).map(async v=>{ arts[v.art]=await img(v.art); }));
  try{ await Promise.all([document.fonts.load('200 96px "Noto Serif KR"','변신동물농장오디세이아'),document.fonts.load('400 36px "Noto Serif KR"','변신동물농장오디세이아'),document.fonts.load('22px "Noto Serif KR"','준비 중'),document.fonts.load('italic 60px "Cormorant Garamond"','IVXL')]); }catch(e){}
  words(0); stageInfoH=info.offsetHeight; shown=-1; size(); requestAnimationFrame(frame); window.__ready=true;
})();

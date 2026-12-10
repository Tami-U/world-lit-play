// 세계문학 플레이전집: 책등 고르기, 등장 움직임, 유리 문진
(() => {
  const root = document.documentElement, page = document.getElementById('page');
  const q = new URLSearchParams(location.search);
  root.classList.add('js');
  if (q.get('theme')) root.dataset.theme = q.get('theme');
  if (q.get('glass')) root.dataset.glass = q.get('glass');
  if (q.has('grid')) {
    const g = document.createElement('div'); g.className = 'gridlines';
    g.innerHTML = '<i>' + '<b></b>'.repeat(12) + '</i>'; document.body.appendChild(g);
    const fit = () => [...g.querySelectorAll('b')].forEach((b, i) => b.style.display = i < (innerWidth >= 900 ? 12 : 4) ? '' : 'none');
    fit(); addEventListener('resize', fit);
  }

  // ── 전집 목록. 권을 늘릴 때는 여기와 index.html 의 책등만 더한다.
  const VOLS = [
    { no: '제1권', vol: 'Vol. I', title: '변신', author: '프란츠 카프카', year: '1915',
      meta: '플레이 약 10분 · 한국어 · English · 日本語',
      desc: '어느 날 아침, 그레고르가 방에서 나오지 않는다.<br>당신은 문 밖에 남은 가족이다.<br>게임은 문 밖을, 책은 문 안을 보여 줍니다.',
      url: 'https://tami-u.github.io/MET_Metamorphosis_web/', label: '플레이', link: '지금 플레이' },
    { no: '제2권', vol: 'Vol. II', title: '동물농장', author: '조지 오웰', year: '1945',
      meta: '준비 중', desc: '두 번째 권을 새기는 중입니다.', url: '', label: '준비 중', link: '곧 열립니다' },
    { no: '제3권', vol: 'Vol. III', title: '오디세이아', author: '호메로스', year: '기원전 8세기경',
      meta: '준비 중', desc: '세 번째 권을 새기는 중입니다.', url: '', label: '준비 중', link: '곧 열립니다' },
  ];
  const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII'];
  const $ = id => document.getElementById(id);

  // ── 메뉴
  const menu = document.querySelector('.menu'), nav = $('nav');
  menu.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    menu.setAttribute('aria-expanded', open); nav.hidden = !open; menu.textContent = open ? '닫기' : '메뉴';
  });
  nav.addEventListener('click', e => {
    if (e.target.tagName !== 'A') return;
    e.preventDefault(); menu.click();
    document.querySelector(e.target.getAttribute('href')).scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  // ── 고른 권
  const shelf = document.querySelector('.shelf'), bar = shelf.querySelector('.bar'), det = $('detail');
  const tabs = [...shelf.querySelectorAll('[role=tab]')];
  let current = 0, swapT;
  const scroller = $('scroller');
  // 옆으로 민 만큼 책이 넓어진다: 걸린 책은 표지 너비, 나머지는 책등 너비
  let U = 0, G = 0, STEP = 1;
  const measure = () => {
    G = parseFloat(getComputedStyle(shelf).columnGap) || 0; const n = innerWidth >= 900 ? 7 : 4;
    U = (shelf.clientWidth - (n - 1) * G) / n; STEP = parseFloat(getComputedStyle(scroller).getPropertyValue('--step')) || 132;
  };
  const lay = () => {
    const pos = Math.min(Math.max(scroller.scrollLeft / STEP, 0), tabs.length - 1), tall = shelf.clientHeight, low = innerWidth >= 900 ? 32 : 24;
    tabs.forEach((t, k) => { const w = Math.max(0, 1 - Math.abs(pos - k)), e = w * w * (3 - 2 * w);
      t.style.width = (U + e * (U + G)) + 'px'; t.style.height = (tall - low * (1 - e)) + 'px'; });
    const w0 = Math.max(0, 1 - pos); bar.style.opacity = w0 > .92 ? 1 : 0; bar.style.pointerEvents = w0 > .92 ? '' : 'none';
    const near = Math.round(pos); if (near !== current) select(near);
  };
  const placeBar = () => { measure(); const w = U * 2 + G, inset = Math.round(w * 0.28); bar.style.left = inset + 'px'; bar.style.width = (w - inset * 2) + 'px'; lay(); };
  const go = i => scroller.scrollTo({ left: i * STEP, behavior: 'smooth' });
  scroller.addEventListener('scroll', lay, { passive: true });
  const fill = v => {
    $('d-no').textContent = v.no; $('d-vol').textContent = v.vol; $('d-title').textContent = v.title;
    $('d-author').textContent = v.author; $('d-year').textContent = v.year; $('d-meta').textContent = v.meta; $('d-desc').innerHTML = v.desc;
    const a = $('d-play'); a.textContent = v.link;
    if (v.url) { a.href = v.url; a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); }
    $('count').textContent = ROMAN[current] + ' / ' + ROMAN[VOLS.length - 1];
  };
  const select = (i, animate = true) => {
    if (i === current && animate) return;
    current = i; const v = VOLS[i];
    tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i));
    if (!animate) return fill(v);
    // 지금 글은 위로 빠지고, 새 글이 아래에서 올라온다
    clearTimeout(swapT); det.classList.remove('pre'); det.classList.add('out');
    swapT = setTimeout(() => {
      fill(v); det.classList.add('pre'); det.classList.remove('out');
      det.offsetWidth; det.classList.remove('pre');
    }, 430);
  };
  tabs.forEach((t, i) => t.addEventListener('click', () => go(i)));
  shelf.addEventListener('keydown', e => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    const n = (current + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length; go(n); tabs[n].focus({ preventScroll: true });
  });
  select(0, false);

  // ── 유리 문진
  // 첫 화면 글을 캔버스에 인쇄하듯 다시 그리고, WebGL 셰이더로 볼록 렌즈를 씌운다:
  // 가운데는 맑게 2배쯤 확대, 테두리에서만 크게 휘고 색이 갈라진다(색수차).
  const lens = document.querySelector('.lens'), intro = document.querySelector('.intro');
  const cv = lens.querySelector('canvas'), gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true });
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let prog, tex, U_ = {}, T = { w: 1, h: 1, s: 1, pad: 0 }, ready = false;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 c,ts;uniform float R,M,px;uniform vec3 paper;
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ink(vec2 q,float ch){vec2 uv=q/ts;float a=texture2D(t,uv).a;
  // 잉크: 가장자리가 종이결을 따라 살짝 번진다
  float n=h21(floor(q*.9)+ch)-.5;return smoothstep(.38,.62,a+n*.5*a*(1.-a)*4.);}
void main(){float r=length(v);if(r>1.)discard;vec2 n=r>0.?v/r:vec2(0.);
  float s=1./M+.50*pow(r,7.);float ca=.07*pow(r,3.)+.006;
  vec3 k=vec3(ink(c+v*R*s*(1.-ca),0.),ink(c+v*R*s,1.),ink(c+v*R*s*(1.+ca),2.));
  vec3 inkc=vec3(.102,.094,.082);vec3 col=mix(paper,inkc,k);
  col+=(h21(gl_FragCoord.xy)-.5)*.035;
  float rim=smoothstep(.88,1.,r);
  vec3 sp=.5+.5*cos(6.2832*(r*7.+atan(v.y,v.x)*.32+vec3(0.,.33,.67)));
  col=mix(col,col*(.80+.40*sp),rim*.38);
  col*=1.-.20*rim*max(dot(n,vec2(.55,.83)),0.);
  col*=1.-.10*smoothstep(.93,1.,r);
  float hl=pow(max(dot(n,vec2(-.6,-.8)),0.),5.)*smoothstep(.70,.93,r)*(1.-smoothstep(.95,1.,r));
  float h2=pow(max(dot(n,vec2(.62,.78)),0.),9.)*smoothstep(.84,.96,r)*(1.-smoothstep(.97,1.,r));
  col+=hl*.75+h2*.45;
  float al=1.-smoothstep(1.-px*1.5,1.,r);gl_FragColor=vec4(col*al,al);}`;
  const initGL = () => {
    if (!gl) return false;
    const sh = (ty, src) => { const o = gl.createShader(ty); gl.shaderSource(o, src); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(o)); return o; };
    prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;
    gl.useProgram(prog);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    ['c', 'ts', 'R', 'M', 'px', 'paper'].forEach(n => U_[n] = gl.getUniformLocation(prog, n));
    tex = gl.createTexture(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  };
  // 첫 화면 글자를 글자 하나하나 제자리에 다시 찍는다(알파만 쓴다)
  const print = () => {
    const D = lens.offsetWidth, pad = Math.ceil(D * .8), ir = intro.getBoundingClientRect();
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE), dpr = Math.min(devicePixelRatio || 1, 2);
    let s = Math.min(dpr * 2, 4); const W0 = ir.width + pad * 2, H0 = ir.height + pad * 2;
    s = Math.min(s, max / W0, max / H0, Math.sqrt(12e6 / (W0 * H0)));
    const c2 = document.createElement('canvas'); c2.width = Math.round(W0 * s); c2.height = Math.round(H0 * s);
    const x = c2.getContext('2d'); x.scale(s, s); x.translate(pad - ir.left, pad - ir.top); x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
    const rg = document.createRange();
    const walk = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const el = n.parentElement; if (!n.data.trim() || el.closest('.lens')) continue;
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      x.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const m = x.measureText('가'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      x.globalAlpha = el.classList.contains('sub') || el.closest('.sub') ? .55 : 1;
      const chars = [...n.data]; let off = 0;
      for (const ch of chars) {
        const len = ch.length; if (ch.trim()) { rg.setStart(n, off); rg.setEnd(n, off + len); const r = rg.getClientRects()[0];
          if (r && r.width) x.fillText(ch, r.left, r.top + (r.height - asc - desc) / 2 + asc); }
        off += len;
      }
    }
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    T = { w: c2.width, h: c2.height, s, pad };
    const k = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(D * k); gl.viewport(0, 0, cv.width, cv.height);
    ready = true; lens.classList.add('ready');
  };
  const paperRGB = () => { const m = getComputedStyle(root).getPropertyValue('--paper').trim().match(/^#(..)(..)(..)$/); return m ? m.slice(1).map(h => parseInt(h, 16) / 255) : [.953, .941, .91]; };
  let tx = 0, ty = 0, cx = 0, cy = 0, hovering = false, dragging = false, lastKey = '';
  const draw = () => {
    if (!ready) return;
    const lr = lens.getBoundingClientRect(), ir = intro.getBoundingClientRect(), D = lr.width;
    const key = (lr.left - ir.left).toFixed(2) + ',' + (lr.top - ir.top).toFixed(2); if (key === lastKey) return; lastKey = key;
    gl.useProgram(prog); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U_.c, (lr.left + D / 2 - ir.left + T.pad) * T.s, (lr.top + D / 2 - ir.top + T.pad) * T.s);
    gl.uniform2f(U_.ts, T.w, T.h); gl.uniform1f(U_.R, D / 2 * T.s); gl.uniform1f(U_.M, 2.1); gl.uniform1f(U_.px, 2 / cv.width);
    const pc = paperRGB(); gl.uniform3f(U_.paper, pc[0], pc[1], pc[2]);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  // 문진은 읽는 자리를 따라간다: 마우스가 있으면 마우스를, 손가락으로는 끌어서 옮긴다
  const clampTo = (x, y) => { const D = lens.offsetWidth, w = intro.clientWidth, h = intro.clientHeight;
    return [Math.min(Math.max(x, -D * .25), w - D * .75) - lens.offsetLeft, Math.min(Math.max(y, -D * .25), h - D * .6) - lens.offsetTop]; };
  const follow = e => { const h = intro.getBoundingClientRect(), D = lens.offsetWidth; [tx, ty] = clampTo(e.clientX - h.left - D / 2, e.clientY - h.top - D / 2); };
  intro.addEventListener('pointermove', e => { if (dragging) return follow(e); if (e.pointerType !== 'mouse' || innerWidth < 900) return; hovering = true; follow(e); });
  intro.addEventListener('pointerleave', () => { if (dragging) return; hovering = false; tx = 0; ty = 0; });
  lens.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; dragging = true; lens.setPointerCapture(e.pointerId); lens.classList.add('held'); e.preventDefault(); });
  lens.addEventListener('pointermove', e => { if (dragging) follow(e); });
  const drop = () => { dragging = false; lens.classList.remove('held'); };
  lens.addEventListener('pointerup', drop); lens.addEventListener('pointercancel', drop);
  const loop = () => {
    const k = dragging ? .35 : .11; cx += (tx - cx) * k; cy += (ty - cy) * k;
    if (Math.abs(tx - cx) < .02) cx = tx; if (Math.abs(ty - cy) < .02) cy = ty;
    lens.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`;
    draw(); requestAnimationFrame(loop);
  };
  const okGL = initGL(); if (!okGL) lens.style.display = 'none';
  const reprint = () => { if (okGL) { print(); lastKey = ''; } };
  const start = () => { placeBar(); requestAnimationFrame(loop); setTimeout(reprint, reduce ? 50 : 2600); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  let rt, lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => { tx = ty = cx = cy = 0; lens.style.transform = ''; placeBar(); reprint(); }, 200); });

  // ── 보일 때 등장
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  page.querySelectorAll(':scope [data-rv]').forEach(e => io.observe(e));
})();

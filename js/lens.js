// 유리 문진 (확정본: 수치 건드리지 말 것). site.js 에서 그대로 옮김.
(() => {
  const root = document.documentElement;
  // 첫 화면 글을 캔버스에 인쇄하듯 다시 그리고, WebGL 셰이더로 볼록 렌즈를 씌운다:
  // 가운데는 맑게 2배쯤 확대, 테두리에서만 크게 휘고 색이 갈라진다(색수차).
  const lens = document.querySelector('.lens'), intro = document.querySelector('.intro');
  const cv = lens.querySelector('canvas'), gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: true });
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  let prog, tex, U_ = {}, T = { w: 1, h: 1, s: 1, pad: 0 }, ready = false;
  const VS = 'attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x,-p.y);gl_Position=vec4(p,0.,1.);}';
  const FS = `precision highp float;varying vec2 v;uniform sampler2D t,b;uniform vec2 c,ts,gc;uniform float R,M,px,G,hb;uniform vec3 paper;
vec4 bk(vec2 q){return texture2D(b,.5+(q-gc)/G);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ink(vec2 q,float ch){vec2 uv=q/ts;float a=texture2D(t,uv).a;
  // 잉크: 가장자리가 종이결을 따라 살짝 번진다
  float n=h21(floor(q*.9)+ch)-.5;return smoothstep(.38,.62,a+n*.5*a*(1.-a)*4.);}
void main(){float r=length(v);if(r>1.)discard;vec2 n=r>0.?v/r:vec2(0.);
  float s=1./M+.50*pow(r,7.);float ca=.07*pow(r,3.)+.006;
  vec3 k=vec3(ink(c+v*R*s*(1.-ca),0.),ink(c+v*R*s,1.),ink(c+v*R*s*(1.+ca),2.));
  vec3 inkc=vec3(.102,.094,.082);vec3 bg=paper;
  // 문진 아래에 책이 있으면 책도 같은 굴절·색 갈라짐으로 비친다(책장 캔버스에서 문진 둘레만 떠 온 그림)
  if(hb>.5){vec4 b0=bk(c+v*R*s*(1.-ca)),b1=bk(c+v*R*s),b2=bk(c+v*R*s*(1.+ca));bg=vec3(mix(paper.r,b0.r,b0.a),mix(paper.g,b1.g,b1.a),mix(paper.b,b2.b,b2.a));}
  vec3 col=mix(bg,inkc,k);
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
    ['c', 'ts', 'R', 'M', 'px', 'paper', 'b', 'gc', 'G', 'hb'].forEach(n => U_[n] = gl.getUniformLocation(prog, n));
    tex = gl.createTexture(); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    return true;
  };
  // 첫 화면 글자를 글자 하나하나 제자리에 다시 찍는다(알파만 쓴다)
  const PEEK = true;   // 맛보기 렌즈가 기본
  // 원 안에 문장을 줄마다 현 길이에 맞춰 가운데로 앉힌다
  const sentence = (x, text, cx, cy, r, t) => {   // t: 나타나기 시작한 뒤 흐른 ms (없으면 다 보임)
    const words = text.split(' '); x.globalAlpha = 1;
    for (let fs = r * .34; fs > 3; fs *= .94) {
      x.font = `400 ${fs}px "Cormorant Garamond","Noto Serif KR",serif`; const lh = fs * 1.32;
      for (let n = 1; n * lh <= r * 1.7; n++) {
        const lines = []; let k = 0;
        for (let i = 0; i < n && k < words.length; i++) { const y = (i - (n - 1) / 2) * lh, half = Math.abs(y) + lh * .5; if (half >= r) break;
          const w = 2 * Math.sqrt(r * r - half * half); let line = '';
          while (k < words.length && x.measureText(line ? line + ' ' + words[k] : words[k]).width <= w) { line = line ? line + ' ' + words[k] : words[k]; k++; }
          lines.push([line, y]); }
        if (k === words.length) { let wi = 0; const sp = x.measureText(' ').width;
          lines.forEach(([l, y]) => { let px = cx - x.measureText(l).width / 2;
            l.split(' ').forEach(w => { let p = t == null ? 1 : Math.min(1, Math.max(0, (t - wi * WGAP) / WDUR)); p = 1 - Math.pow(1 - p, 3);   // 단어가 하나씩 아래에서 올라온다
              x.globalAlpha = p; x.fillText(w, px, cy + y + fs * .32 + (1 - p) * fs * .7); px += x.measureText(w).width + sp; wi++; }); });
          x.globalAlpha = 1; return words.length; }
      }
    }
  };
  let homeC = null;
  const home = () => { const t = intro.querySelector('.shelfline [data-i]') || intro.querySelector('.shelfline span'); if (!t) return;   // 문진의 제자리 = 첫 제목 위
    const ir = intro.getBoundingClientRect(), b = t.getBoundingClientRect(), D = lens.offsetWidth;
    const l = b.left - ir.left + (b.width > D ? 0 : b.width / 2 - D / 2), tp = b.top - ir.top + b.height / 2 - D / 2;
    Object.assign(lens.style, { left: l.toFixed(1) + 'px', top: tp.toFixed(1) + 'px', bottom: 'auto', right: 'auto' }); homeC = [l + D / 2, tp + D / 2]; };
  const WGAP = 55, WDUR = 420, spots = {}; let pir = [0, 0], pc = null, px2 = null, sub = null, rise = null, base = null;
  const print = () => {
    home();
    const D = lens.offsetWidth, pad = Math.ceil(D * .8), ir = intro.getBoundingClientRect();
    const max = gl.getParameter(gl.MAX_TEXTURE_SIZE), dpr = Math.min(devicePixelRatio || 1, 2);
    let s = Math.min(dpr * 2, 4); const W0 = ir.width + pad * 2, H0 = ir.height + pad * 2;
    s = Math.min(s, max / W0, max / H0, Math.sqrt(12e6 / (W0 * H0)));
    // 먼저 무엇을 어디에 찍을지만 모은다. 지난번과 똑같으면(등장 뒤 다시 재 봐도 글자가 제자리면) 다시 찍지도 올리지도 않는다.
    const mc = print.mc || (print.mc = document.createElement('canvas').getContext('2d')), ops = [], mark = {};
    const rg = document.createRange();
    const walk = document.createTreeWalker(intro, NodeFilter.SHOW_TEXT);
    for (let n; (n = walk.nextNode());) {
      const el = n.parentElement; if (!n.data.trim() || el.closest('.lens')) continue;
      /* 시안 ?lens=peek: 목차 제목 자리에는 제목 대신 그 권 원작 첫 문장을 찍는다(문진 안에서만 보인다) */
      const pk = PEEK && el.closest('.shelfline [data-i]');
      if (pk && pk.__done !== mark) { pk.__done = mark; const v = window.WLP.vols[+pk.dataset.i]; if (v && v.first) { let r = pk.getBoundingClientRect(); if (pk.dataset.i === '0' && homeC) r = { left: ir.left + homeC[0], top: ir.top + homeC[1], width: 0, height: 0 }; spots[pk.dataset.i] = { text: v.first, x: homeC ? homeC[0] : r.left + r.width / 2 - ir.left, y: r.top + r.height / 2 - ir.top, r: D / 4.2 * .9, n: v.first.split(' ').length }; } }
      const cs = getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') continue;
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; mc.font = font;
      const m = mc.measureText('가'), asc = m.fontBoundingBoxAscent, desc = m.fontBoundingBoxDescent;
      const alpha = el.classList.contains('sub') || el.closest('.sub') ? .55 : 1;
      const chars = [...n.data]; let off = 0;
      for (const ch of chars) {
        const len = ch.length; if (ch.trim()) { rg.setStart(n, off); rg.setEnd(n, off + len); const r = rg.getClientRects()[0];
          if (r && r.width) ops.push([font, alpha, ch, r.left, r.top + (r.height - asc - desc) / 2 + asc]); }
        off += len;
      }
    }
    const cw = Math.round(W0 * s), ch2 = Math.round(H0 * s), sig = [cw, ch2, s, pad, ir.left, ir.top, D, document.fonts ? document.fonts.status : ''].join() + JSON.stringify(ops);
    if (ready && sig === print.sig && !rise && overI == null) return;   // 달라진 게 없다
    print.sig = sig;
    const c2 = document.createElement('canvas'); c2.width = cw; c2.height = ch2;
    const x = c2.getContext('2d'); pc = c2; px2 = x; pir = [ir.left, ir.top]; x.scale(s, s); x.translate(pad - ir.left, pad - ir.top); x.fillStyle = '#000'; x.textBaseline = 'alphabetic';
    for (const [font, alpha, ch, fx, fy] of ops) { if (x.font !== font) x.font = font; x.globalAlpha = alpha; x.fillText(ch, fx, fy); }
    base = document.createElement('canvas'); base.width = c2.width; base.height = c2.height; base.getContext('2d').drawImage(c2, 0, 0); overI = null; rise = null;   // 제목만 찍힌 원판: 문진이 떠나면 이걸로 되돌린다
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c2);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    T = { w: c2.width, h: c2.height, s, pad };
    const k = Math.min(devicePixelRatio || 1, 2); cv.width = cv.height = Math.round(D * k); gl.viewport(0, 0, cv.width, cv.height);
    ready = true; lens.classList.add('ready');
  };
  /* 문진이 제목 위에 오면 그 권 첫 문장이 단어 단위로 떠오른다: 그 자리만 다시 찍어 올린다 */
  const riseStep = now => {
    if (!rise || !pc) return; const sp = spots[rise.i]; if (!sp) { rise = null; return; }
    const t = now - rise.t0, end = (sp.n - 1) * WGAP + WDUR, k = T.s, pad = T.pad;
    const R = sp.r + 2, X = Math.max(0, Math.floor((sp.x + pad - R) * k)), Y = Math.max(0, Math.floor((sp.y + pad - R) * k)), S = Math.ceil(R * 2 * k);
    px2.save(); px2.setTransform(1, 0, 0, 1, 0, 0); px2.clearRect(X, Y, S, S); px2.restore();
    px2.save(); px2.translate(pir[0], pir[1]);   // print 때의 좌표계(화면 좌표)에서 intro 기준으로
    sentence(px2, sp.text, sp.x, sp.y, sp.r, t >= end ? null : t); px2.restore();
    if (!sub) sub = document.createElement('canvas'); sub.width = sub.height = S; sub.getContext('2d').drawImage(pc, X, Y, S, S, 0, 0, S, S);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, sub); lastKey = '';
    if (t >= end) rise = null;
  };
  const restore = i => { const sp = spots[i]; if (!sp || !pc || !base) return; const k = T.s, pad = T.pad, R = sp.r + 2;
    const X = Math.max(0, Math.floor((sp.x + pad - R) * k)), Y = Math.max(0, Math.floor((sp.y + pad - R) * k)), S = Math.ceil(R * 2 * k);
    px2.save(); px2.setTransform(1, 0, 0, 1, 0, 0); px2.clearRect(X, Y, S, S); px2.drawImage(base, X, Y, S, S, X, Y, S, S); px2.restore();
    if (!sub) sub = document.createElement('canvas'); sub.width = sub.height = S; sub.getContext('2d').drawImage(pc, X, Y, S, S, 0, 0, S, S);
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, X, Y, gl.RGBA, gl.UNSIGNED_BYTE, sub); lastKey = ''; };
  const paperRGB = () => { const m = getComputedStyle(root).getPropertyValue('--paper').trim().match(/^#(..)(..)(..)$/); return m ? m.slice(1).map(h => parseInt(h, 16) / 255) : [.953, .941, .91]; };
  let away = false, awT = 0; let tx = 0, ty = 0, cx = 0, cy = 0, hovering = false, dragging = false, lastKey = '', ps = 1, pt = 1, overI = null;
  const draw = () => {
    if (!ready) return;
    const lr = lens.getBoundingClientRect(), ir = intro.getBoundingClientRect(), D = lr.width;
    let bdx = 0, bdy = 0; if (hasBook && bkCv) { const r = bkCv.getBoundingClientRect(); bdx = r.left - bkAt[0]; bdy = r.top - bkAt[1]; }   // 책 캔버스는 쉬는 동안 CSS 로 살짝 떠다닌다: 떠 온 그림도 그만큼 옮겨 비춘다
    const key = (lr.left - ir.left).toFixed(2) + ',' + (lr.top - ir.top).toFixed(2) + ',' + bdx.toFixed(1) + ',' + bdy.toFixed(1); if (key === lastKey) return; lastKey = key;
    gl.useProgram(prog); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform2f(U_.c, (lr.left + D / 2 - ir.left + T.pad) * T.s, (lr.top + D / 2 - ir.top + T.pad) * T.s);
    gl.uniform2f(U_.ts, T.w, T.h); gl.uniform1f(U_.R, D / 2 * T.s); gl.uniform1f(U_.M, 2.1); gl.uniform1f(U_.px, 2 / cv.width);
    const pc = paperRGB(); gl.uniform3f(U_.paper, pc[0], pc[1], pc[2]);
    gl.uniform1i(U_.b, 1); gl.uniform1f(U_.hb, hasBook ? 1 : 0); gl.uniform2f(U_.gc, (bkC[0] + bdx - ir.left + T.pad) * T.s, (bkC[1] + bdy - ir.top + T.pad) * T.s); gl.uniform1f(U_.G, bkG * T.s);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  /* 책 비추기: 문진이 제자리를 떠나 있는 동안, 책장(stack.js)이 그린 직후에 문진 둘레만 작은 캔버스로 떠 와서 두 번째 텍스처로 올린다.
     책장 캔버스는 그린 그 프레임에만 읽을 수 있어서, 읽는 일은 stack.js 가 그린 바로 뒤에 이 함수를 불러서 한다. */
  let btex = null, bcv = null, bctx = null, hasBook = false, bkC = [0, 0], bkG = 1, bkCv = null, bkAt = [0, 0];
  window.__lensGrab = (glc, farc, still) => {   // still: 책장이 그대로일 때 stack.js 가 떠 둔 같은 크기 그림(화면 자리는 glc 로 잰다)
    if (!ready) return; const lr = lens.getBoundingClientRect(), D = lr.width; if (!D) return;
    const G = D * 1.4, N = Math.round(G * Math.min(devicePixelRatio || 1, 2)), x0 = lr.left + D / 2 - G / 2, y0 = lr.top + D / 2 - G / 2;
    if (!bcv) { bcv = document.createElement('canvas'); bctx = bcv.getContext('2d'); btex = gl.createTexture(); }
    if (bcv.width !== N) bcv.width = bcv.height = N; else bctx.clearRect(0, 0, N, N);
    const put = (cvs, blur, al, px = cvs) => { const r = cvs.getBoundingClientRect(); if (!r.width || cvs.width < 2) return; const kx = cvs.width / r.width, ky = cvs.height / r.height;
      bctx.filter = blur ? 'blur(' + (blur * N / G).toFixed(1) + 'px)' : 'none'; bctx.globalAlpha = al; bctx.drawImage(px, (x0 - r.left) * kx, (y0 - r.top) * ky, G * kx, G * ky, 0, 0, N, N); };
    if (farc) put(farc, 7, .92);   // 옆 책은 화면에서처럼 흐리게
    put(glc, 0, 1, still || glc); bctx.filter = 'none'; bctx.globalAlpha = 1;
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, btex); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bcv);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.activeTexture(gl.TEXTURE0); hasBook = true; bkC = [lr.left + D / 2, lr.top + D / 2]; bkG = G; lastKey = ''; bkCv = glc; { const r = glc.getBoundingClientRect(); bkAt = [r.left, r.top]; }
  };
  // 문진은 읽는 자리를 따라간다: 마우스가 있으면 마우스를, 손가락으로는 끌어서 옮긴다
  const clampTo = (x, y) => { const D = lens.offsetWidth, sl = intro.querySelector('.shelfline'), hr = hero.getBoundingClientRect(), ir0 = intro.getBoundingClientRect(), w = Math.max(intro.clientWidth, hr.right - ir0.left, sl ? sl.offsetLeft + sl.scrollWidth + D * .25 : 0), h = Math.max(intro.clientHeight, hr.bottom - ir0.top);   // 마지막 제목까지, 그리고 첫 화면 맨 아래(책 아랫부분)까지 닿게
    const lr = lens.getBoundingClientRect(), ir = intro.getBoundingClientRect();   // 문진의 제자리(옮기기 전)를 화면 좌표로 잰다
    return [Math.min(Math.max(x, -D * .25), w - D * .75) - (lr.left - cx - ir.left), Math.min(Math.max(y, -D * .25), h - D * .6) - (lr.top - cy - ir.top)]; };
  const follow = e => { const h = intro.getBoundingClientRect(), D = lens.offsetWidth; [tx, ty] = clampTo(e.clientX - h.left - D / 2, e.clientY - h.top - D / 2); };
  // 마우스는 첫 화면 전체에서 따라간다. 예전엔 글 영역(.intro) 안에서만 따라가서, 책 아랫부분처럼 그 밖으로 나가면 문진이 제자리(첫 제목)로 돌아가 버렸다.
  const hero = intro.closest('.hero') || intro;
  const leave = () => { if (dragging || !hovering) return; hovering = false; tx = 0; ty = 0; };
  document.documentElement.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') leave(); });
  addEventListener('blur', leave);
  addEventListener('pointermove', e => { if (dragging) return follow(e); if (e.pointerType !== 'mouse' || innerWidth < 900) return;
    { const hr = hero.getBoundingClientRect(); if (e.clientX < hr.left || e.clientX > hr.right || e.clientY < hr.top || e.clientY > hr.bottom) return leave(); }
    hovering = true; follow(e);
    if (PEEK) { const o = titles().find(el => { const b = el.getBoundingClientRect(); return e.clientX >= b.left && e.clientX <= b.right && e.clientY >= b.top && e.clientY <= b.bottom; }); if (o) { const b = o.getBoundingClientRect(); tx += (b.left + b.right) / 2 - e.clientX; ty += (b.top + b.bottom) / 2 - e.clientY; } } });   // 제목 위에서는 문진이 제목 한가운데로 붙는다(문장이 다 보이게)
  lens.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; dragging = true; lens.setPointerCapture(e.pointerId); lens.classList.add('held'); e.preventDefault(); });
  lens.addEventListener('pointermove', e => { if (dragging) follow(e); });
  const titles = () => [...intro.querySelectorAll('.shelfline [data-i]')];
  const over = () => { const r = lens.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2; let best, bd = 1e9; titles().forEach(el => { const b = el.getBoundingClientRect(); if (x < b.left || x > b.right || y < b.top - 8 || y > b.bottom + 8) return; const d = Math.hypot(x - (b.left + b.right) / 2, y - (b.top + b.bottom) / 2); if (d < bd) { bd = d; best = el; } }); return best; };
  window.__lensOver = over;
  window.__lensPress = cb => { if (reduce) return cb(); pt = .9; setTimeout(() => { pt = 1; }, 150); setTimeout(cb, 300); };   // 종이를 꾹 눌렀다 놓고 넘어간다
  const drop = () => { dragging = false; lens.classList.remove('held'); const o = over(); if (!o || o === titles()[0]) { tx = 0; ty = 0; } else { const b = o.getBoundingClientRect(), r = lens.getBoundingClientRect(); tx = 0; ty = cy + (b.top + b.bottom) / 2 - (r.top + r.height / 2); } };   // 다른 제목 위에 놓으면 거기 머문다(탭하면 그 권으로). 아니면 제자리로 돌아온다   // 손을 떼면 제자리(첫 제목 위)로 천천히 돌아온다
  lens.addEventListener('pointerup', drop); lens.addEventListener('pointercancel', drop);
  const loop = () => {
    if (scrollY > intro.offsetTop + intro.offsetHeight + 40 && !dragging) { window.__lensWant = false; requestAnimationFrame(loop); return; }   // 첫 화면이 화면 밖이면 문진은 그리지 않는다(배터리)
    const k = dragging ? .35 : .11; cx += (tx - cx) * k; cy += (ty - cy) * k;
    if (Math.abs(tx - cx) < .02) cx = tx; if (Math.abs(ty - cy) < .02) cy = ty;
    ps += (pt - ps) * .32; if (Math.abs(pt - ps) < .001) ps = pt;
    lens.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)` + (ps !== 1 ? ` scale(${ps.toFixed(4)})` : '');
    if (PEEK && ready) { const now = performance.now(); const still = !dragging && Math.hypot(tx - cx, ty - cy) < 8, o = over(), i = o && still ? o.dataset.i : (o && overI === o.dataset.i ? overI : null);
      if (i !== overI) { if (overI != null) { restore(overI); rise = null; } overI = i; if (i != null && spots[i]) rise = { i, t0: reduce ? now - 1e6 : now }; }
      riseStep(now); }
    { const aw = Math.hypot(cx, cy) > lens.offsetWidth * .4; if (aw !== away) { away = aw; root.classList.toggle('lens-away', aw); } }   // 문진이 떠나면 첫 제목도 다른 제목과 같은 크기로
    { const w = ready && (dragging || hovering || Math.hypot(cx, cy) > 2); if (!w && hasBook) { hasBook = false; lastKey = ''; } window.__lensWant = w; window.__lensKey = cx.toFixed(1) + ',' + cy.toFixed(1) + ',' + ps.toFixed(3) + ',' + Math.round(scrollY); }   // 제자리에 있을 땐 책을 안 읽는다(쉬는 동안 일 0)
    draw(); requestAnimationFrame(loop);
  };
  const okGL = initGL(); if (!okGL) lens.style.display = 'none';
  const reprint = () => { if (okGL) { print(); lastKey = ''; } };
  const start = () => { requestAnimationFrame(loop); setTimeout(reprint, 400);
    /* 정리 시안: 첫 3초 안에 문진이 한 번 옆으로 밀렸다 돌아와 '움직이는 물건'임을 보여준다 */
    if (root.classList.contains('vc') && !matchMedia('(prefers-reduced-motion:reduce)').matches) setTimeout(() => { if (hovering || dragging || scrollY > 40) return; tx = lens.offsetWidth * .42; setTimeout(() => { if (!hovering && !dragging) tx = 0; }, 650); }, 1500); };
  (window.__fontCss || Promise.resolve()).then(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)))).then(() => document.fonts && document.fonts.ready ? document.fonts.ready : 0).then(start);
  let rt, lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => { tx = ty = cx = cy = 0; lens.style.transform = ''; reprint(); }, 200); });
  window.__lensReprint = () => { tx = ty = cx = cy = 0; lens.style.transform = ''; reprint(); };   // 첫 화면 등장이 끝난 뒤 글자 자리를 다시 잰다
})();

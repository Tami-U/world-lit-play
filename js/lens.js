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
  const PEEK = new URLSearchParams(location.search).get('lens') === 'peek';
  // 원 안에 문장을 줄마다 현 길이에 맞춰 가운데로 앉힌다
  const sentence = (x, text, cx, cy, r) => {
    const words = text.split(' '); x.globalAlpha = 1;
    for (let fs = r * .34; fs > 3; fs *= .94) {
      x.font = `400 ${fs}px "Cormorant Garamond","Noto Serif KR",serif`; const lh = fs * 1.32;
      for (let n = 1; n * lh <= r * 1.7; n++) {
        const lines = []; let k = 0;
        for (let i = 0; i < n && k < words.length; i++) { const y = (i - (n - 1) / 2) * lh, half = Math.abs(y) + lh * .5; if (half >= r) break;
          const w = 2 * Math.sqrt(r * r - half * half); let line = '';
          while (k < words.length && x.measureText(line ? line + ' ' + words[k] : words[k]).width <= w) { line = line ? line + ' ' + words[k] : words[k]; k++; }
          lines.push([line, y]); }
        if (k === words.length) { x.textAlign = 'center'; lines.forEach(([l, y]) => x.fillText(l, cx, cy + y + fs * .32)); x.textAlign = 'left'; return; }
      }
    }
  };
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
      /* 시안 ?lens=peek: 목차 제목 자리에는 제목 대신 그 권 원작 첫 문장을 찍는다(문진 안에서만 보인다) */
      const pk = PEEK && el.closest('.shelfline [data-i]');
      if (pk) { if (pk.__done === c2) continue; pk.__done = c2; const v = window.WLP.vols[+pk.dataset.i]; if (v && v.first) { const r = pk.getBoundingClientRect(); sentence(x, v.first, r.left + r.width / 2, r.top + r.height / 2, D / 4.2 * .9); continue; } }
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
  const clampTo = (x, y) => { const D = lens.offsetWidth, sl = intro.querySelector('.shelfline'), w = Math.max(intro.clientWidth, sl ? sl.offsetLeft + sl.scrollWidth + D * .25 : 0), h = intro.clientHeight;   // 마지막 제목까지 닿게
    const lr = lens.getBoundingClientRect(), ir = intro.getBoundingClientRect();   // 문진의 제자리(옮기기 전)를 화면 좌표로 잰다
    return [Math.min(Math.max(x, -D * .25), w - D * .75) - (lr.left - cx - ir.left), Math.min(Math.max(y, -D * .25), h - D * .6) - (lr.top - cy - ir.top)]; };
  const follow = e => { const h = intro.getBoundingClientRect(), D = lens.offsetWidth; [tx, ty] = clampTo(e.clientX - h.left - D / 2, e.clientY - h.top - D / 2); };
  intro.addEventListener('pointermove', e => { if (dragging) return follow(e); if (e.pointerType !== 'mouse' || innerWidth < 900) return; hovering = true; follow(e); });
  intro.addEventListener('pointerleave', () => { if (dragging) return; hovering = false; tx = 0; ty = 0; });
  lens.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; dragging = true; lens.setPointerCapture(e.pointerId); lens.classList.add('held'); e.preventDefault(); });
  lens.addEventListener('pointermove', e => { if (dragging) follow(e); });
  const drop = () => { dragging = false; lens.classList.remove('held'); tx = 0; ty = 0; };   // 손을 떼면 제자리(첫 제목 위)로 천천히 돌아온다
  lens.addEventListener('pointerup', drop); lens.addEventListener('pointercancel', drop);
  const loop = () => {
    const k = dragging ? .35 : .11; cx += (tx - cx) * k; cy += (ty - cy) * k;
    if (Math.abs(tx - cx) < .02) cx = tx; if (Math.abs(ty - cy) < .02) cy = ty;
    lens.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`;
    root.classList.toggle('lens-away', Math.hypot(cx, cy) > lens.offsetWidth * .4);   // 문진이 떠나면 첫 제목도 다른 제목과 같은 크기로
    draw(); requestAnimationFrame(loop);
  };
  const okGL = initGL(); if (!okGL) lens.style.display = 'none';
  const reprint = () => { if (okGL) { print(); lastKey = ''; } };
  const start = () => { requestAnimationFrame(loop); setTimeout(reprint, 400);
    /* 정리 시안: 첫 3초 안에 문진이 한 번 옆으로 밀렸다 돌아와 '움직이는 물건'임을 보여준다 */
    if (root.classList.contains('vc') && !matchMedia('(prefers-reduced-motion:reduce)').matches) setTimeout(() => { if (hovering || dragging || scrollY > 40) return; tx = lens.offsetWidth * .42; setTimeout(() => { if (!hovering && !dragging) tx = 0; }, 650); }, 1500); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  let rt, lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => { tx = ty = cx = cy = 0; lens.style.transform = ''; reprint(); }, 200); });
})();

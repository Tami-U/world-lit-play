/* 빈 곳을 누르면 생기는 작은 반응 (시안). ?fx=ink 잉크 번짐 / ?fx=text 원작 문장이 그림이 됐다 흩어짐. 기본은 꺼져 있다. */
(function () {
  const mode = new URLSearchParams(location.search).get('fx'); if (mode !== 'ink' && mode !== 'text') return;
  const c = document.createElement('canvas'), g = c.getContext('2d'); let dpr = 1, W = 0, H = 0;
  c.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100vh;height:100lvh;pointer-events:none;z-index:6;' +
    (mode === 'ink' ? 'mix-blend-mode:multiply;filter:blur(4px) contrast(22);opacity:.74' : '');
  document.body.appendChild(c);
  const fit = () => { dpr = Math.min(devicePixelRatio || 1, 2); W = innerWidth; H = c.clientHeight || innerHeight; c.width = W * dpr; c.height = H * dpr; };
  fit(); addEventListener('resize', fit);
  const items = []; let running = false;
  const ease = t => 1 - Math.pow(1 - t, 3), rnd = (a, b) => a + Math.random() * (b - a);

  /* A. 잉크: 먹 한 방울이 번지고, 종이에 스미듯 가장자리부터 사라진다 */
  function ink(x, y) {
    const R = rnd(22, 34), parts = [{ a: 0, d: 0, r: R, s: 1 }];
    for (let i = 0; i < 16; i++) parts.push({ a: rnd(0, 6.283), d: rnd(.35, 1.05) * R, r: rnd(.18, .5) * R, s: rnd(.55, 1.25) });
    for (let i = 0; i < 5; i++) parts.push({ a: rnd(0, 6.283), d: rnd(1.5, 2.3) * R, r: rnd(3, 7), s: rnd(.8, 1.4) });   // 튄 점
    items.push({ t0: performance.now(), life: 3600, draw(t) {
      const grow = ease(Math.min(1, t / 900)), fade = t < 1500 ? 0 : (t - 1500) / 2100;
      for (const p of parts) { const k = Math.min(1, grow * p.s), px = x + Math.cos(p.a) * p.d * k, py = y + Math.sin(p.a) * p.d * k, r = p.r * (0.25 + .75 * k);
        const gr = g.createRadialGradient(px, py, 0, px, py, r * 1.35), v = Math.round(255 * Math.min(1, fade * 1.15));
        gr.addColorStop(0, `rgb(${v},${v},${v})`); gr.addColorStop(.7, `rgb(${v},${v},${v})`); gr.addColorStop(1, 'rgb(255,255,255)');
        g.fillStyle = gr; g.beginPath(); g.arc(px, py, r * 1.35, 0, 6.283); g.fill(); }
    } });
  }

  /* B. 글자: 원작 첫 문장의 글자가 누른 자리에서 퍼져, 문틈으로 빛이 새는 방을 잠깐 그렸다 흩어진다 */
  const LINE = 'Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.'.replace(/\s+/g, ' ');
  const COLS = 24, ROWS = 32, CELL = 8;
  function dens(cx, r) {                                  // 0 = 빛(빈 자리), 1 = 가장 짙은 어둠
    const slit = cx >= 15 && cx <= 16 && r >= 4 && r <= 25;           // 문틈
    const wedge = r > 25 && r <= 31 && cx >= 15 - (r - 25) * 1.6 && cx <= 17 + (r - 25) * .5;   // 바닥에 떨어진 빛
    if (slit || wedge) return 0;
    const door = cx >= 6 && cx <= 14 && r >= 4 && r <= 25;
    const frame = (cx === 5 || cx === 17) && r >= 3 && r <= 25 || r === 3 && cx >= 5 && cx <= 17;
    if (frame) return 1; if (door) return (cx === 13 && r === 15) ? 0 : .9;     // 손잡이 자리는 비운다
    return r > 25 ? .5 : .34;
  }
  function text(x, y) {
    const ox = Math.min(Math.max(x - COLS * CELL / 2, 8), W - COLS * CELL - 8), oy = Math.min(Math.max(y - ROWS * CELL / 2, 8), H - ROWS * CELL - 8);
    const ch = []; let k = 0;
    for (let r = 0; r < ROWS; r++) for (let q = 0; q < COLS; q++) { const d = dens(q, r); if (d <= 0 || Math.random() > d + .1) continue;
      const tx = ox + q * CELL + CELL / 2, ty = oy + r * CELL + CELL / 2, dist = Math.hypot(tx - x, ty - y);
      let s = LINE[k++ % LINE.length]; if (s === ' ') s = LINE[k++ % LINE.length];
      ch.push({ s, tx, ty, a: .12 + d * d * .6, delay: dist * 2.2 + rnd(0, 90), ang: Math.atan2(ty - y, tx - x) + rnd(-.5, .5), sp: rnd(20, 70) }); }
    items.push({ t0: performance.now(), life: 4200, draw(t) {
      g.font = '400 ' + 10 + 'px "Cormorant Garamond","Noto Serif KR",serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (const p of ch) { const u = Math.min(1, Math.max(0, (t - p.delay) / 650)); if (u <= 0) continue;
        const e = ease(u), out = t < 2700 ? 0 : ease(Math.min(1, (t - 2700) / 1400));
        const px = x + (p.tx - x) * e + Math.cos(p.ang) * p.sp * out, py = y + (p.ty - y) * e + Math.sin(p.ang) * p.sp * out + 14 * out * out;
        g.fillStyle = `rgba(23,23,22,${(p.a * e * (1 - out)).toFixed(3)})`; g.fillText(p.s, px, py); }
    } });
  }

  function frame(now) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (mode === 'ink') { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.globalCompositeOperation = 'darken'; } else g.clearRect(0, 0, W, H);
    for (let i = items.length - 1; i >= 0; i--) { const it = items[i], t = now - it.t0; if (t > it.life) { items.splice(i, 1); continue; } it.draw(t); }
    g.globalCompositeOperation = 'source-over';
    if (items.length) requestAnimationFrame(frame); else { running = false; g.clearRect(0, 0, W, H); if (mode === 'ink') { g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); } }
  }
  if (mode === 'ink') { g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); }
  let down = null;
  addEventListener('pointerdown', e => { down = e.target.closest('a,button,.lens') ? null : { x: e.clientX, y: e.clientY }; }, true);
  addEventListener('pointerup', e => { if (!down || Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8) return;      // 밀거나 스크롤한 건 누른 게 아니다
    (mode === 'ink' ? ink : text)(down.x, down.y); down = null; if (!running) { running = true; requestAnimationFrame(frame); } }, true);
})();

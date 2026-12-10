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
  // 아래 페이지를 복제해 조금 키우고, 유리 모양에서 계산한 굴절 지도로 가장자리를 휜다.
  // (SVG 변위 필터를 화면 요소에 거는 방식이라 사파리·파이어폭스에서도 같다.)
  const defs = $('pwdefs'), lenses = [...document.querySelectorAll('.pw')];
  let fid = 0;
  const refractionMap = (w, h, r) => {
    const s = 2, W = Math.round(w * s), H = Math.round(h * s), c = document.createElement('canvas'); c.width = W; c.height = H;
    const ctx = c.getContext('2d'), im = ctx.createImageData(W, H), d = im.data;
    const hw = w / 2, hh = h / 2, bezel = Math.min(r, Math.max(12, Math.min(w, h) * 0.3));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const px = (x + .5) / s - hw, py = (y + .5) / s - hh, ax = Math.abs(px) - (hw - r), ay = Math.abs(py) - (hh - r);
      const out = Math.hypot(Math.max(ax, 0), Math.max(ay, 0)), dist = -(out + Math.min(Math.max(ax, ay), 0) - r);
      let nx, ny; // 바깥을 향하는 법선
      if (ax > 0 && ay > 0) { nx = ax / (out || 1) * Math.sign(px); ny = ay / (out || 1) * Math.sign(py); }
      else if (ax > ay) { nx = Math.sign(px); ny = 0; } else { nx = 0; ny = Math.sign(py); }
      // 볼록한 유리 단면(원호)의 기울기만큼 빛이 안쪽으로 꺾인다
      const t = Math.min(Math.max(dist / bezel, 0), 1), e = 1 - t;
      const m = dist < 0 ? 0 : e * e * (3 - 2 * e) * e;
      const i = (y * W + x) * 4;
      d[i] = 128 - nx * m * 127; d[i + 1] = 128 - ny * m * 127; d[i + 2] = 128; d[i + 3] = 255;
    }
    ctx.putImageData(im, 0, 0); return { url: c.toDataURL(), bezel };
  };
  const dress = l => {
    const w = l.offsetWidth, h = l.offsetHeight; if (!w || !h) return;
    if (l._w === w && l._h === h) return; l._w = w; l._h = h;
    const r = Math.min(parseFloat(getComputedStyle(l).borderTopLeftRadius) || 0, w / 2, h / 2);
    const { url, bezel } = refractionMap(w, h, r), id = 'pwf' + (fid++);
    l._f && l._f.remove();
    const f = document.createElementNS('http://www.w3.org/2000/svg', 'filter');
    f.setAttribute('id', id); f.setAttribute('filterUnits', 'userSpaceOnUse'); f.setAttribute('primitiveUnits', 'userSpaceOnUse');
    f.setAttribute('x', 0); f.setAttribute('y', 0); f.setAttribute('width', w); f.setAttribute('height', h); f.setAttribute('color-interpolation-filters', 'sRGB');
    f.innerHTML = `<feImage href="${url}" x="0" y="0" width="${w}" height="${h}" preserveAspectRatio="none" result="map"/><feDisplacementMap in="SourceGraphic" in2="map" scale="${(bezel * (l.classList.contains("dome") ? 0.35 : 1.0)).toFixed(1)}" xChannelSelector="R" yChannelSelector="G"/>`;
    defs.appendChild(f); l._f = f;
    l.querySelector(':scope > .pwc').style.filter = `url(#${id})`;
  };
  const makeClone = () => {
    lenses.forEach(l => { l.querySelector(':scope > .pwc')?.remove(); l._w = 0; });
    const k = page.cloneNode(true);
    k.removeAttribute('id'); k.setAttribute('aria-hidden', 'true'); k.inert = true; k.classList.add('static');
    k.querySelectorAll('[id]').forEach(x => x.removeAttribute('id'));
    k.querySelectorAll('.pw').forEach(x => { x.style.visibility = 'hidden'; x.textContent = ''; });
    lenses.forEach(l => { const c = document.createElement('span'); c.className = 'pwc'; c.appendChild(k.cloneNode(true)); l.prepend(c); dress(l); });
  };
  const aim = () => {
    const rr = page.getBoundingClientRect();
    lenses.forEach(l => {
      dress(l);
      const k = l.firstChild.firstChild, r = l.getBoundingClientRect(), mag = parseFloat(l.dataset.mag || '1.2');
      const lx = r.left - rr.left, ly = r.top - rr.top, key = lx.toFixed(1) + ',' + ly.toFixed(1) + ',' + r.width.toFixed(1) + ',' + rr.width;
      if (l._k === key) return; l._k = key;
      k.style.width = rr.width + 'px'; k.style.left = -lx + 'px'; k.style.top = -ly + 'px';
      k.style.transformOrigin = (lx + r.width / 2) + 'px ' + (ly + r.height / 2) + 'px'; k.style.transform = 'scale(' + mag + ')';
    });
  };

  // 둥근 문진은 읽는 자리를 따라간다: 마우스가 있으면 마우스를, 없으면 스크롤을
  const dome = document.querySelector('.dome'), intro = document.querySelector('.intro');
  let tx = 0, ty = 0, cx = 0, cy = 0, hovering = false;
  intro.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' || innerWidth < 900) return; hovering = true;
    const h = dome.parentElement.getBoundingClientRect();
    tx = e.clientX - h.left - dome.offsetLeft - dome.offsetWidth / 2; ty = e.clientY - h.top - dome.offsetTop - dome.offsetHeight / 2;
  });
  intro.addEventListener('pointerleave', () => { hovering = false; tx = 0; ty = 0; });
  const reduce = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const loop = () => {
    if (!hovering && !reduce) { const p = Math.min(scrollY / 360, 1); tx = p * Math.min(innerWidth * 0.3, 180); ty = 0; }
    cx += (tx - cx) * 0.09; cy += (ty - cy) * 0.09;
    dome.style.transform = `translate3d(${cx.toFixed(2)}px,${cy.toFixed(2)}px,0)`;
    aim(); requestAnimationFrame(loop);
  };
  const start = () => { makeClone(); placeBar(); requestAnimationFrame(loop); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(start);
  let rt, lastW = innerWidth;
  addEventListener('resize', () => { if (innerWidth === lastW) return; lastW = innerWidth; clearTimeout(rt); rt = setTimeout(() => { makeClone(); placeBar(); }, 150); });

  // ── 보일 때 등장
  const io = new IntersectionObserver(es => es.forEach(x => { if (x.isIntersecting) { x.target.classList.add('on'); io.unobserve(x.target); } }), { threshold: .12, rootMargin: '0px 0px -8% 0px' });
  page.querySelectorAll(':scope [data-rv]').forEach(e => { if (!e.closest('.pwc')) io.observe(e); });
})();

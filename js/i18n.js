/* 언어: 한국어·영어·일본어. ?lang= 이 먼저, 다음은 지난번 고른 것, 없으면 브라우저 언어. */
(function () {
  const q = new URLSearchParams(location.search);
  let saved = null; try { saved = localStorage.getItem('wlp-lang'); } catch (e) {}
  const nav = (navigator.language || 'ko').slice(0, 2);
  let lang = q.get('lang') || saved || (nav === 'ko' || nav === 'ja' ? nav : 'en');
  if (!['ko', 'en', 'ja'].includes(lang)) lang = 'ko';
  if (q.get('lang')) { try { localStorage.setItem('wlp-lang', lang); } catch (e) {} }

  const T = {
    ko: { series: '세계문학 플레이전집', h1: '아직 안 읽은 그 책.', body: '게임으로 십 분.<br>결말은 책에서.', play: '플레이', mins: '게임 · 10분',  read: '원작 읽기', soon: '준비 중', ending: '엔딩', pubLab: '출판사 · 학교', ask: '협업 문의', top: '맨 위로', copied: '메일 주소를 복사했습니다', copyFail: '메일 주소: ', find: '찾기', close: '닫기', none: '찾는 책이 없습니다', findPh: '제목, 저자' },
    en: { series: 'World Literature Play Collection', h1: 'That book you still haven’t read.', body: 'Ten minutes as a game.<br>The ending is in the book.', play: 'Play', mins: 'Game · 10 min',  read: 'Read the book', soon: 'Coming soon', ending: 'Ending', pubLab: 'PUBLISHERS · SCHOOLS', ask: 'Contact', top: 'Back to top', copied: 'Email address copied', copyFail: 'Email: ', find: 'Search', close: 'Close', none: 'No match', findPh: 'Title, author' },
    ja: { series: '世界文学プレイ全集', h1: 'まだ読んでいない、あの一冊。', body: 'ゲームで10分。<br>結末は本の中で。', play: 'プレイ', mins: 'ゲーム・10分',  read: '原作を読む', soon: '準備中', ending: 'エンディング', pubLab: '出版社・学校', ask: 'お問い合わせ', top: 'トップへ', copied: 'メールアドレスをコピーしました', copyFail: 'メール: ', find: '探す', close: '閉じる', none: '見つかりません', findPh: '題名、著者' },
  }[lang];

  const GAME = 'https://tami-u.github.io/MET_Metamorphosis_web/';
  /* 원작 읽기: 게임 엔딩과 같은 곳으로. 한국어는 서점 검색, 영어·일본어는 저작권이 끝난 번역 전문. */
  const READ = { ko: 'https://search.kyobobook.co.kr/search?keyword=' + encodeURIComponent('변신 카프카'),
    en: 'https://www.gutenberg.org/ebooks/5200', ja: 'https://www.aozora.gr.jp/cards/001235/card49866.html' }[lang];
  const VA = {
    ko: [['변신', '프란츠 카프카', '1915'], ['동물농장', '조지 오웰', '1945'], ['오디세이아', '호메로스', '기원전 8세기경']],
    en: [['The Metamorphosis', 'Franz Kafka', '1915'], ['Animal Farm', 'George Orwell', '1945'], ['The Odyssey', 'Homer', 'c. 8th century BC']],
    ja: [['変身', 'フランツ・カフカ', '1915'], ['動物農場', 'ジョージ・オーウェル', '1945'], ['オデュッセイア', 'ホメロス', '紀元前8世紀頃']],
  }, V = VA[lang];
  const base = [
    { orig: 'Die Verwandlung', first: 'Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.', play: GAME, read: READ, dark: true },
    { orig: 'Animal Farm', first: 'Mr. Jones, of the Manor Farm, had locked the hen-houses for the night…', art: 'img/covers/02.jpg', dark: true },
    { orig: 'Odysseia', first: 'Ἄνδρα μοι ἔννεπε, Μοῦσα, πολύτροπον, ὃς μάλα πολλὰ πλάγχθη, ἐπεὶ Τροίης ἱερὸν πτολίεθρον ἔπερσεν.', art: 'img/covers/03.jpg', dark: true },
  ];
  const vols = base.map((b, i) => Object.assign({ title: V[i][0], author: V[i][1], year: V[i][2] }, b));

  const root = document.documentElement; root.lang = lang; root.classList.add('l-' + lang);
  const VC = q.get('v') !== 'b' && q.get('v') !== 'a'; if (VC) root.classList.add('vc'); if (VC) root.classList.add('b' + (/^(a|b|c|a1|a2|p|t)$/.test(q.get('btn') || '') ? q.get('btn') : 'p'));   // 정리 시안
  let font = '"Noto Serif KR"';
  if (lang === 'ja') {
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@200;300;400&display=swap'; document.head.appendChild(l);
    font = '"Noto Serif JP"'; root.style.fontFamily = '"Noto Serif JP","Noto Serif KR",serif';
  }
  /* 찾기용: 권마다 세 언어 제목·저자와 원제를 한 줄로 */
  const keys = base.map((b, i) => ['ko', 'en', 'ja'].map(l => VA[l][i][0] + ' ' + VA[l][i][1]).join(' ') + ' ' + b.orig);
  window.WLP = { lang, T, vols, font, keys };

  document.title = T.series;
  const set = (sel, html) => { const e = document.querySelector(sel); if (e) e.innerHTML = html; };
  set('.h1', T.h1); set('.body', T.body);
  /* 첫 화면 목차: 가장 최근 세 권. 누르면 책장이 그 권으로 넘어간다 (stack.js) */
  const toc = vols.map((v, i) => [v, i]).slice(-3);
  set('.shelfline', toc.map(([v, i], k) => '<span role="link" tabindex="0" data-i="' + i + '">' + (k === 0 && lang === 'en' ? v.title.replace(' ', '<br>') : v.title) + '</span>').join(''));
  const sl = document.querySelector('.shelfline'); if (sl) sl.removeAttribute('aria-hidden');
  set('.brand', lang === 'en' ? T.series : T.series + '<small>WORLD LITERATURE PLAY COLLECTION</small>');
  const sw = ['ko', 'en', 'ja'].map(l => `<a href="?lang=${l}"${l === lang ? ' class="on" aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  document.querySelectorAll('[data-t]').forEach(n => n.textContent = T[n.dataset.t] || '');
  /* 메일 주소는 누르면 복사하고 토스트로 알린다 */
  const toast = document.getElementById('toast'), mail = document.getElementById('mail'); let tt;
  const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); };
  if (mail) mail.addEventListener('click', () => { const a = mail.textContent;
    const ok = () => say(T.copied), no = () => say(T.copyFail + a);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a).then(ok, no); else no();
    try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: 'hub-contact-copy', title: 'hub-contact-copy', event: true }); } catch (e) {} });
  document.querySelectorAll('.lang').forEach(n => n.innerHTML = sw);
  const gc = n => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: n, title: n, event: true }); } catch (e) {} };
  /* 글자로 된 전집 목록: 검색엔진·화면 낭독기용. WebGL 이 없으면 이 목록이 책장을 대신한다. */
  const plain = document.getElementById('plain');
  if (plain) { plain.innerHTML = '<h2>' + T.series + '</h2><ol>' + vols.map((v, i) => '<li><h3>' + v.title + '</h3><p>' + v.author + ', ' + v.year + ' · ' + v.orig + '</p>' +
    (v.play ? '<a class="go" href="' + v.play + '" data-ev="hub-play-vol0' + (i + 1) + '-plain">' + T.play + '</a><a href="' + v.read + '" target="_blank" rel="noopener" data-ev="hub-read-vol0' + (i + 1) + '-plain">' + T.read + '</a>' : '<em>' + T.soon + '</em>') + '</li>').join('') + '</ol>';
    plain.addEventListener('click', e => { const a = e.target.closest('a[data-ev]'); if (a) gc(a.dataset.ev); }); }
  /* 정리 시안: 첫 화면에서 바로 누르는 플레이 버튼 */
  if (VC && vols[0].play) { const b = document.querySelector('.body'), a = document.createElement('a'); a.className = 'cta'; a.href = vols[0].play;
    a.innerHTML = '<b></b><span>' + { ko: vols[0].title + ' ' + T.play, en: T.play + ' ' + vols[0].title, ja: vols[0].title + 'を' + T.play }[lang] + '</span><i>' + T.mins + '</i>';
    a.addEventListener('click', () => gc('hub-play-vol01-hero')); if (b) b.after(a); }
})();

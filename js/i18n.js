/* 언어: 한국어·영어·일본어. ?lang= 이 먼저, 다음은 지난번 고른 것, 없으면 브라우저 언어. */
(function () {
  const q = new URLSearchParams(location.search);
  let saved = null; try { saved = localStorage.getItem('wlp-lang'); } catch (e) {}
  const nav = (navigator.language || 'ko').slice(0, 2);
  let lang = q.get('lang') || saved || (nav === 'ko' || nav === 'ja' ? nav : 'en');
  if (!['ko', 'en', 'ja'].includes(lang)) lang = 'ko';
  if (q.get('lang')) { try { localStorage.setItem('wlp-lang', lang); } catch (e) {} }

  const T = {
    ko: { colLine1: '읽지 않은 고전을 십 분짜리 게임으로 만듭니다.', colLine2: '끝나면 책으로 돌아가도록.', colBy: '기획 · 각색 · 그림 · 개발  우타미', colYear: '2026년 12월 첫 권을 냄', series: '세계문학 플레이전집', h1: '아직 안 읽은 그 책.', body: '게임으로 십 분.<br>결말은 책에서.', play: '플레이', mins: '게임 · 10분',  read: '원작 읽기', readFirst: '원작 먼저 읽기', soon: '출간 예정', ending: '엔딩', pubLab: '출판사', pubLine1: '가지고 계신 고전을 십 분 분량의 게임으로 펴냅니다.', pubLine2: '엔딩은 귀사의 원작 구매 페이지로 이어집니다.', pubCta: '출간 문의하기', ask: '출간 문의', top: '처음으로', copied: '메일 주소를 복사했습니다', copyFail: '메일 주소: ', find: '찾기', close: '닫기', none: '아직 없는 책입니다', findPh: '제목, 저자', listLab: '전집 목록', nogl: '이 브라우저에서는 책장을 그릴 수 없어 목록으로 보여 드립니다.' },
    en: { colLine1: 'We turn the classics you never finished into ten-minute games, so the ending sends you back to the book.', colLine2: '', colBy: 'Concept, adaptation, art and code by Utami', colYear: 'First volume published December 2026', series: 'Playable Classics', h1: 'The book you never got around to.', body: 'Ten minutes as a game.<br>The ending is in the book.', play: 'Play', mins: 'Game · 10 min',  read: 'Read the book', readFirst: 'Read the book first', soon: 'Coming soon', ending: 'Ending', pubLab: 'Publishers', pubLine1: 'We publish the classics on your list as ten-minute games.', pubLine2: 'The ending leads to your purchase page for the original.', pubCta: 'Work with us', ask: 'For publishers', top: 'Back to top', copied: 'Email address copied', copyFail: 'Email: ', find: 'Find', close: 'Close', none: 'Not in the collection yet', findPh: 'Title, author', listLab: 'All volumes', nogl: 'Your browser can’t draw the bookshelf, so here is the list.' },
    ja: { colLine1: '読まずにいた古典を、10分のゲームにしています。', colLine2: '終わったら、本へ戻れるように。', colBy: '企画・脚色・絵・開発　Utami', colYear: '2026年12月　第一巻刊行', series: '世界文学プレイ全集', h1: 'まだ読んでいない、あの一冊。', body: 'ゲームで10分。<br>結末は本の中で。', play: 'プレイ', mins: 'ゲーム・10分',  read: '原作を読む', readFirst: '先に原作を読む', soon: '近刊', ending: 'エンディング', pubLab: '出版社', pubLine1: '貴社の古典を、10分のゲームにします。', pubLine2: 'エンディングから、貴社の本の購入ページへご案内します。', pubCta: '刊行について相談する', ask: '刊行のご相談', top: '先頭へ', copied: 'メールアドレスをコピーしました', copyFail: 'メール: ', find: '探す', close: '閉じる', none: 'まだ収録されていません', findPh: '題名、著者', listLab: '全集一覧', nogl: 'このブラウザでは本棚を表示できないため、一覧でご覧いただけます。' },
  }[lang];

  const GAME = 'https://tami-u.github.io/MET_Metamorphosis_web/?lang=' + lang;
  /* 원작 읽기: 게임 엔딩과 같은 곳으로. 한국어는 서점 검색, 영어·일본어는 저작권이 끝난 번역 전문. */
  const READ = { ko: 'https://search.kyobobook.co.kr/search?keyword=' + encodeURIComponent('변신 카프카'),
    en: 'https://www.gutenberg.org/ebooks/5200', ja: 'https://www.aozora.gr.jp/cards/001235/card49866.html' }[lang];
  /* 출간 예정 권: 게임이 나오기 전에 원작부터 읽을 수 있게. 저작권이 끝난 전문이 확실한 곳만 전문으로, 아니면 서점 검색. (동물농장은 미국에서 아직 저작권이 있어 영어는 서점 검색) */
  const kyobo = q => 'https://search.kyobobook.co.kr/search?keyword=' + encodeURIComponent(q), kino = q => 'https://www.kinokuniya.co.jp/disp/CSfDispListPage_001.jsp?qs=true&ptk=01&q=' + encodeURIComponent(q);
  /* 원작 링크 원칙(세 언어 공통): 그 언어의 무료 공개본이 있으면 그것(영어 구텐베르크 책 번호, 일본어 青空文庫), 없으면 언어당 서점 하나(한국 교보, 미국 Bookshop.org, 일본 紀伊國屋). 게임 엔딩도 같은 표를 쓴다. */
  const PG = n => 'https://www.gutenberg.org/ebooks/' + n, bks = q => 'https://bookshop.org/search?keywords=' + encodeURIComponent(q);
  const READ2 = { ko: kyobo('동물농장 조지 오웰'), en: bks('Animal Farm George Orwell'), ja: kino('動物農場 オーウェル') }[lang];
  const READ3 = { ko: kyobo('오디세이아 호메로스'), en: PG(1727), ja: kino('オデュッセイア ホメロス') }[lang];
  /* 4권부터: 원작 읽기 링크. 한국어는 서점 검색, 영어는 저작권이 끝난 전문(구텐베르크 검색), 일본어는 서점 검색. 영어 전문이 없는 권(nopd)은 서점 검색 */
  const RD = (k, e, j, nopd, pg) => ({ ko: kyobo(k), en: nopd ? bks(e) : pg ? PG(pg) : 'https://www.gutenberg.org/ebooks/search/?query=' + encodeURIComponent(e), ja: kino(j) })[lang];   // pg: 구텐베르크 책 번호(확인한 것만), 없으면 검색
  const VA = {
    ko: [['변신', '프란츠 카프카', '1915'], ['동물농장', '조지 오웰', '1945'], ['오디세이아', '호메로스', '기원전 8세기경'],
      ['아몬틸라도의 술통', '에드거 앨런 포', '1846'],
      ['위대한 개츠비', 'F. 스콧 피츠제럴드', '1925'],
      ['오페라의 유령', '가스통 르루', '1910'],
      ['프랑켄슈타인', '메리 셸리', '1818'],
      ['살로메', '오스카 와일드', '1893'],
      ['드라큘라', '브램 스토커', '1897'],
      ['지킬 박사와 하이드 씨', '로버트 루이스 스티븐슨', '1886'],
      ['오만과 편견', '제인 오스틴', '1813'],
      ['안나 카레니나', '레프 톨스토이', '1877'],
      ['이상한 나라의 앨리스', '루이스 캐럴', '1865'],
      ['주홍색 연구', '아서 코넌 도일', '1887'],
      ['노트르담의 꼽추', '빅토르 위고', '1831'],
      ['레 미제라블', '빅토르 위고', '1862'],
      ['오즈의 마법사', 'L. 프랭크 바움', '1900'],
      ['오이디푸스 왕', '소포클레스', '기원전 429년경'],
      ['몬테크리스토 백작', '알렉상드르 뒤마', '1844'],
      ['신곡: 지옥편', '단테 알리기에리', '1320년경'],
      ['날개', '이상', '1936'],
      ['노란 벽지', '샬럿 퍼킨스 길먼', '1892'],
      ['지하로부터의 수기', '표도르 도스토옙스키', '1864'],
      ['목걸이', '기 드 모파상', '1884'],
      ['햄릿', '윌리엄 셰익스피어', '1601년경'],
      ['맥베스', '윌리엄 셰익스피어', '1606년경'],
      ['도리언 그레이의 초상', '오스카 와일드', '1890'],
      ['폭풍의 언덕', '에밀리 브론테', '1847'],
      ['제인 에어', '샬럿 브론테', '1847'],
      ['죄와 벌', '표도르 도스토옙스키', '1866'],
      ['이반 일리치의 죽음', '레프 톨스토이', '1886'],
      ['필경사 바틀비', '허먼 멜빌', '1853'],
      ['크리스마스 캐럴', '찰스 디킨스', '1843'],
      ['어셔가의 몰락', '에드거 앨런 포', '1839'],
      ['검은 고양이', '에드거 앨런 포', '1843'],
      ['라쇼몽', '아쿠타가와 류노스케', '1915'],
      ['운수 좋은 날', '현진건', '1924'],
      ['메데이아', '에우리피데스', '기원전 431년'],
      ['해저 2만 리', '쥘 베른', '1870'],
      ['소송', '프란츠 카프카', '1925']],
    en: [['The Metamorphosis', 'Franz Kafka', '1915'], ['Animal Farm', 'George Orwell', '1945'], ['The Odyssey', 'Homer', 'c. 8th century BC'],
      ['The Cask of Amontillado', 'Edgar Allan Poe', '1846'],
      ['The Great Gatsby', 'F. Scott Fitzgerald', '1925'],
      ['The Phantom of the Opera', 'Gaston Leroux', '1910'],
      ['Frankenstein', 'Mary Shelley', '1818'],
      ['Salomé', 'Oscar Wilde', '1893'],
      ['Dracula', 'Bram Stoker', '1897'],
      ['Dr. Jekyll and Mr. Hyde', 'Robert Louis Stevenson', '1886'],
      ['Pride and Prejudice', 'Jane Austen', '1813'],
      ['Anna Karenina', 'Leo Tolstoy', '1877'],
      ['Alice in Wonderland', 'Lewis Carroll', '1865'],
      ['A Study in Scarlet', 'Arthur Conan Doyle', '1887'],
      ['The Hunchback of Notre-Dame', 'Victor Hugo', '1831'],
      ['Les Misérables', 'Victor Hugo', '1862'],
      ['The Wonderful Wizard of Oz', 'L. Frank Baum', '1900'],
      ['Oedipus Rex', 'Sophocles', 'c. 429 BC'],
      ['The Count of Monte Cristo', 'Alexandre Dumas', '1844'],
      ['Inferno', 'Dante Alighieri', 'c. 1320'],
      ['Wings', 'Yi Sang', '1936'],
      ['The Yellow Wallpaper', 'Charlotte Perkins Gilman', '1892'],
      ['Notes from Underground', 'Fyodor Dostoevsky', '1864'],
      ['The Necklace', 'Guy de Maupassant', '1884'],
      ['Hamlet', 'William Shakespeare', 'c. 1601'],
      ['Macbeth', 'William Shakespeare', 'c. 1606'],
      ['The Picture of Dorian Gray', 'Oscar Wilde', '1890'],
      ['Wuthering Heights', 'Emily Brontë', '1847'],
      ['Jane Eyre', 'Charlotte Brontë', '1847'],
      ['Crime and Punishment', 'Fyodor Dostoevsky', '1866'],
      ['The Death of Ivan Ilyich', 'Leo Tolstoy', '1886'],
      ['Bartleby, the Scrivener', 'Herman Melville', '1853'],
      ['A Christmas Carol', 'Charles Dickens', '1843'],
      ['The Fall of the House of Usher', 'Edgar Allan Poe', '1839'],
      ['The Black Cat', 'Edgar Allan Poe', '1843'],
      ['Rashōmon', 'Ryūnosuke Akutagawa', '1915'],
      ['A Lucky Day', 'Hyun Jin-geon', '1924'],
      ['Medea', 'Euripides', '431 BC'],
      ['Twenty Thousand Leagues Under the Seas', 'Jules Verne', '1870'],
      ['The Trial', 'Franz Kafka', '1925']],
    ja: [['変身', 'フランツ・カフカ', '1915'], ['動物農場', 'ジョージ・オーウェル', '1945'], ['オデュッセイア', 'ホメロス', '紀元前8世紀頃'],
      ['アモンティリャードの酒樽', 'エドガー・アラン・ポー', '1846'],
      ['グレート・ギャツビー', 'F・スコット・フィッツジェラルド', '1925'],
      ['オペラ座の怪人', 'ガストン・ルルー', '1910'],
      ['フランケンシュタイン', 'メアリー・シェリー', '1818'],
      ['サロメ', 'オスカー・ワイルド', '1893'],
      ['ドラキュラ', 'ブラム・ストーカー', '1897'],
      ['ジキル博士とハイド氏', 'ロバート・ルイス・スティーヴンソン', '1886'],
      ['高慢と偏見', 'ジェイン・オースティン', '1813'],
      ['アンナ・カレーニナ', 'レフ・トルストイ', '1877'],
      ['不思議の国のアリス', 'ルイス・キャロル', '1865'],
      ['緋色の研究', 'アーサー・コナン・ドイル', '1887'],
      ['ノートルダム・ド・パリ', 'ヴィクトル・ユゴー', '1831'],
      ['レ・ミゼラブル', 'ヴィクトル・ユゴー', '1862'],
      ['オズの魔法使い', 'L・フランク・ボーム', '1900'],
      ['オイディプス王', 'ソフォクレス', '紀元前429年頃'],
      ['モンテ・クリスト伯', 'アレクサンドル・デュマ', '1844'],
      ['神曲 地獄篇', 'ダンテ・アリギエーリ', '1320年頃'],
      ['翼', '李箱', '1936'],
      ['黄色い壁紙', 'シャーロット・パーキンス・ギルマン', '1892'],
      ['地下室の手記', 'フョードル・ドストエフスキー', '1864'],
      ['首飾り', 'ギ・ド・モーパッサン', '1884'],
      ['ハムレット', 'ウィリアム・シェイクスピア', '1601年頃'],
      ['マクベス', 'ウィリアム・シェイクスピア', '1606年頃'],
      ['ドリアン・グレイの肖像', 'オスカー・ワイルド', '1890'],
      ['嵐が丘', 'エミリー・ブロンテ', '1847'],
      ['ジェイン・エア', 'シャーロット・ブロンテ', '1847'],
      ['罪と罰', 'フョードル・ドストエフスキー', '1866'],
      ['イワン・イリッチの死', 'レフ・トルストイ', '1886'],
      ['書記バートルビー', 'ハーマン・メルヴィル', '1853'],
      ['クリスマス・キャロル', 'チャールズ・ディケンズ', '1843'],
      ['アッシャー家の崩壊', 'エドガー・アラン・ポー', '1839'],
      ['黒猫', 'エドガー・アラン・ポー', '1843'],
      ['羅生門', '芥川龍之介', '1915'],
      ['運のいい日', '玄鎮健', '1924'],
      ['メデイア', 'エウリピデス', '紀元前431年'],
      ['海底二万里', 'ジュール・ヴェルヌ', '1870'],
      ['審判', 'フランツ・カフカ', '1925']],
  }, V = VA[lang];
  const base = [
    { orig: 'Die Verwandlung', first: 'Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.', play: GAME, read: READ, dark: true },
    { orig: 'Animal Farm', noUS: true, first: 'Mr. Jones, of the Manor Farm, had locked the hen-houses for the night…', art: 'img/covers/02_' + lang + '.webp', lettered: true, read: READ2, dark: true },   // lettered: 제목·저자를 그림 안에 직접 그린 표지라 코드 제목을 얹지 않는다
    { orig: 'Ὀδύσσεια', first: 'Ἄνδρα μοι ἔννεπε, Μοῦσα, πολύτροπον, ὃς μάλα πολλὰ πλάγχθη, ἐπεὶ Τροίης ἱερὸν πτολίεθρον ἔπερσεν.', art: 'img/covers/03.webp', read: READ3, dark: true },
    { orig: 'The Cask of Amontillado', read: RD('아몬틸라도의 술통 에드거 앨런 포', 'The Cask of Amontillado Edgar Allan Poe', 'アモンティリャードの酒樽 エドガー・アラン・ポー', 0, 1063), art: 'img/covers/04.webp', dark: true },   // amontillado
    { orig: 'The Great Gatsby', read: RD('위대한 개츠비 F. 스콧 피츠제럴드', 'The Great Gatsby F. Scott Fitzgerald', 'グレート・ギャツビー F・スコット・フィッツジェラルド', 0, 64317), art: 'img/covers/05.webp', dark: true },   // gatsby
    { orig: "Le Fantôme de l'Opéra", read: RD('오페라의 유령 가스통 르루', 'The Phantom of the Opera Gaston Leroux', 'オペラ座の怪人 ガストン・ルルー'), art: 'img/covers/06.webp', dark: true },   // phantom
    { orig: 'Frankenstein; or, The Modern Prometheus', read: RD('프랑켄슈타인 메리 셸리', 'Frankenstein Mary Shelley', 'フランケンシュタイン メアリー・シェリー', 0, 84), art: 'img/covers/07.webp', dark: true },   // frankenstein
    { orig: 'Salomé', read: RD('살로메 오스카 와일드', 'Salomé Oscar Wilde', 'サロメ オスカー・ワイルド', 0, 42704), art: 'img/covers/08.webp', dark: true },   // salome
    { orig: 'Dracula', read: RD('드라큘라 브램 스토커', 'Dracula Bram Stoker', 'ドラキュラ ブラム・ストーカー', 0, 345), art: 'img/covers/09.webp', dark: true },   // dracula
    { orig: 'Strange Case of Dr Jekyll and Mr Hyde', read: RD('지킬 박사와 하이드 씨 로버트 루이스 스티븐슨', 'Dr Jekyll and Mr Hyde Robert Louis Stevenson', 'ジキル博士とハイド氏 ロバート・ルイス・スティーヴンソン', 0, 43), art: 'img/covers/10.webp', dark: true },   // jekyll
    { orig: 'Pride and Prejudice', read: RD('오만과 편견 제인 오스틴', 'Pride and Prejudice Jane Austen', '高慢と偏見 ジェイン・オースティン', 0, 1342), art: 'img/covers/11.webp', dark: true },   // pride
    { orig: 'Анна Каренина', read: RD('안나 카레니나 레프 톨스토이', 'Anna Karenina Leo Tolstoy', 'アンナ・カレーニナ レフ・トルストイ', 0, 1399), art: 'img/covers/12.webp', dark: true },   // anna
    { orig: "Alice's Adventures in Wonderland", read: RD('이상한 나라의 앨리스 루이스 캐럴', 'Alice in Wonderland Lewis Carroll', '不思議の国のアリス ルイス・キャロル', 0, 11), art: 'img/covers/13.webp', dark: true },   // alice
    { orig: 'A Study in Scarlet', read: RD('주홍색 연구 아서 코넌 도일', 'A Study in Scarlet Arthur Conan Doyle', '緋色の研究 アーサー・コナン・ドイル', 0, 244), art: 'img/covers/14.webp', dark: true },   // sherlock
    { orig: 'Notre-Dame de Paris', read: RD('노트르담의 꼽추 빅토르 위고', 'The Hunchback of Notre-Dame Victor Hugo', 'ノートルダム・ド・パリ ヴィクトル・ユゴー'), art: 'img/covers/15.webp', dark: true },   // notredame
    { orig: 'Les Misérables', read: RD('레 미제라블 빅토르 위고', 'Les Misérables Victor Hugo', 'レ・ミゼラブル ヴィクトル・ユゴー', 0, 135), art: 'img/covers/16.webp', dark: true },   // miserables
    { orig: 'The Wonderful Wizard of Oz', read: RD('오즈의 마법사 L. 프랭크 바움', 'The Wonderful Wizard of Oz L. Frank Baum', 'オズの魔法使い L・フランク・ボーム', 0, 55), art: 'img/covers/17.webp', dark: true },   // oz
    { orig: 'Οἰδίπους Τύραννος', read: RD('오이디푸스 왕 소포클레스', 'Oedipus Rex Sophocles', 'オイディプス王 ソフォクレス'), art: 'img/covers/18.webp', dark: true },   // oedipus
    { orig: 'Le Comte de Monte-Cristo', read: RD('몬테크리스토 백작 알렉상드르 뒤마', 'The Count of Monte Cristo Alexandre Dumas', 'モンテ・クリスト伯 アレクサンドル・デュマ', 0, 1184) },   // montecristo
    { orig: 'Inferno', read: RD('신곡: 지옥편 단테 알리기에리', 'Inferno Dante Alighieri', '神曲 地獄篇 ダンテ・アリギエーリ') },   // inferno
    { orig: '날개', read: RD('날개 이상', 'Wings Yi Sang', '翼 李箱', 1) },   // nalgae
    { orig: 'The Yellow Wallpaper', read: RD('노란 벽지 샬럿 퍼킨스 길먼', 'The Yellow Wallpaper Charlotte Perkins Gilman', '黄色い壁紙 シャーロット・パーキンス・ギルマン', 0, 1952) },   // yellowwall
    { orig: 'Записки из подполья', read: RD('지하로부터의 수기 표도르 도스토옙스키', 'Notes from Underground Fyodor Dostoevsky', '地下室の手記 フョードル・ドストエフスキー') },   // underground
    { orig: 'La Parure', read: RD('목걸이 기 드 모파상', 'The Necklace Guy de Maupassant', '首飾り ギ・ド・モーパッサン') },   // necklace
    { orig: 'Hamlet', read: RD('햄릿 윌리엄 셰익스피어', 'Hamlet William Shakespeare', 'ハムレット ウィリアム・シェイクスピア') },   // hamlet
    { orig: 'Macbeth', read: RD('맥베스 윌리엄 셰익스피어', 'Macbeth William Shakespeare', 'マクベス ウィリアム・シェイクスピア') },   // macbeth
    { orig: 'The Picture of Dorian Gray', read: RD('도리언 그레이의 초상 오스카 와일드', 'The Picture of Dorian Gray Oscar Wilde', 'ドリアン・グレイの肖像 オスカー・ワイルド', 0, 174) },   // dorian
    { orig: 'Wuthering Heights', read: RD('폭풍의 언덕 에밀리 브론테', 'Wuthering Heights Emily Brontë', '嵐が丘 エミリー・ブロンテ', 0, 768) },   // wuthering
    { orig: 'Jane Eyre', read: RD('제인 에어 샬럿 브론테', 'Jane Eyre Charlotte Brontë', 'ジェイン・エア シャーロット・ブロンテ', 0, 1260) },   // janeeyre
    { orig: 'Преступление и наказание', read: RD('죄와 벌 표도르 도스토옙스키', 'Crime and Punishment Fyodor Dostoevsky', '罪と罰 フョードル・ドストエフスキー', 0, 2554) },   // crimepunish
    { orig: 'Смерть Ивана Ильича', read: RD('이반 일리치의 죽음 레프 톨스토이', 'The Death of Ivan Ilyich Leo Tolstoy', 'イワン・イリッチの死 レフ・トルストイ') },   // ivanilyich
    { orig: 'Bartleby, the Scrivener', read: RD('필경사 바틀비 허먼 멜빌', 'Bartleby, the Scrivener Herman Melville', '書記バートルビー ハーマン・メルヴィル') },   // bartleby
    { orig: 'A Christmas Carol', read: RD('크리스마스 캐럴 찰스 디킨스', 'A Christmas Carol Charles Dickens', 'クリスマス・キャロル チャールズ・ディケンズ', 0, 46) },   // carol
    { orig: 'The Fall of the House of Usher', read: RD('어셔가의 몰락 에드거 앨런 포', 'The Fall of the House of Usher Edgar Allan Poe', 'アッシャー家の崩壊 エドガー・アラン・ポー') },   // usher
    { orig: 'The Black Cat', read: RD('검은 고양이 에드거 앨런 포', 'The Black Cat Edgar Allan Poe', '黒猫 エドガー・アラン・ポー') },   // blackcat
    { orig: '羅生門', read: RD('라쇼몽 아쿠타가와 류노스케', 'Rashōmon Ryūnosuke Akutagawa', '羅生門 芥川龍之介', 1) },   // rashomon
    { orig: '운수 좋은 날', read: RD('운수 좋은 날 현진건', 'A Lucky Day Hyun Jin-geon', '運のいい日 玄鎮健', 1) },   // unsu
    { orig: 'Μήδεια', read: RD('메데이아 에우리피데스', 'Medea Euripides', 'メデイア エウリピデス') },   // medea
    { orig: 'Vingt mille lieues sous les mers', read: RD('해저 2만 리 쥘 베른', 'Twenty Thousand Leagues Under the Seas Jules Verne', '海底二万里 ジュール・ヴェルヌ') },   // twentythousand
    { orig: 'Der Process', read: RD('소송 프란츠 카프카', 'The Trial Franz Kafka', '審判 フランツ・カフカ') },   // trial
  ];
  // 표지가 아직 없는 권은 책장에서 뺀다(데이터는 남겨 두고, 표지 경로 art 가 생기면 자동으로 들어옴)
  const all = base.map((b, i) => Object.assign({ title: V[i][0], author: V[i][1], year: V[i][2], no: i + 1, bi: i }, b)).filter(v => v.art || v.play);
  let vols = all;
  /* 나라: 미국 접속이면 noUS 권(동물농장, 미국은 아직 저작권 보호)을 모든 목록에서 원래 없던 책처럼 뺀다. GitHub Pages 라 서버에서 못 막아 브라우저에서 본다(VPN 은 못 막음).
     1차 Cloudflare trace(loc=XX), 실패하면 geojs. 둘 다 실패하면 숨김. 성공한 결과만 이 탭 동안 sessionStorage 에 둔다(같은 github.io 라 게임 페이지와 같이 씀).
     시험용: ?geo=US / ?geo=KR / ?geo=fail (캐시에 안 남김) */
  const GEOK = 'wlp-geo', geoQ = (q.get('geo') || '').toUpperCase();
  const geoKnown = (() => { if (geoQ) return geoQ === 'FAIL' ? '' : geoQ; try { const c = sessionStorage.getItem(GEOK); if (c) return c; } catch (e) {} return null; })();
  const getT = (u, ms) => new Promise((ok, no) => { const ac = window.AbortController ? new AbortController() : null, t = setTimeout(() => { ac && ac.abort(); no(); }, ms);
    fetch(u, { cache: 'no-store', credentials: 'omit', signal: ac && ac.signal }).then(r => r.ok ? r.text() : Promise.reject()).then(x => { clearTimeout(t); ok(x); }, e => { clearTimeout(t); no(e); }); });
  const geoLookup = () => getT('https://1.1.1.1/cdn-cgi/trace', 1500).then(x => { const m = /^loc=([A-Z]{2})$/m.exec(x); if (!m) throw 0; return m[1]; })
    .catch(() => getT('https://get.geojs.io/v1/ip/country', 1500).then(x => { x = x.trim().toUpperCase(); if (!/^[A-Z]{2}$/.test(x)) throw 0; return x; }))
    .catch(() => '');

  /* 저자 줄 표기 규칙: 한국어·영어 = "저자, 연도 · 원제", 일본어 = 「著者　1915年　原題」(전각 공백, 숫자만인 연도엔 年). 현지 제목이 원제와 같으면 원제는 뺀다 */
  const yr = y => lang === 'ja' && /^\d+$/.test(y) ? y + '年' : y;
  const line = (v, withOrig) => { const o = withOrig && v.orig && v.orig !== v.title ? v.orig : '';
    return lang === 'ja' ? [v.author, yr(v.year), o].filter(Boolean).join('\u3000') : v.author + ', ' + v.year + (o ? ' · ' + o : ''); };
  const root = document.documentElement; root.lang = lang; root.classList.add('l-' + lang);
  root.classList.add('vc', 'bp');
  if (innerWidth < 900 && innerHeight <= 700) root.classList.add('hs');
  /* 인앱 브라우저(카카오톡 등)는 아래 바가 나왔다 들어갈 때마다 창 높이 자체가 바뀐다(vh·svh 도 같이 바뀜). 터치 기기는 처음 잰 높이를 px 로 박아 두고 화면을 그 높이로 짠다. */
  if (matchMedia('(pointer:coarse)').matches) { root.style.setProperty('--H', innerHeight + 'px'); root.classList.add('fixh'); }   // 낮은 폰 화면(인앱 브라우저 등). 처음 한 번만 정한다: 주소창이 접혀도 크기가 안 바뀌게
  let font = '"Noto Serif KR"';
  if (lang === 'ja') {
    const l = document.createElement('link'); l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=Noto+Serif+JP:wght@200;300;400&display=swap'; document.head.appendChild(l);
    font = '"Noto Serif JP"'; root.style.fontFamily = '"Noto Serif JP","Noto Serif KR",serif';
  }
  /* 찾기용: 권마다 세 언어 제목·저자와 원제를 한 줄로 */
  const keyOf = v => ['ko', 'en', 'ja'].map(l => VA[l][v.bi][0] + ' ' + VA[l][v.bi][1]).join(' ') + ' ' + v.orig;
  const WLP = window.WLP = { lang, T, vols, font, keys: vols.map(keyOf), line };

  document.title = T.series;
  const set = (sel, html) => { const e = document.querySelector(sel); if (e) e.innerHTML = html; };
  set('.h1', T.h1); set('.body', T.body);
  { const f = document.getElementById('fq'); if (f) f.setAttribute('aria-label', T.find); }
  set('.brand', lang === 'en' ? T.series : T.series + '<small>PLAYABLE CLASSICS</small>');
  const sw = ['ko', 'en', 'ja'].map(l => `<a href="?lang=${l}"${l === lang ? ' class="on" aria-current="true"' : ''}>${l.toUpperCase()}</a>`).join('');
  document.querySelectorAll('[data-t]').forEach(n => n.textContent = T[n.dataset.t] || '');
  /* 메일 주소는 누르면 복사하고 토스트로 알린다 */
  const toast = document.getElementById('toast'), mail = document.getElementById('mail'); let tt;
  const say = m => { toast.textContent = m; toast.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('on'), 2200); };
  { const c = document.getElementById('pubcta'); if (c) c.addEventListener('click', () => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: 'hub-contact-mail', title: 'hub-contact-mail', event: true }); } catch (e) {} }); }
  if (mail) mail.addEventListener('click', () => { const a = mail.textContent;
    const ok = () => say(T.copied), no = () => say(T.copyFail + a);
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(a).then(ok, no); else no();
    try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: 'hub-contact-copy', title: 'hub-contact-copy', event: true }); } catch (e) {} });
  document.querySelectorAll('.lang').forEach(n => n.innerHTML = sw);
  /* 출간 문의는 따로 둔 화면으로 (언어 유지) */
  addEventListener('click', e => { const a = e.target.closest && e.target.closest('a.ask'); if (!a) return; e.preventDefault(); location.href = 'publishers.html?lang=' + lang; });
  const gc = n => { try { window.goatcounter && window.goatcounter.count && window.goatcounter.count({ path: n, title: n, event: true }); } catch (e) {} };
  /* 목록이 들어가는 곳(목차·글자 목록·책장·찾기)은 나라가 정해진 뒤에 만든다 */
  const p2 = n => String(n).padStart(2, '0');
  function build(code) {
    const hide = code === 'US' || !code; root.classList.add('geo-wait');
    vols = hide ? all.filter(v => !v.noUS) : all; WLP.vols = vols; WLP.keys = vols.map(keyOf); WLP.geo = code || 'unknown';
    /* 첫 화면 목차: 가장 최근 세 권. 누르면 책장이 그 권으로 넘어간다 (stack.js) */
    const toc = vols.map((v, i) => [v, i]).slice(0, 3);
    set('.shelfline', toc.map(([v, i], k) => '<span role="link" tabindex="0" data-i="' + i + '">' + (k === 0 && lang === 'en' ? v.title.replace(' ', '<br>') : v.title) + '</span>').join(''));
    const sl = document.querySelector('.shelfline'); if (sl) sl.removeAttribute('aria-hidden');
    /* 글자로 된 전집 목록: 검색엔진·화면 낭독기용. WebGL 이 없으면 이 목록이 책장을 대신한다. */
    const plain = document.getElementById('plain');
    if (plain) { plain.setAttribute('aria-label', T.listLab); plain.innerHTML = '<h2>' + T.series + '</h2><p class="noglnote">' + T.nogl + '</p><ol>' + vols.map((v, i) => '<li><h3>' + v.title + '</h3><p>' + line(v, 1) + '</p>' +
      (v.play ? '<a class="go" href="' + v.play + '" data-ev="hub-play-vol' + p2(v.no) + '-plain">' + T.play + '</a><a href="' + v.read + '" target="_blank" rel="noopener" data-ev="hub-read-vol' + p2(v.no) + '-plain">' + T.read + '</a>' : '<em>' + T.soon + '</em>' + (v.read ? '<a href="' + v.read + '" target="_blank" rel="noopener" data-ev="hub-preread-vol' + p2(v.no) + '-plain">' + T.readFirst + '</a>' : '')) + '</li>').join('') + '</ol>';
 }
    return fontsOk().then(trimToc);
  }
  /* 목차는 한 줄에 들어가는 제목만 남긴다(긴 제목이 줄바꿈되거나 책 자리까지 가면 뺀다). 글꼴이 들어온 뒤에 재고, 그동안은 비워 둔다 */
  const fontsOk = () => Promise.race([(window.__fontCss || Promise.resolve()).then(() => document.fonts && document.fonts.ready), new Promise(r => setTimeout(r, 1500))]);
  const textRight = e => { const r = document.createRange(); r.selectNodeContents(e); return r.getBoundingClientRect().right; };   // 블록 글자는 상자가 아니라 글자 끝으로 잰다
  function trimToc() {
    const sl = document.querySelector('.shelfline');
    if (sl) { const lim = innerWidth >= 900 ? innerWidth * .5 : innerWidth - 12;
      [...sl.children].forEach((e, k) => { if (!k) return; const lh = parseFloat(getComputedStyle(e).lineHeight) || e.offsetHeight;
        if ((getComputedStyle(e).display === 'block' && e.offsetHeight > lh * 1.5) || textRight(e) > lim) e.remove(); }); }
    root.classList.remove('geo-wait'); if (window.__lensReprint) window.__lensReprint();
  }
  { const pl = document.getElementById('plain'); if (pl) pl.addEventListener('click', e => { const a = e.target.closest('a[data-ev]'); if (a) gc(a.dataset.ev); }); }
  if (geoKnown !== null) WLP.ready = build(geoKnown);
  else { root.classList.add('geo-wait'); WLP.ready = geoLookup().then(c => { if (c) { try { sessionStorage.setItem(GEOK, c); } catch (e) {} } return build(c); }); }
  /* 정리 시안: 첫 화면에서 바로 누르는 플레이 버튼 */
  if (all[0].play) { const b = document.querySelector('.body'), a = document.createElement('a'); a.className = 'cta'; a.href = all[0].play;
    a.innerHTML = '<b></b><span>' + { ko: all[0].title + ' ' + T.play, en: T.play + ' ' + all[0].title, ja: '『' + all[0].title + '』を' + T.play }[lang] + '</span><i>' + T.mins + '</i>';
    a.addEventListener('click', () => gc('hub-play-vol01-hero')); if (b) b.after(a); }

  /* 첫 화면 등장: 처음 들어온 한 번만. 카피가 단어 단위로 아래에서 올라오고(1초 안), 재생 버튼, 마지막에 문진이 내려앉는다. 흐림 없음 */
  { let seen = '1'; try { seen = sessionStorage.getItem('wlp-seen'); sessionStorage.setItem('wlp-seen', '1'); } catch (e) {}
    const still = matchMedia('(prefers-reduced-motion:reduce)').matches || q.get('rm') === '1';
    if (!seen && !still && scrollY < 10 && !root.classList.contains('nogl')) {
      const els = ['.h1', '.body'].map(s => document.querySelector(s)).filter(Boolean), keep = els.map(e => e.innerHTML);
      const wrap = s => s.split(/(\s+)/).map(w => /^\s*$/.test(w) ? w : '<span class="w"><span>' + w + '</span></span>').join('');
      els.forEach(e => { const full = e.textContent.replace(/\s+/g, ' ').trim(); e.innerHTML = '<span class="vh">' + full + '</span><span aria-hidden="true">' + e.innerHTML.split(/(<br\s*\/?>)/i).map(p => /^<br/i.test(p) ? p : wrap(p)).join('') + '</span>'; });
      let k = 0; document.querySelectorAll('.h1 .w>span,.body .w>span').forEach(s => { s.style.transitionDelay = (k++ * 45) + 'ms'; });
      const d = Math.min(450, k * 45); root.style.setProperty('--ed', d + 'ms'); root.style.setProperty('--el', (d + 350) + 'ms');
      root.classList.add('enter');
      requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('enter-go')));
      setTimeout(() => { els.forEach((e, i) => { e.innerHTML = keep[i]; }); root.classList.remove('enter', 'enter-go'); if (window.__lensReprint) window.__lensReprint(); }, d + 350 + 650);
    } }
})();

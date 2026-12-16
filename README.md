# 세계문학 플레이전집

읽기 전에, 십 분만 살아 보는 고전. 전집 허브 사이트(정적 페이지, GitHub Pages).

- `index.html` 한 장(스타일 포함), `js/i18n.js`(한·영·일), `js/lens.js`(문진), `js/stack.js`(책장)
- 권 추가: `js/stack.js` 의 `REAL` 에 한 줄, 표지 한 장(`img/covers/`)
- 제1권 「변신」: https://tami-u.github.io/MET_Metamorphosis_web/

## 책장 스크립트 빌드
`js/stack.js` 를 고치면 묶음 파일을 다시 만든다(Three.js 를 쓰는 부분만 담아 2.1MB → 0.56MB).

    npx esbuild js/stack.js --bundle --minify --format=esm --target=es2020 --outfile=js/stack.min.js

그리고 `index.html` 의 스크립트 주소 `?v=` 값을 올린다(캐시).

## 디자인 토큰
크기·간격은 `index.html` `<style>` 맨 위 `:root` 값만 쓴다(`publishers.html` 도 같은 값).

- 간격 다섯: `--s1`~`--s5` = 8 · 16 · 24 · 48 · 96 (더 큰 간격은 둘을 더한다)
- 글자 넷: `--t-s` · `--t-m` · `--t-l` · `--t-h` = 폰 13 · 17 · 22 · 28 / PC 15 · 20 · 28 · 44
- 누르는 것은 전부 `--hit` 44px 이상, 재생 버튼 `--play` 56px
- 새 값이 필요하면 규칙에 숫자를 적지 말고 토큰을 더한다. `!important` 로 덮어쓰지 않는다.
- 책 자리는 `js/stack.js` 가 잡고, `index.html` 의 작은 스크립트가 그 값을 `--bx` · `--ly` · `--navw` 로 넘긴다.

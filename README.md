# 세계문학 플레이전집

읽기 전에, 십 분만 살아 보는 고전. 전집 허브 사이트(정적 페이지, GitHub Pages).

- `index.html` 한 장, `css/site.css`, `js/site.js`
- 권 추가: `js/site.js` 의 `VOLS` 에 한 줄, `index.html` 의 책등(`.sp`) 하나
- 제1권 「변신」: https://tami-u.github.io/MET_Metamorphosis_web/

## 책장 스크립트 빌드
`js/stack.js` 를 고치면 묶음 파일을 다시 만든다(Three.js 를 쓰는 부분만 담아 2.1MB → 0.56MB).

    npx esbuild js/stack.js --bundle --minify --format=esm --target=es2020 --outfile=js/stack.min.js

그리고 `index.html` 의 스크립트 주소 `?v=` 값을 올린다(캐시).

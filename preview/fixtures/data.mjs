// 미리보기용 예시 데이터 (실제 글 아님)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const img = (n) => `../fixtures/img/${n}.jpg`;
const snip = (n) => fs.readFileSync(path.join(here, '../../docs/snippets', n + '.html'), 'utf8').replace(/<!--[\s\S]*?-->\n?/g, '');

const posts = [
  { t: '세븐일레븐 12월 신상 디저트, 한국인이 사기 좋은 5가지', c: '편의점/세븐일레븐', d: '2026. 12. 4.', i: 'matcha', s: '말차 몽블랑 컵부터 딸기 찹쌀떡까지. 300엔 안쪽으로 고른 이번 주 세븐일레븐 디저트.' },
  { t: '이번 주 살 만한 것 3 · 12월 첫째 주', c: '모음·랭킹', d: '2026. 12. 3.', i: 'cheese', s: '편의점, 과자, 드럭스토어 신상 중 이번 주에 사도 후회 없는 세 가지.' },
  { t: '로손 바스크 치즈케이크 리뉴얼, 1,080엔 값을 할까', c: '편의점/로손', d: '2026. 12. 3.', i: 'cheese', s: '홀 사이즈로 바뀐 로손 바스크 치즈케이크. 크기와 가격, 이전 버전과 달라진 점.' },
  { t: '산리오 캐릭터즈 겨울 가챠 라인업 정리', c: '가챠·캐릭터/가챠·굿즈', d: '2026. 12. 2.', i: 'gacha', s: '12월 둘째 주부터 순차 발매. 한 번 400엔, 6종 구성.' },
  { t: '마츠모토키요시 12월 한정 립밤, 한국 직구 되나', c: '드럭스토어', d: '2026. 12. 2.', i: 'drug', s: '매장 한정 컬러 2종. 공식 온라인몰 해외 배송 여부까지 확인했다.' },
  { t: '오사카역에서만 파는 과자 선물 6가지', c: '여행/공항·역 기념품', d: '2026. 12. 1.', i: 'osaka', s: '에키마르셰와 다이마루 지하에서 살 수 있는 오사카 한정 과자.' },
  { t: '메이지 겨울 한정 초콜릿 4종', c: '과자·간식', d: '2026. 11. 30.', i: 'choco', s: '멜티키스 신맛 두 가지와 겨울 한정 패키지.' },
  { t: '3COINS 겨울 머그컵, 1,100엔으로 사기 좋은 것', c: '잡화점', d: '2026. 11. 29.', i: 'zakka', s: '전자레인지 되는 머그와 보온 텀블러.' },
  { t: '일본 면세 5,000엔 기준, 편의점에서도 될까', c: '구매 가이드', d: '2026. 11. 28.', i: null, s: '소모품과 일반 물품 합산 규정, 편의점 면세 가능한 곳 정리.' },
  { t: '스타벅스 재팬 홀리데이 한정 음료 3종', c: '브랜드·콜라보', d: '2026. 11. 27.', i: 'matcha', s: '12월 25일까지. 사이즈별 가격과 커스텀 추천.' },
  { t: '패밀리마트 크림빵 3종 비교', c: '편의점/패밀리마트', d: '2026. 11. 26.', i: 'bread', s: '홋카이도 우유 크림빵, 말차, 초코. 178엔부터.' },
];

const link = (n) => `post-${n}.html`;
const catLink = 'category.html';

const categoryList = `<ul class="tt_category"><li class=""><a href="${'index.html'}" class="link_tit"> 분류 전체보기 <span class="c_cnt">(11)</span></a>
<ul class="category_list">
<li class=""><a href="${catLink}" class="link_item"> 모음·랭킹 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 편의점 <span class="c_cnt">(3)</span></a>
  <ul class="sub_category_list"><li class=""><a href="${catLink}" class="link_sub_item"> 세븐일레븐 <span class="c_cnt">(1)</span></a></li><li class=""><a href="${catLink}" class="link_sub_item"> 패밀리마트 <span class="c_cnt">(1)</span></a></li><li class=""><a href="${catLink}" class="link_sub_item"> 로손 <span class="c_cnt">(1)</span></a></li></ul></li>
<li class=""><a href="${catLink}" class="link_item"> 과자·간식 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 브랜드·콜라보 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 가챠·캐릭터 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 드럭스토어 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 잡화점 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 여행 <span class="c_cnt">(1)</span></a></li>
<li class=""><a href="${catLink}" class="link_item"> 구매 가이드 <span class="c_cnt">(1)</span></a></li>
</ul></li></ul>`;

const vars = {
  var_masthead_mode: 'recent', var_krw_per_100yen: '930',
  var_cat1_name: '모음·랭킹', var_cat2_name: '편의점', var_cat3_name: '과자·간식', var_cat4_name: '가챠·캐릭터',
  var_cat5_name: '드럭스토어', var_cat6_name: '잡화점', var_cat7_name: '여행', var_cat8_name: '구매 가이드', var_cat9_name: '브랜드·콜라보',
};

const simple = (d) => d.replace(/\. /g, '.').replace(/\.$/, '').replace(/\.(\d)(?=\.|$)/g, '.0$1');

export const globals = {
  v: {
    ...vars,
    page_title: 'JAPAN-LOG', title: 'JAPAN-LOG', desc: '일본에 새로 나온 것, 한국에서 살 수 있게 정리합니다.',
    blog_link: 'index.html', category_list: categoryList,
    count_today: '128', count_yesterday: '342', count_total: '12,804',
    search_name: 'search', search_text: '', search_onclick_submit: '',
  },
  g: {
    t3: true, sidebar: true, sidebar_element: true, search: true,
    rctps_rep: posts.slice(0, 5).map((p, n) => ({ rctps_rep_link: link(n), rctps_rep_title: p.t, rctps_rep_simple_date: simple(p.d) })),
    rctps_popular_rep: [2, 0, 5, 3, 6].map((n) => ({ rctps_rep_link: link(n), rctps_rep_title: posts[n].t })),
  },
};

const card = (p, n) => ({
  v: {
    article_rep_link: link(n), article_rep_title: p.t, article_rep_category: p.c, article_rep_category_link: catLink,
    article_rep_simple_date: p.d, article_rep_date: p.d + ' 09:30', article_rep_summary: p.s,
    article_rep_thumbnail_url: p.i ? img(p.i) : '',
  },
  g: { index_article_rep: true, permalink_article_rep: false, article_rep_thumbnail: !!p.i },
});

const coverItem = (p, n) => ({
  v: {
    cover_item_title: p.t, cover_item_summary: p.s, cover_item_url: link(n), cover_item_thumbnail: p.i ? img(p.i) : '',
    cover_item_category: p.c, cover_item_category_url: catLink, cover_item_simple_date: simple(p.d),
  },
  g: { cover_item_thumbnail: !!p.i, cover_item_article_info: true, cover_item_not_article_info: false },
});

const pick = (t, n) => ({ v: { cover_item_title: t, cover_item_url: link(n) }, g: { cover_item_article_info: false, cover_item_not_article_info: true, cover_item_thumbnail: false } });

const postBody = (endDate) => `
${snip('meta')}
${snip('buy-card').replace('2026-12-23', endDate)}
<p>12월 첫째 주 세븐일레븐 디저트 신상은 일곱 개다. 그중 말차, 딸기, 밤처럼 일본 겨울 재료를 쓴 다섯 개를 골랐다. 가격은 모두 세금 포함, 본토 기준이다.</p>
<h2>1. 말차 몽블랑 컵</h2>
<figure class="imageblock alignCenter"><span><img src="${img('matcha')}" alt="말차 몽블랑 컵"></span><figcaption>세븐일레븐 공식 상품 이미지</figcaption></figure>
<p>교토 우지 말차 크림을 두 겹으로 올렸다. 컵 디저트라 호텔에 들고 가기 좋다. 가격은 <span class="jl-yen">298엔</span>.</p>
<h3>어디서 살 수 있나</h3>
<p>전국 세븐일레븐에서 12월 3일부터 판다. 오키나와 일부 매장은 제외다.</p>
<h2>2. 가격 한눈에 보기</h2>
<table data-ke-style="style12"><thead><tr><th>상품</th><th>가격</th><th>판매 기간</th></tr></thead><tbody>
<tr><td>말차 몽블랑 컵</td><td>298엔</td><td>12.03 – 12.23</td></tr>
<tr><td>딸기 찹쌀떡</td><td>198엔</td><td>12.03 – 12.16</td></tr>
<tr><td>밤 크림 롤</td><td>268엔</td><td>12.10 –</td></tr></tbody></table>
<blockquote data-ke-style="style1">신상은 화요일에 바뀐다. 주말에 가면 인기 상품은 품절일 때가 많다.</blockquote>
${snip('top3')}
${snip('city')}
`;

const post = (endDate) => ({
  v: { body_id: 'tt-body-page', page_title: posts[0].t + ' :: JAPAN-LOG' },
  g: {
    article_rep: [{
      v: { ...card(posts[0], 0).v, article_rep_desc: postBody(endDate),
        tag_label_rep: '<a href="#" rel="tag">세븐일레븐</a>, <a href="#" rel="tag">편의점 디저트</a>, <a href="#" rel="tag">말차</a>',
        article_prev_link: link(2), article_prev_title: posts[2].t, article_next_link: link(10), article_next_title: posts[10].t,
        comment_group: '' },
      g: {
        index_article_rep: false, permalink_article_rep: true, tag_label: true, ad_div: false,
        article_related: true,
        article_related_rep: [2, 10, 1].map((n) => ({
          v: { article_related_rep_link: link(n), article_related_rep_title: posts[n].t, article_related_rep_date: simple(posts[n].d), article_related_rep_thumbnail_link: img(posts[n].i), article_related_rep_type: 'thumb_type' },
          g: { article_related_rep_thumbnail: true },
        })),
        article_prev: true, article_next: true,
      },
    }],
  },
});

export const pages = {
  'home.html': {
    v: { body_id: 'tt-body-index' },
    g: {
      cover_group: true,
      cover_rep: [
        { v: { __cover: 'cover-story' }, g: { cover_item: [coverItem(posts[0], 0)] } },
        { v: { __cover: 'pick3', cover_title: '이번 주 살 만한 것' }, g: { cover_item: [pick('말차 몽블랑 컵 · 298엔', 0), pick('로손 바스크 치즈케이크 · 1,080엔', 2), pick('마츠모토키요시 한정 립밤 · 770엔', 4)] } },
        { v: { __cover: 'section', cover_title: '편의점', cover_url: catLink }, g: { cover_url: true, cover_item: [0, 2, 10, 1].map((n) => coverItem(posts[n], n)) } },
        { v: { __cover: 'section', cover_title: '가챠·캐릭터', cover_url: catLink }, g: { cover_url: true, cover_item: [3, 5, 6, 7].map((n) => coverItem(posts[n], n)) } },
        { v: { __cover: 'latest', cover_title: '최신 글', cover_url: 'index.html' }, g: { cover_url: true, cover_item: posts.slice(0, 8).map(coverItem) } },
      ],
    },
  },
  'home-nocover.html': {
    v: { body_id: 'tt-body-index' },
    g: { article_rep: posts.slice(0, 7).map(card), paging: true, paging_rep: [1, 2, 3].map((n) => ({ paging_rep_link: 'href="#"', paging_rep_link_num: n === 1 ? '<span class="selected">1</span>' : `<span>${n}</span>` })) },
  },
  'post.html': post('2026-12-23'),
  'post-ended.html': post('2026-11-30'),
  'category.html': {
    v: { body_id: 'tt-body-category', list_conform: '편의점', list_count: '3', no_more_prev: 'no-more-prev' },
    g: { list: true, list_empty: false, article_rep: [0, 2, 10].map((n) => card(posts[n], n)), paging: true, paging_rep: [{ paging_rep_link: 'href="#"', paging_rep_link_num: '<span class="selected">1</span>' }] },
  },
};

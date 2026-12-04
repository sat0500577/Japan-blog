/*
 * JAPAN-LOG skin script
 * 하는 일: 카테고리 색 연결, 일본어 라벨, 제호 날짜, "약 ○○원" 계산, [판매 종료] 표시, 허브 링크.
 * 원칙: 외부 입력(카테고리 이름, 옵션 값, 본문 글자)은 textContent로만 넣는다. innerHTML 사용 안 함.
 * 이 파일이 실패해도 글·가격·라벨은 기본 먹색으로 그대로 보인다.
 */
(function () {
  'use strict';

  var JA = ['', '今週', 'コンビニ', 'お菓子', 'ガチャ', 'ドラッグ', '雑貨', '旅', '買い方', 'ブランド'];
  var SLOTS = 9;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function norm(s) { return String(s || '').replace(/\s+/g, '').toLowerCase(); }
  /* 티스토리가 치환하지 못한 값("[##_..._##]")은 빈 값으로 본다 */
  function clean(s) { s = String(s || ''); return /\[##_[a-z0-9_]+_##\]/.test(s) ? '' : s; }

  var cfgEl = $('#jl-config');
  var cfg = cfgEl ? cfgEl.dataset : {};
  var names = [];
  var hubs = [];
  for (var i = 1; i <= SLOTS; i++) {
    names[i] = norm(clean(cfg['c' + i]));
    hubs[i] = clean(cfg['h' + i]);
  }

  /* "편의점/로손" -> { top: "편의점", sub: "로손", slot: 2 } */
  function parseCat(raw) {
    var text = clean(raw).trim();
    var parts = text.split('/');
    var top = (parts[0] || '').trim();
    var sub = parts.slice(1).join('/').trim();
    var key = norm(top);
    var slot = 0;
    for (var j = 1; j <= SLOTS; j++) {
      if (names[j] && names[j] === key) { slot = j; break; }
    }
    return { top: top, sub: sub, slot: slot };
  }

  function safeUrl(value) {
    try {
      var u = new URL(value, location.href);
      return (u.protocol === 'https:' || u.protocol === 'http:') ? u.href : '';
    } catch (e) { return ''; }
  }

  /* 라벨: 색 네모 + 이름 (+ 하위) + 작은 일본어 */
  function decorateLabel(lab, info, withSub) {
    if (!lab || lab.dataset.jlDone || !info.top) return;
    lab.dataset.jlDone = '1';
    lab.textContent = '';
    lab.appendChild(el('span', 'jl-lab-name', info.top));
    if (info.slot && JA[info.slot]) {
      var ja = el('span', 'jl-ja', JA[info.slot]);
      ja.lang = 'ja';
      lab.appendChild(ja);
    }
    if (withSub && info.sub) lab.appendChild(el('span', 'jl-lab-sub', info.sub));
  }

  /* 1. 카테고리 색과 라벨 */
  $$('[data-cat]').forEach(function (box) {
    var info = parseCat(box.getAttribute('data-cat'));
    if (!info.top) { box.removeAttribute('data-cat'); return; }
    if (info.slot) box.setAttribute('data-pillar', 'c' + info.slot);
    var lab = box.classList.contains('jl-lab') ? box : $('.jl-lab', box);
    decorateLabel(lab, info, box.classList.contains('jl-article'));
  });

  /* 2. 메뉴와 푸터의 카테고리 목록 */
  $$('.tt_category a').forEach(function (a) {
    var cnt = $('.c_cnt', a);
    var label = a.cloneNode(true);
    $$('.c_cnt, img', label).forEach(function (n) { n.remove(); });
    var text = label.textContent.trim();
    if (a.classList.contains('link_tit')) {
      a.textContent = '';
      a.appendChild(el('span', 'jl-nav-name', '전체'));
      return;
    }
    var info = parseCat(text);
    a.textContent = '';
    a.appendChild(el('span', 'jl-nav-name', text));
    if (info.slot && a.classList.contains('link_item')) {
      a.setAttribute('data-pillar', 'c' + info.slot);
      var ja = el('span', 'jl-ja', JA[info.slot]);
      ja.lang = 'ja';
      a.appendChild(ja);
    }
    if (cnt) a.appendChild(cnt);
    try {
      if (decodeURI(new URL(a.href).pathname) === decodeURI(location.pathname)) a.setAttribute('aria-current', 'page');
    } catch (e) { /* ignore */ }
  });

  /* 3. 제호 날짜 */
  var issue = $('[data-jl-issue]');
  if (issue) {
    var now = new Date();
    if (cfg.mode === 'weekly') {
      var nth = ['첫째', '둘째', '셋째', '넷째', '다섯째'][Math.ceil(now.getDate() / 7) - 1];
      issue.textContent = now.getFullYear() + '년 ' + (now.getMonth() + 1) + '월 ' + nth + ' 주';
    } else {
      var first = $('[data-jl-update]');
      var m = first && /(\d{4})\D+(\d{1,2})\D+(\d{1,2})/.exec(first.getAttribute('data-jl-update'));
      if (m) {
        issue.textContent = '최근 업데이트 ' + ('0' + m[2]).slice(-2) + '.' + ('0' + m[3]).slice(-2);
      } else {
        issue.remove();
      }
    }
  }

  /* 4. 엔 -> "약 ○○원" */
  var rate = parseFloat(String(cfg.rate || '').replace(/[^\d.]/g, ''));
  /* 엔 가격 찾기: "1,200엔"·"1,200円"·"¥1,200"·"1,200 JPY"만 가격으로 본다 ("3개", "8%"는 무시).
     표시 없이 숫자만 적힌 경우("1,200")도 가격으로 본다. */
  function yenOf(text) {
    var t = String(text);
    var m = /([\d,]+(?:\.\d+)?)\s*(?:엔|円|JPY)/.exec(t) || /[¥￥]\s*([\d,]+(?:\.\d+)?)/.exec(t);
    if (!m) m = /^\s*([\d,]+(?:\.\d+)?)\s*$/.exec(t);
    return m ? parseFloat(m[1].replace(/,/g, '')) : NaN;
  }
  function won(yen) { return Math.round(yen * rate / 100 / 10) * 10; }
  if (rate > 0) {
    $$('.jl-yen').forEach(function (y) {
      if (y.nextElementSibling && y.nextElementSibling.classList.contains('jl-krw')) return;
      var yen = yenOf(y.textContent);
      if (!(yen > 0)) return;
      var k = el('span', 'jl-krw', '약 ' + won(yen).toLocaleString('ko-KR') + '원');
      y.insertAdjacentText('afterend', ' ');
      y.parentNode.insertBefore(k, y.nextSibling.nextSibling);
    });
  }

  /* 5. 홈 "살 만한 것" 제목의 가격 분리: "상품명 · 298엔" */
  $$('[data-jl-price-title]').forEach(function (a) {
    var t = a.textContent.trim();
    var m = /^(.*\S)\s*[·|\-–]\s*([\d,]+\s*(?:엔|円)|[¥￥]\s*[\d,]+)$/.exec(t);
    a.textContent = '';
    a.appendChild(el('span', 'jl-rank-name', m ? m[1] : t));
    if (m) a.appendChild(el('span', 'jl-rank-price', m[2].replace(/\s+/g, '')));
  });

  /* 6. 판매·행사 종료 표시 (화면 표시만, 실제 제목은 그대로) */
  var article = $('.jl-article');
  if (article) {
    var today = new Date();
    var todayKey = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
    $$('.jl-buy', article).forEach(function (card, idx) {
      var end = $('.jl-end[datetime], time.jl-end', card);
      if (!end) return;
      var d = /(\d{4})-(\d{2})-(\d{2})/.exec(end.getAttribute('datetime') || '');
      if (!d) return;
      var endKey = +d[1] * 10000 + +d[2] * 100 + +d[3];
      if (todayKey <= endKey) return;
      var isEvent = card.classList.contains('is-event');
      card.classList.add('is-ended');
      var stamp = el('span', 'jl-stamp', isEvent ? '행사 종료' : '판매 종료');
      card.insertBefore(stamp, card.firstChild);
      var h1 = $('.jl-title', article);
      if (idx === 0 && h1 && !$('.jl-ended', h1)) {
        h1.insertBefore(el('span', 'jl-ended', isEvent ? '[행사 종료] ' : '[판매 종료] '), h1.firstChild);
      }
    });

    /* 7. 카테고리 허브 글 주소 (스킨 옵션) */
    var hub = $('[data-jl-hub]', article);
    var hubName = hub && $('.jl-hub-name', hub);
    if (hubName) hubName.textContent = parseCat(article.getAttribute('data-cat') || hubName.textContent).top || hubName.textContent;
    var slot = parseInt(String(article.getAttribute('data-pillar') || '').slice(1), 10);
    if (hub && slot && hubs[slot]) {
      var url = safeUrl(hubs[slot]);
      if (url) {
        hub.href = url;
        var k = $('.jl-hub-k', hub);
        if (k) k.textContent = '한눈에 정리한 목록';
      }
    }
  }

  /* 8. 목록 머리: 어떤 목록인지 */
  var kind = $('.jl-list-kind');
  if (kind) {
    var id = document.body.id;
    var label = { 'tt-body-category': '카테고리', 'tt-body-tag': '태그', 'tt-body-search': '검색 결과', 'tt-body-archive': '보관함' }[id];
    if (label) kind.textContent = label; else kind.remove();
    if (id !== 'tt-body-category') {
      var head = $('.jl-list-head');
      if (head) head.removeAttribute('data-pillar');
    }
  }
})();

// 글 화면 다듬기. 원고는 그대로 두고 보이는 모양만 바꾼다. 스크립트가 안 돌면 예전 모양(다 펼쳐짐) 그대로.
(function () {
  var c = document.querySelector(".post-content"); if (!c) return;
  // 출처 목록 접기(2026-11-25 사용자: "궁금한 사람만 볼 텐데 있으면 글만 어려워 보여"). 기준일 안내(blockquote)는 그대로 보임
  c.querySelectorAll("h2").forEach(function (h) {
    if (h.textContent.trim() !== "출처") return;
    var ls = [], n = 0;
    for (var e = h.nextElementSibling; e && !/^(H2|BLOCKQUOTE|HR)$/.test(e.tagName); e = e.nextElementSibling)
      if (e.tagName === "UL" || e.tagName === "OL") { ls.push(e); n += e.children.length; }
    if (!ls.length) return;
    var sp = document.createElement("span"); sp.className = "src-fold-btn"; h.appendChild(sp);
    h.classList.add("src-fold"); h.setAttribute("role", "button"); h.tabIndex = 0;
    var set = function (open) { ls.forEach(function (l) { l.hidden = !open; }); h.setAttribute("aria-expanded", open); sp.textContent = n + "개 · " + (open ? "접기 ▴" : "펼치기 ▾"); };
    var hit = function () { return decodeURIComponent(location.hash.slice(1)) === h.id; };
    set(hit()); // 목차에서 "출처"를 눌러 들어오면 펼친 채로
    var t = function () { set(h.getAttribute("aria-expanded") !== "true"); };
    h.addEventListener("click", t);
    h.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); t(); } });
    window.addEventListener("hashchange", function () { if (hit()) set(true); });
  });
})();
// 본문 캡처를 누르면 크게 보기(2026-12-14 사용자: 휴대폰에서 캡처 글자가 작음). 다시 누르거나 Esc로 닫음
(function () {
  var c = document.querySelector(".post-content"); if (!c) return;
  var box = document.createElement("div"); box.className = "img-zoom"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-label", "이미지 크게 보기");
  box.innerHTML = '<img alt=""><p>누르면 닫혀요</p>'; document.body.appendChild(box);
  var big = box.querySelector("img"), tip = box.querySelector("p");
  var close = function () { box.hidden = true; document.body.style.overflow = ""; };
  box.addEventListener("click", close);
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && !box.hidden) close(); });
  c.querySelectorAll("img").forEach(function (im) {
    if (im.closest("a")) return; // 링크 걸린 그림은 링크 그대로
    im.classList.add("zoomable"); im.tabIndex = 0;
    var open = function () {
      big.src = im.currentSrc || im.src; big.alt = im.alt;
      // 휴대폰: 화면 폭에 맞추면 그대로라 원본 크기(최대 화면 2배)로 키우고 옆으로 밀어 보게
      var w = window.innerWidth < 700 ? Math.min(im.naturalWidth, window.innerWidth * 2) : 0;
      box.classList.toggle("wide", w > window.innerWidth); big.style.width = w > window.innerWidth ? w + "px" : "";
      tip.textContent = box.classList.contains("wide") ? "옆으로 밀어 보세요 · 누르면 닫혀요" : "누르면 닫혀요";
      box.hidden = false; box.scrollLeft = 0; document.body.style.overflow = "hidden"; };
    im.addEventListener("click", open);
    im.addEventListener("keydown", function (ev) { if (ev.key === "Enter") { ev.preventDefault(); open(); } });
  });
})();
// 체크리스트 글(머리말 checklist: true): ①~⑩로 시작하는 소제목마다 "했어요" 체크 + 한눈에 보기 표에 진행 표시.
// 저장하지 않는다(새로고침하면 지워짐) — "입력값은 저장되지 않아요" 원칙과 같게
(function () {
  var c = document.querySelector(".post-content[data-checklist]"); if (!c) return;
  var NUM = "①②③④⑤⑥⑦⑧⑨⑩", steps = [];
  c.querySelectorAll("h2").forEach(function (h) {
    var n = NUM.indexOf(h.textContent.trim().charAt(0)); if (n < 0) return;
    var b = document.createElement("button"); b.type = "button"; b.className = "ck-btn";
    h.classList.add("ck-step"); h.appendChild(b); steps.push({ n: n, h: h, b: b, done: false });
  });
  if (!steps.length) return;
  var rows = [];
  c.querySelectorAll("table tr").forEach(function (tr) { var n = NUM.indexOf((tr.textContent.match(/[①-⑩]/) || [""])[0]); if (n >= 0) rows[n] = tr; });
  var bar = document.createElement("div"); bar.className = "ck-progress"; bar.setAttribute("aria-live", "polite");
  var t = (rows.length ? rows[rows.length - 1] : steps[0].h).closest("table") || steps[0].h;
  t.parentNode.insertBefore(bar, t.nextSibling);
  var draw = function () {
    var k = 0;
    steps.forEach(function (s) {
      if (s.done) k++;
      s.b.textContent = s.done ? "✔ 했어요" : "☐ 했으면 체크";
      s.b.setAttribute("aria-pressed", s.done); s.h.classList.toggle("is-done", s.done);
      if (rows[s.n]) rows[s.n].classList.toggle("is-done", s.done);
    });
    bar.innerHTML = '<b>' + k + ' / ' + steps.length + '</b> 했어요<span><i style="width:' + (k / steps.length * 100) + '%"></i></span><small>체크는 이 화면에서만 보이고 저장되지 않아요</small>';
  };
  steps.forEach(function (s) { s.b.addEventListener("click", function () { s.done = !s.done; draw(); }); });
  draw();
})();
// 용어 풀이(_data/glossary.yml): 본문에서 용어가 처음 나올 때 점선 밑줄, 누르면 뜻. 제목·링크·표·인용·코드 안은 건드리지 않음
(function () {
  var c = document.querySelector(".post-content"), el = document.getElementById("glossary-data"); if (!c || !el) return;
  var list = [];
  try { var topic = c.getAttribute("data-topic"); JSON.parse(el.textContent).forEach(function (g) { if (g.topics && g.topics.indexOf(topic) < 0) return; g.terms.forEach(function (t) { [t.term].concat(t.also || []).forEach(function (w) { list.push({ w: w, t: t }); }); }); }); } catch (e) { return; }
  list.sort(function (a, b) { return b.w.length - a.w.length; }); // 긴 말 먼저(공통매입세액 → 매입세액)
  var seen = {}, SKIP = "H1,H2,H3,H4,A,TABLE,BLOCKQUOTE,CODE,PRE,BUTTON,FIGURE,.toc-box,.glossary-term,.mistake-box";
  var walk = function () {
    var tw = document.createTreeWalker(c, NodeFilter.SHOW_TEXT, { acceptNode: function (n) { return n.parentElement.closest(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT; } });
    var nodes = []; while (tw.nextNode()) nodes.push(tw.currentNode); return nodes;
  };
  list.forEach(function (it) {
    if (seen[it.t.term]) return;
    var nodes = walk();
    for (var i = 0; i < nodes.length; i++) {
      var p = nodes[i].nodeValue.indexOf(it.w); if (p < 0) continue;
      var r = nodes[i].splitText(p); r.splitText(it.w.length);
      var b = document.createElement("button"); b.type = "button"; b.className = "glossary-term"; b.textContent = it.w; b.dataset.term = it.t.term;
      r.parentNode.replaceChild(b, r); seen[it.t.term] = it.t; return;
    }
  });
  var tip = document.createElement("div"); tip.className = "glossary-tip"; tip.hidden = true; tip.setAttribute("role", "tooltip"); document.body.appendChild(tip);
  var cur = null, close = function () { tip.hidden = true; cur = null; };
  document.addEventListener("click", function (ev) {
    var b = ev.target.closest(".glossary-term");
    if (!b) { if (!ev.target.closest(".glossary-tip")) close(); return; }
    if (cur === b) return close();
    var t = seen[b.dataset.term]; cur = b;
    tip.innerHTML = '<b></b><p></p><div class="g-ex"><span>가상 예시</span><p></p></div><small></small><a>용어 풀이 전체 보기 ›</a>';
    tip.querySelector("b").textContent = t.term; tip.querySelector("p").textContent = t.def; tip.querySelector("small").textContent = "근거: " + t.law;
    var ex = tip.querySelector(".g-ex"); if (t.ex) ex.querySelector("p").textContent = t.ex; else ex.remove();
    tip.querySelector("a").href = "/glossary/#" + encodeURIComponent(t.term);
    tip.hidden = false;
    var r = b.getBoundingClientRect(), w = Math.min(320, window.innerWidth - 24);
    tip.style.width = w + "px";
    tip.style.left = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - w - 12)) + "px";
    tip.style.top = (r.bottom + window.scrollY + 8) + "px";
  });
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape") close(); });
})();

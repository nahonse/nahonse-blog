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

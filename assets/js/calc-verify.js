// 계산기 검산 공개(2026-12-14): 페이지를 열 때마다 TESTS를 다시 계산해 제목 아래 한 줄 + 접힌 검산 표로 보여 준다.
// rows: [[이름, 계산값, 기대값]], neg: 음수일 때 붙일 말(예: "환급"). 주소 끝 ?test면 표를 펼치고, 자동 검사는 #calc-test-summary 글자를 본다.
window.calcVerify = function (rows, neg) {
  var fails = rows.filter(function (r) { return r[1] !== r[2]; }).length, n = rows.length;
  var won = function (v) { return v === "out" ? "계산 범위 밖" : (v < 0 ? Math.abs(v).toLocaleString("ko-KR") + "원" + (neg ? " " + neg : "") : v.toLocaleString("ko-KR") + "원"); };
  var foot = document.querySelector(".calc-info-foot"), m = foot && foot.textContent.match(/법령 확인일 (\d{4})-(\d{2})-(\d{2})/);
  var line = document.createElement("p"); line.className = "calc-verify" + (fails ? " is-fail" : "");
  line.innerHTML = fails ? "검산 예시 " + n + "건 중 " + fails + "건이 맞지 않아요. 고치는 중이니 결과를 참고만 하세요"
    : '<span aria-hidden="true">✔</span><b>검산 예시 ' + n + '건 모두 통과</b><span>이 화면을 열 때마다 다시 계산해 확인해요</span>' + (m ? "<span>법령 확인 " + m[1] + "." + (+m[2]) + "." + (+m[3]) + "</span>" : "") + '<a href="#calc-test">검산 예시 보기</a>';
  var lead = document.querySelector(".calc-lead"); lead.parentNode.insertBefore(line, lead.nextSibling);
  var box = document.getElementById("calc-test"); box.hidden = false;
  box.innerHTML = '<details class="calc-verify-box"' + (/[?&]test\b/.test(location.search) ? " open" : "") + '><summary>검산 예시 ' + n + '건 펼쳐 보기 (경계값·0원 포함)</summary><table><thead><tr><th>예시</th><th>기대 결과</th><th>확인</th></tr></thead><tbody>'
    + rows.map(function (r) { var ok = r[1] === r[2]; return "<tr" + (ok ? "" : ' class="fail"') + "><td>" + r[0] + "</td><td>" + won(r[2]) + "</td><td>" + (ok ? "✔ 같음" : "✗ 계산 " + won(r[1])) + "</td></tr>"; }).join("")
    + '</tbody></table><p>기대 결과는 법 조문대로 미리 계산해 둔 값이에요. 계산기가 같은 값을 내는지 이 화면에서 바로 비교해요.</p><p id="calc-test-summary" hidden>' + (fails ? "TEST FAIL " + fails : "TEST PASS " + n) + "</p></details>";
};

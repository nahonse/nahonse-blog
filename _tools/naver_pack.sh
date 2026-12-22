#!/usr/bin/env bash
# 네이버 블로그 붙여넣기 묶음 만들기 (2026-11-07 사용자 확정 방식)
# 사용법: bash _tools/naver_pack.sh <출력 폴더> <슬러그> <폴더 이름> [<슬러그> <폴더 이름> ...]
#   예) bash _tools/naver_pack.sh "$HOME/Desktop/나혼세네이버_1118-1127" hometax-e-tax-invoice 11-18_전자세금계산서
# 만드는 것: <출력 폴더>/<폴더 이름>/한번에복사.html (제목·태그 복사 버튼 + 사진·본문 한 번에 복사)
#           사진은 사이트에 올라간 인스타 카드($SITE/assets/insta/<슬러그>/n.png)를 쓰므로 먼저 push해 둔다.
# 원고: _naver/<슬러그>/post.txt ([제목] [본문] [태그], 본문 속 [사진 n])
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SITE="https://nahonse.kr"  # 사진을 불러올 사이트 주소 (NAVER_BLOG.md 참고)
OUT="$1"; shift
while [ $# -ge 2 ]; do
  s="$1"; name="$2"; shift 2
  src="$ROOT/_naver/$s/post.txt"; [ -s "$src" ] || { echo "원고 없음: $src" >&2; exit 1; }
  d="$OUT/$name"; mkdir -p "$d"
  # 붙여넣은 사진은 링크 사진이라 네이버 대표 사진이 될 수 없다(11-16 확인). 첫 장은 파일로 올린다.
  cp "$ROOT/assets/insta/$s/1.png" "$d/대표사진.png"
  title=$(awk '/^\[제목\]/{getline; print; exit}' "$src")
  tags=$(awk '/^\[태그\]/{getline; print; exit}' "$src")
  cat=$(awk '/^\[카테고리\]/{getline; print; exit}' "$src")
  catline=""; [ -n "$cat" ] && catline="<p><b>0. 카테고리</b> <b style=\"color:#c2410c\">$cat</b> (발행 설정에서 선택)</p>"
  body=$(awk '/^\[본문\]/{f=1;next} /^\[(카테고리|태그)\]/{f=0} f' "$src" | sed -E 's/&/\&amp;/g; s/</\&lt;/g; t x; :x; s#^\[사진 1\]$#@@REP@@#; t;s#^\[사진 ([0-9]+)\]$#<p><img src="'"$SITE"'/assets/insta/'"$s"'/\1.png" width="540"></p>#; t; s#^$#<p>\&nbsp;</p>#; t; s#^(■.*)$#<p><span style="font-size:19px"><b style="color:\#5b34b8">\1</b></span></p>#; t; s#\*\*([^*]+)\*\*#<b style="color:\#c0392b;background-color:\#fff3b0">\1</b>#g; s#(https?://[^ <]+)#<a href="\1">\1</a>#g; s#^(.*)$#<p><span style="font-size:16px">\1</span></p>#')  # 12-22 사용자: 글씨 키움(본문 16px·■ 소제목 19px 보라 굵게), **문장** = 빨간 굵은 글씨+노란 바탕 강조, 주소는 눌리는 링크로(유입 목적). "t x; :x"는 &·< 치환이 뒤의 t를 잘못 건너뛰게 하는 것을 막음
  # 첫 장은 사진 파일을 본문에 직접 담는다(data URI). 주소 사진과 달리 네이버가 파일로 받아 대표 사진이 될 수 있다.
  # shortcut: 11-16 기준 네이버에서 아직 시험 전, 안 되면 대표사진.png를 직접 올리는 안내(4번)로 처리
  body="${body/@@REP@@/<p><img src=\"data:image/png;base64,$(base64 -w0 "$d/대표사진.png")\" width=\"540\"></p>}"
  # 점선 테두리는 복사 영역(#copy) 바깥 .frame에 둔다. 안에 두면 네이버 본문에 테두리가 같이 붙는다(11-07 확인).
  cat > "$d/한번에복사.html" <<EOF
<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>$name</title>
<style>body{font-family:"Malgun Gothic",sans-serif;max-width:640px;margin:20px auto;padding:0 16px;line-height:1.7}
.guide{background:#fff4e0;border:1px solid #f0c36d;padding:10px 14px;border-radius:8px;font-size:14px}
.frame{border:2px dashed #1a6fd1;padding:12px;margin-top:12px}</style></head><body>
<div class="guide">$catline<p><b>1. 제목</b> <button onclick="navigator.clipboard.writeText(document.getElementById('t').innerText);this.innerText='복사됨'">제목 복사</button><br><span id="t">$title</span></p><p><b>2. 태그</b> <button onclick="navigator.clipboard.writeText(document.getElementById('g').innerText.replace(/, /g,' '));this.innerText='복사됨'">태그 복사</button><br><span id="g">$tags</span></p><b>3. 본문</b> 파란 점선 상자 안을 클릭(전체 선택) → Ctrl+C → 네이버 본문에 Ctrl+V<p><b>4. 대표 사진</b> 붙여넣은 첫 사진에 <b>대표</b> 표시가 있는지 확인(없으면 사진을 눌러 대표 지정). 첫 사진이 안 보이거나 대표 지정이 안 되면 첫 사진을 지우고 사진 버튼으로 이 폴더의 대표사진.png 올리기</p></div>
<div class="frame"><div id="copy" onclick="var r=document.createRange();r.selectNodeContents(this);var s=getSelection();s.removeAllRanges();s.addRange(r);">
$body
</div></div></body></html>
EOF
  echo "만듦: $d/한번에복사.html (사진 $(grep -c '<img' "$d/한번에복사.html")장)"
done

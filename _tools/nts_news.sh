#!/usr/bin/env bash
# 국세청 보도자료 새 글 확인(공식 API 없음 → 목록 페이지를 읽음). 매일 점검 때 실행.
#   bash _tools/nts_news.sh        새 글만 보여 주고 '본 것'으로 기록
#   bash _tools/nts_news.sh all    목록 첫 쪽 전체(기록은 그대로)
# 본 글 번호는 저장소 밖 ~/.tax-blog/nts_news_seen.txt 에 둔다.
# shortcut: 목록 첫 쪽(10건)만 봄, 며칠 건너뛰어 10건 넘게 쌓이면 'all'로 누리집에서 직접 확인
set -euo pipefail
URL="https://www.nts.go.kr/nts/na/ntt/selectNttList.do?mi=2201&bbsId=1028"
SEEN="$HOME/.tax-blog/nts_news_seen.txt"; touch "$SEEN"
rows=$(curl -s -A "Mozilla/5.0" "$URL" | tr '\n' ' ' | sed 's#<tr>#\n<tr>#g' |
  sed -nE 's#.*data-id="([0-9]+)" title="([^"]*)".*data-table="date">[[:space:]]*([0-9]{4}\.[0-9]{2}\.[0-9]{2}\.).*#\1\t\3\t\2#p')
[ -z "$rows" ] && { echo "목록을 읽지 못했어요(누리집 구조가 바뀌었을 수 있음): $URL"; exit 1; }
new=0
while IFS=$'\t' read -r id date title; do
  if [ "${1:-}" = all ] || ! grep -qx "$id" "$SEEN"; then
    echo "$date $title"; echo "  https://www.nts.go.kr/nts/na/ntt/selectNttInfo.do?mi=2201&bbsId=1028&nttSn=$id"; new=1
  fi
  [ "${1:-}" = all ] || grep -qx "$id" "$SEEN" || echo "$id" >> "$SEEN"
done <<< "$rows"
[ $new = 0 ] && echo "새 보도자료 없음"
exit 0

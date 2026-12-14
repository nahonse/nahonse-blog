---
layout: page
title: 용어 풀이
permalink: /glossary/
description: 부가세·종합소득세 글에 나오는 세무 용어를 쉬운 말로 풀었어요. 근거 법 조문을 함께 적었어요.
---

글에 나오는 세무 용어를 쉬운 말로 풀었어요. 글 본문에서 **점선 밑줄** 친 말을 누르면 같은 뜻풀이가 떠요.

{% for g in site.data.glossary %}
<h2>{{ g.group }}</h2>
<dl class="glossary-list">
{%- for t in g.terms %}
  <dt id="{{ t.term }}">{{ t.term }}</dt>
  <dd>{{ t.def }}{% if t.ex %}<span class="g-ex"><span>가상 예시</span>{{ t.ex }}</span>{% endif %}<small>근거: {{ t.law }}</small></dd>
{%- endfor %}
</dl>
{% endfor %}

> 2026년 12월 14일 기준으로 줄여 쓴 뜻풀이예요. 요건·예외는 각 글과 법 조문에서 확인하고, 개별 상황은 국세상담센터(126)에 문의하세요. 세무사가 아닌 개인이 공식 자료를 정리한 정보예요.

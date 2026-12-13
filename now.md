---
layout: page
title: Now
permalink: /now/
updated: 2026-12-13
---
{%- assign any = false -%}
<ul class="now-list">
{%- for h in site.data.hobbies -%}
  {%- if h.now != "" and h.now -%}
  {%- assign any = true %}
  <li><span class="now-verb">{{ h.verb }}</span> — {{ h.now }}</li>
  {%- endif -%}
{%- endfor -%}
</ul>
{% unless any %}
<p class="empty">Nothing on the table right now. Check back soon.</p>
{% endunless %}

<p class="meta-line">[ Last updated {{ page.updated | date: "%-d %b %Y" }} ]</p>

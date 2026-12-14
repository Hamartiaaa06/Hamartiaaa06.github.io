---
layout: page
title: Now
permalink: /now/
shelf_order: 3
subtitle: What I'm up to these days
description: "A short note on what I'm playing, reading, listening to and making at the moment."
cloth: "#d5c7a6"
ink: "#3a3027"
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

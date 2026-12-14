---
layout: page
title: Projects
permalink: /projects/
shelf_order: 2
subtitle: The things I make, play and build
description: "A running list of the things I make, play and build, sorted into games, reading, music, and drawing and making."
cloth: "#2f5a57"
ink: "#ece3cc"
---
{% for h in site.data.hobbies %}
<section class="hobby">
  <h2>{{ h.label }}</h2>
  {%- if h.items and h.items.size > 0 %}
  <ul class="cards">
    {%- for item in h.items %}
    <li class="card">
      <p class="card-year">{{ item.year }}</p>
      <h3 class="card-title">{% if item.url and item.url != "" %}<a href="{{ item.url }}">{{ item.title }}</a>{% else %}{{ item.title }}{% endif %}</h3>
      {%- if item.note %}<p class="card-note">{{ item.note }}</p>{% endif %}
    </li>
    {%- endfor %}
  </ul>
  {%- else %}
  <p class="empty">Nothing here yet.</p>
  {%- endif %}
</section>
{% endfor %}

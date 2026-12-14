/* Home page shelf. State is one object: { selected, view, drag }.
   `selected` indexes `books`: the selectable volumes, posts then pages, in shelf order.
   `view` is "shelf", "about" or "list".
   `drag` is null, or { anchor, offset } while a pointer glides the shelf: the stage centre sits
   `offset` px right of book `anchor`'s centre on the live row. The selected cover folds to a spine
   and the book the shelf would settle on is lit; letting go selects it.
   render() derives every visual from it: the cover, the centred title, the bar and the URL hash. */
(() => {
  const shelf = document.getElementById("shelf");
  if (!shelf) return;

  const $ = (sel, root = shelf) => root.querySelector(sel);
  const row = $(".shelf__row");
  const stage = $(".shelf__stage");
  const track = $(".strip__track");
  const list = $("#shelf-list");
  const barTitle = $(".bar__title");
  const barOpen = $(".bar__open");
  const barAll = $(".bar__all");

  const stripItems = [...track.children];
  const books = [...row.querySelectorAll(".book[data-kind]")].map((el, i) => ({
    el,
    kind: el.dataset.kind,
    slug: el.dataset.slug,
    title: el.dataset.title,
    face: $(".book__face", el),
    aboutBtn: $(".cover__about", el),
    about: $(".about", el),
    strip: stripItems[i],
  }));
  if (!books.length) return;

  const slugIndex = (hash) => books.findIndex((b) => b.slug === decodeURIComponent(hash.replace(/^#/, "")));
  /* With no matching hash, start on the book the markup marks selected (the newest post). */
  const rendered = books.findIndex((b) => b.el.classList.contains("is-selected"));
  const hashed = slugIndex(location.hash);
  const state = { selected: hashed >= 0 ? hashed : Math.max(0, rendered), view: "shelf", drag: null };

  /* Sizes come from CSS custom properties, so the maths here matches the stylesheet. */
  const num = (name) => parseFloat(getComputedStyle(shelf).getPropertyValue(name));
  const mid = (el) => el.offsetLeft + el.offsetWidth / 2;
  /* How far along the row `pos` is, in books: 2.5 is halfway between the centres of books 2 and 3. */
  function indexAt(centres, pos) {
    if (centres.length < 2) return 0;
    let i = 0;
    while (i < centres.length - 2 && centres[i + 1] <= pos) i++;
    return i + Math.max(0, Math.min(1, (pos - centres[i]) / (centres[i + 1] - centres[i])));
  }
  /* The shelf moves on to a neighbour only once it is HOLD of a book past halfway towards it. */
  const HOLD = 0.2;
  function landing(at) {
    const d = at - state.selected;
    return state.selected + Math.sign(d) * Math.max(0, Math.floor(Math.abs(d) + 0.5 - HOLD));
  }

  /* Where the stage centre sits on the row while gliding, in px, measured on the live row so the
     folding cover stays in step. Past the first or last book the shelf gives, up to OVERDRAG px. */
  const OVERDRAG = 70;
  function glidePos() {
    const centres = books.map((b) => mid(b.el));
    const lo = centres[0];
    const hi = centres[centres.length - 1];
    const raw = centres[state.drag.anchor] + state.drag.offset;
    const give = (d) => OVERDRAG * Math.tanh(d / (OVERDRAG * 3));
    const pos = raw < lo ? lo - give(lo - raw) : raw > hi ? hi + give(raw - hi) : raw;
    return { centres, pos };
  }

  function layout() {
    let lit = state.selected;
    let glide = null;
    if (state.drag) {
      glide = glidePos();
      glide.at = indexAt(glide.centres, glide.pos);
      lit = landing(glide.at);
      row.style.setProperty("--x", `${-glide.pos}px`);
    } else {
      const u = num("--u");
      const cw = num("--cw");
      const gap = num("--gap");
      const bk = num("--bk");
      const current = books[state.selected].el;
      let x = 0;
      for (const el of row.children) {
        if (el === current) {
          x += gap + cw / 2;
          break;
        }
        x += +el.dataset.w + bk;
      }
      row.style.setProperty("--x", `${-x * u}px`);
    }

    books.forEach((b, i) => {
      b.el.classList.toggle("is-lit", glide !== null && i === lit);
      b.strip.classList.toggle("is-selected", i === lit);
    });

    /* The strip slides between titles in proportion to how far the row is between their books. */
    let sx = mid(books[lit].strip);
    if (glide && books.length > 1) {
      const i = Math.min(Math.floor(glide.at), books.length - 2);
      const a = mid(books[i].strip);
      sx = a + (mid(books[i + 1].strip) - a) * (glide.at - i);
    }
    track.style.setProperty("--sx", `${-sx}px`);
  }

  /* The row bends away from the viewer, and the bend tightens the further it gets from the stage
     centre: a book u stage widths out (u = |d| / r, r = RING x the stage width) is turned
     u x (1 + GROW x u) radians, so moving the shelf carries the books round an ever tighter curve.
     Seen through the stage's fixed perspective, a shelf turned that far heads for a vanishing point
     and then curls back towards the middle, so books fade out between FADE_FROM and FADE_TO radians,
     before any of them can curl back. The bend is drawn with the `translate` and `rotate`
     properties, which compose with the `transform` the stylesheet animates, and is redrawn every
     frame from where the row and the books really are, so it follows a glide and every CSS
     transition alike. */
  const RING = 1;
  const GROW = 2;
  const FADE_FROM = 0.61; // rad, 35deg
  const FADE_TO = 0.96; // rad, 55deg
  const turnAt = (u) => u * (1 + GROW * u);
  /* How far out, in stage widths, the shelf has turned `turn` radians: turnAt solved for u. */
  const reach = (turn) => (Math.sqrt(1 + 4 * GROW * turn) - 1) / (2 * GROW);
  const shown = (turn) => Math.max(0, Math.min(1, (FADE_TO - turn) / (FADE_TO - FADE_FROM)));
  /* Where the point `d` px along the row lands, walking the curve from the centre in STEPS. */
  const STEPS = 24;
  function onCurve(d, r) {
    const s = Math.sign(d);
    const h = Math.abs(d) / STEPS;
    let x = 0;
    let z = 0;
    for (let i = 0; i < STEPS; i++) {
      const t = turnAt(((i + 0.5) * h) / r);
      x += Math.cos(t) * h;
      z -= Math.sin(t) * h;
    }
    const turn = turnAt(Math.abs(d) / r);
    return { x: s * x, z, turn, signed: s * turn };
  }
  const drawn = new Map();
  function put(el, prop, value) {
    if (drawn.get(el)?.[prop] === value) return;
    drawn.set(el, { ...drawn.get(el), [prop]: value });
    if (prop.startsWith("--")) el.style.setProperty(prop, value);
    else el.style[prop] = value;
  }
  function bend() {
    const r = stage.clientWidth * RING;
    const x = new DOMMatrixReadOnly(getComputedStyle(row).transform).m41;
    for (const el of row.children) {
      const d = x + mid(el);
      const p = onCurve(d, r);
      const o = shown(p.turn);
      put(el, "translate", `${(p.x - d).toFixed(1)}px 0 ${p.z.toFixed(1)}px`);
      put(el, "rotate", `y ${p.signed.toFixed(4)}rad`);
      /* Opacity below 1 flattens a 3D element, so a book in full view carries none. */
      put(el, "opacity", o < 1 ? o.toFixed(3) : "");
    }
    /* The plain spines past each end are flat, so they cannot follow the tightening curve: each
       carries on along the curve's direction at the end it stands at and fades out over the
       stretch where the books would (--lf..--lt from its end, and their r twins). */
    for (const [side, d] of [["l", x], ["r", x + row.offsetWidth]]) {
      const p = onCurve(d, r);
      const from = Math.max(0, reach(FADE_FROM) * r - Math.abs(d));
      const to = Math.max(0, reach(FADE_TO) * r - Math.abs(d));
      put(row, `--${side}x`, `${(p.x - d).toFixed(1)}px`);
      put(row, `--${side}z`, `${p.z.toFixed(1)}px`);
      put(row, `--${side}a`, `${p.signed.toFixed(4)}rad`);
      put(row, `--${side}f`, `${from.toFixed(1)}px`);
      put(row, `--${side}t`, `${to.toFixed(1)}px`);
    }
    requestAnimationFrame(bend);
  }

  function render() {
    const { selected, view, drag } = state;
    const cur = books[selected];

    books.forEach((b, i) => {
      const on = i === selected;
      const aboutOpen = on && view === "about";
      b.el.classList.toggle("is-selected", on && !drag);
      if (on) b.face.setAttribute("aria-current", "true");
      else b.face.removeAttribute("aria-current");
      b.about.hidden = !aboutOpen;
      b.aboutBtn.setAttribute("aria-expanded", String(aboutOpen));
    });

    shelf.dataset.view = view;
    shelf.classList.toggle("is-gliding", drag !== null);
    list.hidden = view !== "list";
    barAll.setAttribute("aria-expanded", String(view === "list"));
    /* Only on change: render() runs every frame of a glide, and the bar title is a live region. */
    if (barTitle.textContent !== cur.title) barTitle.textContent = cur.title;
    barOpen.href = cur.face.href;
    barOpen.textContent = `Open ${cur.kind}`;
    layout();
  }

  function turn(el) {
    el.classList.add("is-turning");
    el.addEventListener("animationend", () => el.classList.remove("is-turning"), { once: true });
  }

  function select(i, { writeHash = true } = {}) {
    const next = Math.min(books.length - 1, Math.max(0, i));
    if (next !== state.selected) turn(books[next].el);
    state.selected = next;
    state.view = "shelf";
    if (writeHash) history.replaceState(null, "", `#${books[next].slug}`);
    render();
  }

  /* Keys and the wheel wait while a pointer holds the shelf. */
  const step = (dir) => {
    if (!state.drag) select(state.selected + dir);
  };
  const setView = (view) => {
    state.view = view;
    render();
  };

  /* Clicks: a spine selects, the selected cover follows its link,
     its subtitle toggles About, and a click on the open overlay closes it. */
  let swiped = false;
  row.addEventListener("click", (e) => {
    if (swiped) {
      e.preventDefault();
      return;
    }
    if (e.target.closest(".cover__about")) {
      setView(state.view === "about" ? "shelf" : "about");
      return;
    }
    if (e.target.closest(".about")) {
      setView("shelf");
      return;
    }
    const i = books.findIndex((b) => b.el.contains(e.target));
    if (i >= 0 && i !== state.selected) {
      e.preventDefault();
      select(i);
    }
  });

  track.addEventListener("click", (e) => {
    const i = stripItems.indexOf(e.target.closest(".strip__item"));
    if (i >= 0) select(i);
  });

  barAll.addEventListener("click", () => setView(state.view === "list" ? "shelf" : "list"));

  /* Tabbing onto a spine selects it, so keyboard users see the cover they are on. */
  row.addEventListener("focusin", (e) => {
    const i = books.findIndex((b) => b.face === e.target);
    if (i >= 0 && i !== state.selected && e.target.matches(":focus-visible")) select(i);
  });

  document.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === "Escape" && state.view !== "shelf") {
      setView("shelf");
      return;
    }
    const idle = e.target === document.body || shelf.contains(e.target);
    if (!idle || state.view === "list") return;
    if (e.key === "ArrowRight") step(1);
    else if (e.key === "ArrowLeft") step(-1);
    else if (e.key === "Enter" && e.target === document.body) location.href = books[state.selected].face.href;
    else return;
    e.preventDefault();
  });

  /* Horizontal wheel or trackpad: one step per firm gesture, so a brush or inertia does not skip books. */
  let wheelSum = 0;
  let wheelLock = 0;
  let wheelLast = 0;
  stage.addEventListener(
    "wheel",
    (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      if (e.timeStamp < wheelLock) {
        wheelLock = Math.max(wheelLock, e.timeStamp + 250);
        return;
      }
      /* Only one unbroken gesture counts towards a step: brushes seconds apart do not add up. */
      if (e.timeStamp - wheelLast > 250) wheelSum = 0;
      wheelLast = e.timeStamp;
      wheelSum += d;
      if (Math.abs(wheelSum) > 120) {
        step(Math.sign(wheelSum));
        wheelSum = 0;
        wheelLock = e.timeStamp + 600;
      }
    },
    { passive: false }
  );

  /* Drag or swipe: once a pointer has gone DEADZONE px the row and the strip follow it 1:1, and the
     book it would settle on is lit. A release faster than FLICK moves on one more book, never more.
     A pointer that wanders less than TAP px is a tap; one that sets off mostly vertically scrolls. */
  const TAP = 8; // px
  const DEADZONE = 24; // px
  const FLICK = 0.5; // px per ms
  const SAMPLE = 100; // ms of movement the release speed is measured over
  let grip = null; // the pointer on the shelf: { id, x, y, base, trail: [{ t, x }] }

  /* A mouse drag on a link would start the browser's link drag, which cancels the pointer. */
  row.addEventListener("dragstart", (e) => e.preventDefault());

  function follow() {
    if (!state.drag) return;
    render();
    requestAnimationFrame(follow);
  }

  stage.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0 || state.drag) return;
    grip = { id: e.pointerId, x: e.clientX, y: e.clientY, base: 0, trail: [] };
    swiped = false;
  });

  stage.addEventListener("pointermove", (e) => {
    if (!grip || e.pointerId !== grip.id || !e.buttons) return;
    const dx = e.clientX - grip.x;
    const dy = e.clientY - grip.y;
    if (!state.drag) {
      const moved = Math.hypot(dx, dy);
      if (moved >= TAP) swiped = true;
      if (moved < DEADZONE) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        grip = null;
        return;
      }
      /* Take hold of the shelf where it is on screen, even mid-settle, so it never jumps. */
      const anchor = state.selected;
      grip.base = -new DOMMatrixReadOnly(getComputedStyle(row).transform).m41 - mid(books[anchor].el);
      grip.x += (dx * DEADZONE) / moved;
      stage.setPointerCapture(e.pointerId);
      shelf.classList.remove("is-settling");
      state.view = "shelf";
      state.drag = { anchor, offset: grip.base };
      requestAnimationFrame(follow);
    }
    state.drag.offset = grip.base - (e.clientX - grip.x);
    grip.trail.push({ t: e.timeStamp, x: e.clientX });
    while (grip.trail.length > 2 && e.timeStamp - grip.trail[0].t > SAMPLE) grip.trail.shift();
  });

  function letGo(e) {
    if (!grip || e.pointerId !== grip.id) return;
    const { trail } = grip;
    grip = null;
    if (!state.drag) return;
    const first = trail[0];
    const last = trail[trail.length - 1];
    /* A pointer that stopped before letting go throws nothing. */
    const moving = e.type === "pointerup" && e.timeStamp - last.t < 50 && last.t > first.t;
    const speed = moving ? (last.x - first.x) / (last.t - first.t) : 0; // px per ms
    const { centres, pos } = glidePos();
    const flick = Math.abs(speed) > FLICK ? -Math.sign(speed) : 0;
    state.drag = null;
    shelf.classList.add("is-settling");
    select(landing(indexAt(centres, pos) + flick));
  }
  row.addEventListener("transitionend", (e) => {
    if (e.target === row) shelf.classList.remove("is-settling");
  });
  stage.addEventListener("pointerup", letGo);
  stage.addEventListener("pointercancel", letGo);
  /* The click a wandering pointer ends in is cancelled, even when it is let go off the stage. */
  for (const type of ["pointerup", "pointercancel"])
    window.addEventListener(type, () => swiped && setTimeout(() => (swiped = false), 50));

  window.addEventListener("hashchange", () => {
    const i = slugIndex(location.hash);
    if (i >= 0) select(i, { writeHash: false });
  });
  window.addEventListener("resize", layout);

  shelf.classList.add("is-live");
  render();
  bend();
  if (document.fonts) document.fonts.ready.then(layout);
  requestAnimationFrame(() => requestAnimationFrame(() => shelf.classList.add("is-ready")));
})();

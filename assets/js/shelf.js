/* Home page shelf. State is one object: { selected, view }.
   `selected` indexes `books`: the selectable volumes, posts then pages, in shelf order.
   `view` is "shelf", "about" or "list".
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
  const state = { selected: hashed >= 0 ? hashed : Math.max(0, rendered), view: "shelf" };

  /* Sizes come from CSS custom properties, so the maths here matches the stylesheet. */
  const num = (name) => parseFloat(getComputedStyle(shelf).getPropertyValue(name));

  function layout() {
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

    const item = books[state.selected].strip;
    track.style.setProperty("--sx", `${-(item.offsetLeft + item.offsetWidth / 2)}px`);
  }

  function render() {
    const { selected, view } = state;
    const cur = books[selected];

    books.forEach((b, i) => {
      const on = i === selected;
      const aboutOpen = on && view === "about";
      b.el.classList.toggle("is-selected", on);
      b.strip.classList.toggle("is-selected", on);
      if (on) b.face.setAttribute("aria-current", "true");
      else b.face.removeAttribute("aria-current");
      b.about.hidden = !aboutOpen;
      b.aboutBtn.setAttribute("aria-expanded", String(aboutOpen));
    });

    shelf.dataset.view = view;
    list.hidden = view !== "list";
    barAll.setAttribute("aria-expanded", String(view === "list"));
    barTitle.textContent = cur.title;
    barOpen.href = cur.face.href;
    barOpen.textContent = `Open ${cur.kind} [+]`;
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

  const step = (dir) => select(state.selected + dir);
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

  /* Horizontal wheel or trackpad: one step per gesture, so inertia does not skip books. */
  let wheelSum = 0;
  let wheelLock = 0;
  stage.addEventListener(
    "wheel",
    (e) => {
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.shiftKey ? e.deltaY : 0;
      if (!d) return;
      e.preventDefault();
      if (e.timeStamp < wheelLock) return;
      wheelSum += d;
      if (Math.abs(wheelSum) > 50) {
        step(Math.sign(wheelSum));
        wheelSum = 0;
        wheelLock = e.timeStamp + 380;
      }
    },
    { passive: false }
  );

  /* Swipe. */
  let start = null;
  stage.addEventListener("pointerdown", (e) => {
    start = { x: e.clientX, y: e.clientY };
    swiped = false;
  });
  stage.addEventListener("pointerup", (e) => {
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = true;
      setTimeout(() => (swiped = false), 50);
      step(dx < 0 ? 1 : -1);
    }
  });
  stage.addEventListener("pointercancel", () => (start = null));

  window.addEventListener("hashchange", () => {
    const i = slugIndex(location.hash);
    if (i >= 0) select(i, { writeHash: false });
  });
  window.addEventListener("resize", layout);

  shelf.classList.add("is-live");
  render();
  if (document.fonts) document.fonts.ready.then(layout);
  requestAnimationFrame(() => requestAnimationFrame(() => shelf.classList.add("is-ready")));
})();

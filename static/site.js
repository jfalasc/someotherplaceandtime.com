/* Turning a page sideways, its small windows, and the trailer (WEBSITE.md, *The 23 December list*). A page needs none of
   this: its row of panels scrolls by itself, each name and arrow is a link to its panel, each small window opens at its
   own address, and the browser's own buttons play the trailer. What this adds: the left and right arrow keys, a mouse's
   wheel turned sideways, the lit name and the address keeping up with a swipe, the way back, a small window opening
   beside what a pointer rests on, and the mark over the trailer's still.
   One plain script of the page's own, since a browser refuses a module, or a file fetched, on a page opened off the disk. */
(() => {
  "use strict";
  const page = document.documentElement;
  const row = document.querySelector(".screens");
  const panels = row ? [...row.children] : [];
  const names = [...document.querySelectorAll(".places a")];
  const narrow = window.matchMedia("(max-width: 860px)");
  const WINDOWS = "popover" in HTMLElement.prototype;   // in an older browser each opens at its address alone
  const EDGE = 10;       // how far a small window keeps from the window's sides, and from what opened it
  const AFTER = 110;     // how long a pointer rests before one opens, in milliseconds
  const LINGER = 220;    // and how long one stays once the pointer has left
  let at = 0;            // the panel shown, by its place in the row

  /* What the address names, and the panel it is in: the first where it names nothing on the page. */
  const named = () => document.getElementById(window.location.hash.slice(1));
  const place = (thing) => Math.max(0, panels.indexOf(thing && thing.closest(".screen")));

  /* The panel shown: its name lit, no small window left open over it, and the row as tall as it needs. */
  function show(n) {
    if (n !== at) shutAll();
    at = n;
    for (const name of names) {
      if (name.hash === "#" + panels[n].id) name.setAttribute("aria-current", "true");
      else name.removeAttribute("aria-current");
    }
    fit();
  }

  /* On a phone, and in a window too low for the tallest panel, the row is as tall as the panel shown alone: so only a panel
     that needs it goes down, and nothing empty lies under a short one. */
  function fit() {
    row.style.height = "";
    if (!narrow.matches && page.scrollHeight <= window.innerHeight) return;
    row.style.alignItems = "flex-start";
    const tall = panels[at].offsetHeight;
    row.style.alignItems = "";
    row.style.height = tall + "px";
  }

  /* What is chosen on a panel (a campaign's book) stays chosen while the address goes on to another panel. */
  function keep(part) {
    const choice = part.closest(".choice");
    for (const each of choice.querySelectorAll(".part")) each.classList.toggle("kept", each === part);
    for (const each of choice.querySelectorAll(".tile")) each.classList.toggle("kept", each.hash === "#" + part.id);
  }

  /* The row turned to the panel the address names, and the small window it names opened over it. */
  function arrive(how) {
    const thing = named();
    const n = place(thing);
    const part = thing && thing.closest(".part");
    if (part) keep(part);
    /* Back at the page's own address, which names nothing, a panel shows what it showed at first. */
    if (!window.location.hash) {
      for (const each of document.querySelectorAll(".choice .part, .choice .tile")) each.classList.remove("kept");
    }
    if (row) {
      show(n);
      row.scrollTo({ left: n * row.clientWidth, behavior: how });
    }
    const tip = thing && thing.closest("[popover]");
    const on = panels[n] || document.body;
    if (tip && WINDOWS) hold(tip, on.querySelector('a[href="#' + tip.id + '"], a[data-tip="' + tip.id + '"]') || on);
  }
  window.addEventListener("hashchange", () => arrive("auto"));

  if (row) {
    let still;
    row.addEventListener("scroll", () => {
      clearTimeout(still);
      still = setTimeout(() => {
        const n = Math.round(row.scrollLeft / row.clientWidth);
        if (n === at || !panels[n]) return;
        show(n);
        window.history.replaceState(null, "", "#" + panels[n].id);
        /* Turned by the keyboard going on to a link on the next panel: its small window opens now that the row rests. */
        const link = document.activeElement;
        if (opens.has(link) && panels[n].contains(link) && link.matches(":focus-visible")) open(opens.get(link), link);
      }, 120);
    }, { passive: true });
    window.addEventListener("resize", fit);
    window.addEventListener("load", fit);
    document.fonts.ready.then(fit);
    /* One panel on, or one back: at an end of the row it stays. */
    const turn = (way) => { if (panels[at + way]) window.location.hash = panels[at + way].id; };
    /* The arrow at an end of the row, on a page with another beyond it: the next hero's, or the one before. */
    const beyond = (way) => panels[at + way] ? null : panels[at].querySelector(way > 0 ? ".gate.on" : ".gate.back");
    document.addEventListener("keydown", (key) => {
      const way = { ArrowLeft: -1, ArrowRight: 1 }[key.key];
      if (!way || key.defaultPrevented || key.altKey || key.ctrlKey || key.metaKey || key.shiftKey) return;
      if (key.target.closest("input, textarea, select, video, [contenteditable]")) return;
      key.preventDefault();
      const next = beyond(way);
      if (next && !key.repeat) window.location.href = next.href;
      turn(way);
    });
    /* A mouse's wheel turned sideways (tilted, or with Shift held) goes in steps too short to leave a panel: a step turns
       one. A wheel turned down is the page's, and a trackpad moves the row by itself: a step in the middle of its swipe,
       which the browser lets nobody take over (`cancelable`), is never a mouse's, however long. */
    row.addEventListener("wheel", (step) => {
      if (!step.cancelable || !step.wheelDeltaX || step.wheelDeltaX % 120) return;
      step.preventDefault();
      turn(Math.sign(step.deltaX));
    }, { passive: false });
  }

  /* A small window opens beside the link to it while a pointer rests on the link, or the keyboard is on it; and once the
     link is clicked it stays, until a click elsewhere or Escape (the browser's own: `popover`). A link that leads somewhere
     of its own names its window beside its address (`data-tip`): a click on that one goes where it leads. */
  let waiting;
  let held = null;       // the small window a click opened, which stays when the pointer leaves
  const opens = new Map();   // each link to a small window, and the window it opens
  const isOpen = (tip) => tip.matches(":popover-open");
  /* None opens while the row is turning: its link is not yet where it will stand. */
  const rests = () => !row || Math.abs(row.scrollLeft - at * row.clientWidth) < 2;

  function beside(tip, link) {
    /* What it leaves clear, where the page marks it: a piece of the link or the row of links it is one of, over which it
       stands first; or, marked *left*, the whole list the link is a line of, on whose left it does. */
    const marked = link.querySelector("[data-over]") || link.closest("[data-over]");
    const first = marked && (marked.dataset.over || "over");
    const clear = (marked || link).getBoundingClientRect();
    const by = first === "left" ? link.getBoundingClientRect() : clear;
    const wide = page.clientWidth;
    const high = window.innerHeight;
    const w = tip.offsetWidth;
    const h = tip.offsetHeight;
    const within = (value, most) => Math.max(EDGE, Math.min(value, most - EDGE));
    const middle = within(by.top + by.height / 2 - h / 2, high - h);
    const centre = within(by.left + by.width / 2 - w / 2, wide - w);
    /* On its right, on its left, under it or over it, whichever has the room; or else in the window's middle. */
    const spots = { right: [clear.right + EDGE, middle], left: [clear.left - EDGE - w, middle], under: [centre, by.bottom + EDGE],
      over: [centre, by.top - EDGE - h], middle: [within((wide - w) / 2, wide - w), within((high - h) / 2, high - h)] };
    const fits = ([x, y]) => x >= EDGE && y >= EDGE && x + w <= wide - EDGE && y + h <= high - EDGE;
    const side = [...(first ? [first] : []), "right", "left", "under", "over"].find((each) => fits(spots[each])) || "middle";
    tip.dataset.side = side;
    tip.style.left = spots[side][0] + "px";
    tip.style.top = spots[side][1] + "px";
    tip.style.setProperty("--from", by.left + by.width / 2 - spots[side][0] + "px");
  }

  function open(tip, link) {
    if (!isOpen(tip)) tip.showPopover({ source: link });
    beside(tip, link);
  }

  function hold(tip, link) {
    clearTimeout(waiting);
    held = tip;
    open(tip, link);
  }

  function shutAll() {
    if (!WINDOWS) return;
    clearTimeout(waiting);
    for (const tip of document.querySelectorAll("[popover]:popover-open")) tip.hidePopover();
  }

  const soon = (what, after) => { clearTimeout(waiting); waiting = setTimeout(what, after); };
  /* One stays while a pointer or the keyboard is on it or on its link: shut under the keyboard, it would throw it back to
     what opened it, and nothing after it could ever be reached. Every other that no click holds is shut, not only the one
     just left: on its way out a pointer crosses the next link, which puts off the first one's closing. */
  const stays = (tip) => tip === held || tip.matches(":hover, :focus-within")
    || [...opens].some(([link, its]) => its === tip && link.matches(":hover, :focus-visible"));
  const leave = () => soon(() => {
    for (const tip of document.querySelectorAll("[popover]:popover-open")) if (!stays(tip)) tip.hidePopover();
  }, LINGER);

  for (const link of WINDOWS ? document.querySelectorAll('a[href^="#"], a[data-tip]') : []) {
    const thing = document.getElementById(link.dataset.tip || link.hash.slice(1));
    const tip = thing && thing.closest("[popover]");
    if (!tip || tip.contains(link)) continue;
    opens.set(link, tip);
    link.setAttribute("aria-describedby", tip.id + "-says");   // so that whoever hears the page is told what it says
    const byPointer = (then) => (pointer) => { if (pointer.pointerType !== "touch") then(); };
    const shown = () => soon(() => { if (rests()) open(tip, link); }, AFTER);
    link.addEventListener("pointerenter", byPointer(shown));
    link.addEventListener("pointerleave", byPointer(leave));
    tip.addEventListener("pointerenter", byPointer(() => clearTimeout(waiting)));
    tip.addEventListener("pointerleave", byPointer(leave));
    /* The keyboard come back out of a window to its link, by Escape or a step back, does not open it again. */
    link.addEventListener("focus", (from) => {
      if (link.matches(":focus-visible") && !tip.contains(from.relatedTarget)) shown();
    });
    link.addEventListener("blur", leave);
    tip.addEventListener("focusout", leave);
    if (!link.dataset.tip) link.addEventListener("click", (click) => { click.preventDefault(); hold(tip, link); });
  }
  for (const tip of WINDOWS ? document.querySelectorAll("[popover]") : []) {
    tip.addEventListener("toggle", (change) => { if (change.newState === "closed" && held === tip) held = null; });
    for (const shut of tip.querySelectorAll("a.shut")) {
      shut.addEventListener("click", (click) => { click.preventDefault(); tip.hidePopover(); });
    }
  }

  /* The trailer on the front page: a click on the mark over its still plays it, its sound on, with the browser's own
     controls under it, and when it has ended its still is back. Nothing else plays it. Where no script runs those
     controls are there from the first, and the mark is not. */
  const film = document.querySelector("video");
  if (film) {
    const mark = film.nextElementSibling;
    const rest = () => { film.controls = false; mark.hidden = false; };
    mark.addEventListener("click", () => {
      mark.hidden = true;
      film.controls = true;
      film.focus();
      film.play().catch(rest);
    });
    film.addEventListener("ended", () => { film.load(); rest(); });
    rest();
  }

  page.classList.add("scripted");
  arrive("instant");
  if (row) {
    /* Only now does a turn glide: arriving at an address does not. */
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => page.classList.add("glides")));
  }
})();

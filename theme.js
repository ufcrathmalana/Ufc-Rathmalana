/* =====================================================
   THEME SWITCHER  (bottom-left 🎨)
   Classic / Blue / Pink / Mono  –  localStorage එකේ save වෙනවා
   ===================================================== */
(function themeSwitcher() {
  var KEY = "ufc_theme", DEFAULT = "blue";
  var THEMES = [
    { id: "classic", label: "Classic (Red + Yellow)", sw: "linear-gradient(135deg,#FF1010 50%,#FFD000 50%)" },
    { id: "blue",    label: "Navy Blue",              sw: "linear-gradient(135deg,#1b2147 50%,#60a5fa 50%)" },
    { id: "pink",    label: "Pink",                   sw: "linear-gradient(135deg,#3b1236 50%,#f472b6 50%)" },
    { id: "mono",    label: "Black & White",          sw: "linear-gradient(135deg,#000 50%,#fff 50%)" }
  ];
  var root = document.documentElement;

  function saved() {
    try { var t = localStorage.getItem(KEY); if (t) return t; } catch (e) {}
    var m = /^ufc_theme:(\w+)$/.exec(window.name || ""); if (m) return m[1];
    return DEFAULT;
  }
  function find(id) { for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i]; return THEMES[1]; }
  function apply(id) {
    if (id === "classic") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", id);
  }

  var current = find(saved()).id;
  apply(current);

  function build() {
    var wrap = document.createElement("div");
    wrap.className = "ufc-theme";
    wrap.innerHTML =
      '<div class="ufc-theme-panel" role="group" aria-label="Choose a colour theme">' +
        '<p class="ufc-theme-title">Theme</p><div class="ufc-theme-row"></div>' +
        '<p class="ufc-theme-name"></p></div>' +
      '<button type="button" class="ufc-theme-fab" aria-label="Change colour theme" aria-expanded="false">🎨</button>';
    var row = wrap.querySelector(".ufc-theme-row");
    var nameEl = wrap.querySelector(".ufc-theme-name");
    var fab = wrap.querySelector(".ufc-theme-fab");

    THEMES.forEach(function (t) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "ufc-sw"; b.style.background = t.sw;
      b.setAttribute("aria-label", t.label); b.title = t.label; b.dataset.id = t.id;
      b.addEventListener("click", function () { choose(t.id); });
      row.appendChild(b);
    });

    function mark() {
      Array.prototype.forEach.call(row.children, function (b) {
        b.setAttribute("aria-pressed", String(b.dataset.id === current));
      });
      nameEl.textContent = find(current).label;
    }
    function choose(id) {
      current = id; apply(id); mark();
      try { localStorage.setItem(KEY, id); } catch (e) {}
      if (!window.name || /^ufc_theme:/.test(window.name)) window.name = "ufc_theme:" + id;
    }
    function setOpen(o) { wrap.classList.toggle("open", o); fab.setAttribute("aria-expanded", String(o)); }

    fab.addEventListener("click", function (e) { e.stopPropagation(); setOpen(!wrap.classList.contains("open")); });
    document.addEventListener("click", function (e) { if (!wrap.contains(e.target)) setOpen(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setOpen(false); });
    window.addEventListener("storage", function (e) {
      if (e.key === KEY && e.newValue) { current = find(e.newValue).id; apply(current); mark(); }
    });

    mark();
    document.body.appendChild(wrap);
  }

  if (document.body) build(); else document.addEventListener("DOMContentLoaded", build);
})();

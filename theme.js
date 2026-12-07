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

  /* ---------- LITE MODE (slow phones) ---------- */
  var LKEY = "ufc_lite";                       // auto | on | off
  function liteSetting() {
    try { var v = localStorage.getItem(LKEY); if (v === "on" || v === "off") return v; } catch (e) {}
    return "auto";
  }
  function autoLite() {
    try {
      var n = navigator, c = n.connection || {};
      if (c.saveData) return true;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return true;
      var touch = window.matchMedia("(pointer: coarse)").matches;      // phone / tablet
      if (touch && ((n.deviceMemory && n.deviceMemory <= 4) || (n.hardwareConcurrency && n.hardwareConcurrency <= 4))) return true;
    } catch (e) {}
    return false;
  }
  function effectiveLite(s) { return s === "on" || (s === "auto" && autoLite()); }
  var liteNow = effectiveLite(liteSetting());
  if (liteNow) {
    root.classList.add("lite");
    /* script.js එක "reduced motion" කියලා හිතන්න සලස්වනවා → ඒකේ බර effects (බුබුළු, දිය රැල්ල, lens, spotlight)
       පටන්ම ගන්නේ නැහැ. ඒ නිසා script.js වෙනස් කරන්න ඕන නැහැ. */
    var realMM = window.matchMedia.bind(window);
    window.matchMedia = function (q) {
      if (/prefers-reduced-motion\s*:\s*reduce/.test(String(q))) {
        return { matches: true, media: String(q), onchange: null,
          addListener: function () {}, removeListener: function () {},
          addEventListener: function () {}, removeEventListener: function () {}, dispatchEvent: function () { return false; } };
      }
      return realMM(q);
    };
  }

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
        '<p class="ufc-theme-name"></p>' +
        '<label class="ufc-lite"><input type="checkbox" class="ufc-lite-cb"><span class="ufc-tick" aria-hidden="true">✓</span>' +
        '<span class="ufc-lite-txt">⚡ Lite mode</span></label>' +
        '<p class="ufc-hint">Fewer effects = no lag on slow phones</p></div>' +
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

    var cb = wrap.querySelector(".ufc-lite-cb");
    cb.checked = liteNow;                                  // දැන් lite ද කියලා tick එකෙන් පෙන්නනවා
    cb.addEventListener("change", function () {
      try { localStorage.setItem(LKEY, cb.checked ? "on" : "off"); } catch (err) {}
      location.reload();                                   // effects JS එකෙන් පටන් ගන්න/නවත්තන්න reload එකක් ඕන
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


/* =====================================================
   SUPER ADMIN BUTTON (👑)  –  Super admin email එකෙන් login වුණාම පමණක්
   මේක පෙන්වීම පමණයි. ඇත්තටම ප්‍රවේශය server එකේ super password එකෙන් පාලනය වෙනවා
   ===================================================== */
(function superFab() {
  function add() {
    if (location.pathname.toLowerCase().indexOf("superadmin") !== -1) return;
    var u = null;
    try { u = JSON.parse(localStorage.getItem("ufc_member") || "null"); } catch (e) {}
    if (!(u && u.isSuper === true)) return;
    if (document.querySelector(".super-fab")) return;
    var n = document.querySelectorAll(".dashboard-fab,.admin-fab").length;       // අනිත් බටන් වලට උඩින් තියන්න
    var a = document.createElement("a");
    a.href = "superadmin.html";
    a.className = "super-fab pos" + Math.min(n, 2);
    a.setAttribute("aria-label", "Open Super Admin");
    a.title = "Super Admin";
    a.textContent = "👑";
    document.body.appendChild(a);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", add); else add();
})();

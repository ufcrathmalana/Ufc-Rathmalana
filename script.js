/* ===== මෙතනින් නම එක වරක් වෙනස් කරන්න / Change the name once here ===== */
const SOCIETY_NAME = "Unity For Children";
/* ======================================================================= */

/* ===== Google Apps Script Web App URL ===== */
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxYjW0GvehtZUmYMLDYBfr2IlvuWFVfuoeWaFn9IIfbMKetEMqLs6jzTaTvfOfMTTe1ig/exec";

/* admin page එකේ ෆයිල් නම (නම වෙනස් කළොත් මෙතනත් වෙනස් කරන්න) */
const ADMIN_PAGE = "admin.html";

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* =====================================================
   MEMBER SESSION HELPERS
   ===================================================== */
function hasActiveMemberSession() {
  try {
    const rawMember = localStorage.getItem("ufc_member");
    if (!rawMember) return false;
    const member = JSON.parse(rawMember);
    return Boolean(member && (member.name || member.email));
  } catch (e) {
    return false;
  }
}

// දැනටමත් log වෙලා ඉන්න කෙනෙක් portal page එකට ආවොත් කෙලින්ම profile.html එකට යවනවා
(function guardMemberPortal() {
  const isPortalPage =
    window.location.pathname.toLowerCase().includes("portal.html") ||
    document.querySelector('form[data-panel="login"]') ||
    document.querySelector('form[data-panel="register"]');

  if (isPortalPage && hasActiveMemberSession()) {
    window.location.replace("profile.html");
  }
})();

// Log වෙලා ඉන්නකොට navbar එකෙන් Member Portal link එක hide කරනවා
function syncAuthNav() {
  const isLoggedIn = hasActiveMemberSession();

  document.querySelectorAll("nav a, .nav-links a, .main-nav a").forEach((link) => {
    const href = (link.getAttribute("href") || "").toLowerCase();
    const label = link.textContent.trim().toLowerCase();

    const isPortalLink =
      href.includes("portal.html") ||
      label === "member portal" ||
      label === "portal";

    if (isPortalLink) {
      link.style.display = isLoggedIn ? "none" : "";
    }
  });
}

syncAuthNav();
document.addEventListener("DOMContentLoaded", syncAuthNav);
window.addEventListener("storage", syncAuthNav);

/* =====================================================
   SOCIETY NAME / YEAR
   ===================================================== */
function applySocietyName() {
  document.querySelectorAll(".society-name").forEach((el) => (el.textContent = SOCIETY_NAME));
  document.title = document.title.replace("[Society Name]", SOCIETY_NAME);
  document.querySelectorAll(".year").forEach((el) => (el.textContent = new Date().getFullYear()));
}
applySocietyName();
document.addEventListener("DOMContentLoaded", applySocietyName);

/* =====================================================
   NAVBAR: active link, mobile menu, header shadow
   ===================================================== */
(function markActiveNav() {
  const page = (location.pathname.split("/").pop() || "index.html").toLowerCase();
  document.querySelectorAll("header nav a").forEach((a) => {
    const href = (a.getAttribute("href") || "").split("#")[0].split("?")[0].toLowerCase();
    if (href && !href.startsWith("http") && href === page) a.classList.add("active");
  });
})();

const menuBtn = document.querySelector(".menu-btn");
const mainNav = document.querySelector("header nav") || document.querySelector("nav");

function setMenu(open) {
  if (!mainNav || !menuBtn) return;
  mainNav.classList.toggle("open", open);
  menuBtn.setAttribute("aria-expanded", String(open));
}

if (menuBtn && mainNav) {
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    setMenu(!mainNav.classList.contains("open"));
  });

  // link එකක් click කළාම menu එක වැහෙනවා
  mainNav.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => setMenu(false)));

  // menu එකෙන් පිටත tap කළාම වැහෙනවා
  document.addEventListener("click", (e) => {
    if (mainNav.classList.contains("open") && !mainNav.contains(e.target) && !menuBtn.contains(e.target)) {
      setMenu(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") setMenu(false);
  });

  // desktop width එකට ගියාම menu state එක reset කරනවා
  window.matchMedia("(min-width: 721px)").addEventListener("change", (e) => {
    if (e.matches) setMenu(false);
  });
}

/* =====================================================
   EVENTS FILTER
   ===================================================== */
document.querySelectorAll(".chip").forEach((chip) =>
  chip.addEventListener("click", () => {
    document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
    const f = chip.dataset.filter;

    document.querySelectorAll("[data-kind]").forEach((el) => {
      const hide = f !== "all" && el.dataset.kind !== f;
      el.classList.toggle("hidden", hide);
      el.classList.remove("pop");
      if (!hide && !reduceMotion) {
        void el.offsetWidth; // animation restart
        el.classList.add("pop");
        el.addEventListener("animationend", () => el.classList.remove("pop"), { once: true });
      }
    });
  })
);

/* =====================================================
   PORTAL TABS
   ===================================================== */
const tabs = document.querySelectorAll(".tab");
function showTab(name) {
  tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === name)));
  document.querySelectorAll("form[data-panel]").forEach((f) => f.classList.toggle("hidden", f.dataset.panel !== name));
}
tabs.forEach((t) => t.addEventListener("click", () => showTab(t.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach((a) =>
  a.addEventListener("click", (e) => {
    e.preventDefault();
    showTab(a.dataset.goto);
  })
);
if (location.hash === "#register") showTab("register");

function say(form, text, ok) {
  if (!form) return;
  let m = form.querySelector(".msg");
  if (!m) {
    m = document.createElement("div");
    m.className = "msg";
    form.appendChild(m);
  }
  m.className = "msg " + (ok ? "ok" : "err");
  m.textContent = text;
}

function setBusy(form, busy) {
  const submit = form.querySelector('button[type="submit"], .btn');
  if (submit) submit.disabled = busy;
}

async function postToSheet(payload) {
  const response = await fetch(WEB_APP_URL, {
    method: "POST",
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error("Request failed: " + response.status);
  return response.json();
}

/* =====================================================
   ANIMATIONS
   ===================================================== */

// scroll progress bar + header shadow
const bar = document.createElement("div");
bar.id = "progress";
document.body.appendChild(bar);
const siteHeader = document.querySelector("header");

function onScroll() {
  const h = document.documentElement;
  const max = h.scrollHeight - h.clientHeight;
  bar.style.transform = "scaleX(" + (max > 0 ? h.scrollTop / max : 0) + ")";
  if (siteHeader) siteHeader.classList.toggle("scrolled", h.scrollTop > 8);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

// count-up numbers for the stats (e.g. 40+ -> counts 0..40 then shows +)
function countUp(el) {
  if (!el) return;
  const m = el.textContent.trim().match(/^(\d+)(.*)$/);
  if (!m || reduceMotion) return;
  const target = +m[1], suffix = m[2], dur = 1200, t0 = performance.now();
  (function tick(t) {
    const p = Math.min((t - t0) / dur, 1);
    el.textContent = Math.round(target * (1 - Math.pow(1 - p, 3))) + suffix;
    if (p < 1) requestAnimationFrame(tick);
  })(t0);
}

// reveal elements as they scroll into view
const targets = document.querySelectorAll(
  ".grid-2 > div, .stat, .board-head, .notice, .mission, .values div, .cards .card, section h2, .auth"
);

if (!reduceMotion && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const el = e.target;
        el.classList.add("in-view");
        if (el.classList.contains("stat")) countUp(el.querySelector("b"));
        io.unobserve(el);

        // reveal ඉවර වුණාම helper classes ඉවත් කරනවා, එවිට hover effects නිවැරදිව වැඩ කරනවා
        const d = parseFloat(el.style.getPropertyValue("--d")) || 0;
        setTimeout(() => {
          el.classList.remove("reveal", "in-view");
          el.style.removeProperty("--d");
        }, (0.7 + d) * 1000 + 120);
      });
    },
    { threshold: 0.15, rootMargin: "0px 0px -40px 0px" }
  );

  // stagger siblings so they appear one after another
  const seen = new Map();
  targets.forEach((el) => {
    const i = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, i + 1);
    el.style.setProperty("--d", Math.min(i * 0.1, 0.6) + "s");
    el.classList.add("reveal");
    io.observe(el);
  });
}

/* =====================================================
   GOOGLE SHEETS PORTAL (REGISTER & LOGIN)
   ===================================================== */
const loginForm = document.querySelector('form[data-panel="login"]');
const registerForm = document.querySelector('form[data-panel="register"]');

// Register Form Handler
if (registerForm) {
  registerForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const name = document.getElementById("r-name").value.trim();
    const email = document.getElementById("r-email").value.trim();
    const phone = document.getElementById("r-phone").value.trim();
    const password = document.getElementById("r-pw").value;
    const confirmPassword = document.getElementById("r-pw2").value;

    if (!name || !email || !phone || !password || !confirmPassword) {
      say(registerForm, "Please fill in all fields.", false);
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      say(registerForm, "Please enter a valid email address.", false);
      return;
    }

    if (!/^[+\d][\d\s-]{6,}$/.test(phone)) {
      say(registerForm, "Please enter a valid phone number.", false);
      return;
    }

    if (password.length < 8) {
      say(registerForm, "Password must be at least 8 characters.", false);
      return;
    }

    if (password !== confirmPassword) {
      say(registerForm, "Passwords do not match.", false);
      return;
    }

    say(registerForm, "Submitting registration...", true);
    setBusy(registerForm, true);

    try {
      const result = await postToSheet({ action: "register", name, email, phone, password });
      const isOk = result.status === "success";
      say(registerForm, result.message || (isOk ? "Registration successful." : "Registration failed."), isOk);
      if (isOk) registerForm.reset();
    } catch (err) {
      say(registerForm, "Network error. Please try again.", false);
    } finally {
      setBusy(registerForm, false);
    }
  });
}

// Login Form Handler
if (loginForm) {
  loginForm.addEventListener("submit", async (e) => {
    e.preventDefault();

    const emailOrUser = document.getElementById("l-id").value.trim();
    const password = document.getElementById("l-pw").value;
    const remember = loginForm.querySelector('input[name="remember"]')?.checked || false;

    if (!emailOrUser || !password) {
      say(loginForm, "Please enter your email and password.", false);
      return;
    }

    say(loginForm, "Logging in...", true);
    setBusy(loginForm, true);

    try {
      const result = await postToSheet({ action: "login", email: emailOrUser, password });
      const isOk = result.status === "success";
      say(loginForm, result.message || (isOk ? "Login successful." : "Login failed."), isOk);

      if (isOk) {
        const userSession = {
          name: result.name,
          email: result.email || emailOrUser,
          phone: result.phone || "",
          isAdmin: result.isAdmin === true,
          remember
        };
        localStorage.setItem("ufc_member", JSON.stringify(userSession));
        syncAuthNav();
        setTimeout(() => (window.location.href = "profile.html"), 500);
        return; // redirect වෙනකම් button එක disabled ලෙසම තබනවා
      }
    } catch (err) {
      say(loginForm, "Network error. Please try again.", false);
    }
    setBusy(loginForm, false);
  });
}

/* =====================================================
   FLOATING BUTTONS
   Dashboard බටන් එක (dashboard.html හැර අනෙක් pages වල)
   Admin බටන් එක (admin email එකෙන් login වුණාම පමණක්)
   ===================================================== */
(function injectFloatingButtons() {
  const path = window.location.pathname.toLowerCase();

  if (!path.includes("dashboard.html") && !document.querySelector(".dashboard-fab")) {
    const fab = document.createElement("a");
    fab.href = "dashboard.html";
    fab.className = "dashboard-fab";
    fab.setAttribute("aria-label", "Open Member Dashboard");
    fab.innerHTML = '<span class="fab-icon">📊</span><span>Dashboard</span>';
    document.body.appendChild(fab);
  }

  let isAdmin = false;
  try {
    const u = JSON.parse(localStorage.getItem("ufc_member") || "null");
    isAdmin = Boolean(u && u.isAdmin === true);
  } catch (e) {}

  // මේක පෙන්වීම පමණයි. ඇත්තටම admin ප්‍රවේශය server එකේ password එකෙන් පාලනය වෙනවා
  if (isAdmin && !path.includes("admin") && !document.querySelector(".admin-fab")) {
    const a = document.createElement("a");
    a.href = ADMIN_PAGE;
    a.className = "admin-fab";
    a.setAttribute("aria-label", "Open Admin Dashboard");
    a.innerHTML = '<span class="fab-icon">🛡️</span><span>Admin</span>';
    document.body.appendChild(a);
  }
})();

/* =====================================================
   LIQUID GLASS SCENE
   - Desktop / laptop: වතුර බිංදු lens එකක් (අකුරු zoom කරනවා) + වතුර රැල්ල
   - Phone: වෙනම scene එකක් (scroll එකට ඉහළින් පහළින් ගලන දිය රැල්ල,
     උඩට පාවෙන glass බුබුළු, තට්ටු කළාම jelly effect, ඇල කළාම blobs ගලනවා)
   ===================================================== */
(function liquidScene() {
  if (reduceMotion) return;

  const root = document.documentElement;
  const isPhone = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
  const SPOT = ".card,.stat,.notice,.auth,.d-stat,.d-card,.d-panel,.a-panel";
  const FIELD = "input,textarea,select";

  /* ----- shared: CSS variables (rAF එකකින් batch කරනවා) ----- */
  let vx = 0, vy = 0, vs = 0, varRaf = 0;
  function pushVars() {
    varRaf = 0;
    root.style.setProperty("--px", vx.toFixed(3));
    root.style.setProperty("--py", vy.toFixed(3));
    root.style.setProperty("--scr", vs.toFixed(3));
  }
  function queueVars() { if (!varRaf) varRaf = requestAnimationFrame(pushVars); }

  /* ----- shared: card spotlight ----- */
  function spotlight(x, y, target) {
    const spot = target && target.closest ? target.closest(SPOT) : null;
    if (!spot) return;
    const r = spot.getBoundingClientRect();
    spot.style.setProperty("--sx", x - r.left + "px");
    spot.style.setProperty("--sy", y - r.top + "px");
  }

  /* ----- shared: scroll එකට අනුව blobs ගලනවා ----- */
  window.addEventListener("scroll", () => {
    vs = Math.sin(window.scrollY / 380);
    queueVars();
  }, { passive: true });

  /* ----- shared: jelly (ජෙලි) ගැස්සීම -----
     තට්ටු කළාම / click කළාම එලිමන්ට් එක ජෙලි වගේ ගැස්සෙනවා.
     ලොකු card වලට අඩුවෙන්, පොඩි බටන් වලට වැඩියෙන් */
  const JELLY = ".card,.stat,.notice,.d-card,.d-stat,.btn,.chip,.tab,.dashboard-fab,.admin-fab,.a-btn,.d-btn";
  function jelly(el) {
    if (!el || !el.animate) return;
    const w = Math.max(el.offsetWidth, 1);
    const a = Math.max(0.02, 0.11 * Math.min(1, 120 / w));
    const sc = (x, y) => ({ scale: (1 + x).toFixed(3) + " " + (1 + y).toFixed(3) });
    el.animate(
      [
        { scale: "1 1" },
        sc(a, -a * 1.2),
        sc(-a * 0.8, a),
        sc(a * 0.4, -a * 0.4),
        sc(-a * 0.15, a * 0.15),
        { scale: "1 1" }
      ],
      { duration: 650, easing: "cubic-bezier(.3,1.3,.5,1)" }
    );
  }
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest || e.target.closest(FIELD)) return;
    jelly(e.target.closest(JELLY));
  }, { passive: true });

  if (isPhone) phoneScene(); else desktopScene();

  /* =====================================================
     PHONE SCENE
     ===================================================== */
  function phoneScene() {
    document.body.classList.add("is-phone");

    // 1) දිය රැල්ල: page එකේ scroll ප්‍රමාණයට අනුව ජල මට්ටම උඩට පහළට යනවා
    const sea = document.createElement("div");
    sea.className = "phone-sea";
    sea.setAttribute("aria-hidden", "true");
    const wave = (cls) =>
      '<svg class="wave ' + cls + '" viewBox="0 0 1200 120" preserveAspectRatio="none">' +
      '<path d="M0,40 C150,80 350,0 600,40 C850,80 1050,0 1200,40 L1200,120 L0,120 Z"/></svg>';
    sea.innerHTML = wave("w1") + wave("w2");
    document.body.appendChild(sea);

    let levelRaf = 0;
    function level() {
      levelRaf = 0;
      const max = root.scrollHeight - root.clientHeight;
      const p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      sea.style.transform = "translate3d(0," + ((1 - p) * 26).toFixed(1) + "vh,0)";
    }
    function queueLevel() { if (!levelRaf) levelRaf = requestAnimationFrame(level); }
    window.addEventListener("scroll", queueLevel, { passive: true });
    window.addEventListener("resize", queueLevel, { passive: true });
    level();

    // 2) උඩට පාවෙන glass බුබුළු
    const bubbles = document.createElement("div");
    bubbles.className = "phone-bubbles";
    bubbles.setAttribute("aria-hidden", "true");
    for (let i = 0; i < 9; i++) {
      const b = document.createElement("i");
      const size = 14 + Math.random() * 34;
      b.style.cssText =
        "left:" + (Math.random() * 92).toFixed(1) + "%;" +
        "width:" + size.toFixed(0) + "px;height:" + size.toFixed(0) + "px;" +
        "--t:" + (16 + Math.random() * 16).toFixed(1) + "s;" +
        "--d:" + (-Math.random() * 26).toFixed(1) + "s;" +
        "--sw:" + (Math.random() * 60 - 30).toFixed(0) + "px;" +
        "--dx:" + (Math.random() * 80 - 40).toFixed(0) + "px";
      bubbles.appendChild(b);
    }
    document.body.appendChild(bubbles);

    // 3) phone එක ඇල කළාම blobs ගලනවා (Android; iPhone එකට අවසර ඕන නිසා නැහැ)
    if ("DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
      let last = 0;
      const clamp = (n) => Math.max(-1, Math.min(1, n));
      window.addEventListener("deviceorientation", (e) => {
        if (e.gamma == null || e.beta == null) return;
        const now = performance.now();
        if (now - last < 90) return;
        last = now;
        vx = clamp(e.gamma / 35) * 0.5;
        vy = clamp((e.beta - 50) / 35) * 0.5;
        queueVars();
      }, { passive: true });
    }
  }

  /* =====================================================
     DESKTOP SCENE
     cursor එක පස්සෙන් එන වතුර බිංදුවක් (water drop lens).
     Chrome / Edge / Brave වල ඒක උඩින් යන අකුරු zoom කරනවා.
     ඒක යද්දී පිටුපසින් වතුරේ රැල්ලක් වගේ තුනී වළලු පැතිරෙනවා.
     ===================================================== */
  function desktopScene() {
    const INTERACTIVE = "a,button,label,.chip,.tab," + FIELD;
    const SIZE = 112;     // lens එකේ ප්‍රමාණය (px)
    const MAGNIFY = 28;   // displacement scale (zoom ප්‍රමාණය)
    const canZoom = /Chrome\//.test(navigator.userAgent) && !/Mobile|Android/.test(navigator.userAgent);

    // zoom (displacement) map එක canvas එකෙන් හදනවා
    if (canZoom) {
      try {
        const cv = document.createElement("canvas");
        cv.width = cv.height = SIZE;
        const ctx = cv.getContext("2d");
        const img = ctx.createImageData(SIZE, SIZE);
        const dev = 0.48;
        for (let y = 0; y < SIZE; y++) {
          for (let x = 0; x < SIZE; x++) {
            const nx = ((x + 0.5) / SIZE) * 2 - 1;
            const ny = ((y + 0.5) / SIZE) * 2 - 1;
            const r = Math.hypot(nx, ny);
            const f = r < 0.82 ? 1 : Math.max(0, (1 - r) / 0.18); // රිම එක ළඟදී ක්‍රමයෙන් අඩු වෙනවා
            const i = (y * SIZE + x) * 4;
            img.data[i] = Math.round(127.5 - nx * dev * 255 * f);
            img.data[i + 1] = Math.round(127.5 - ny * dev * 255 * f);
            img.data[i + 2] = 128;
            img.data[i + 3] = 255;
          }
        }
        ctx.putImageData(img, 0, 0);
        const url = cv.toDataURL("image/png");
        document.body.insertAdjacentHTML(
          "beforeend",
          '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
          '<filter id="ufc-lens" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">' +
          '<feImage href="' + url + '" xlink:href="' + url + '" preserveAspectRatio="none" result="map"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="map" scale="' + MAGNIFY + '" xChannelSelector="R" yChannelSelector="G"/>' +
          "</filter></defs></svg>"
        );
      } catch (err) {}
    }

    const lens = document.createElement("div");
    lens.className = "fluid-lens" + (canZoom ? " zoom" : "");
    lens.setAttribute("aria-hidden", "true");
    document.body.appendChild(lens);

    let tx = window.innerWidth / 2, ty = window.innerHeight / 3;
    let lx = tx, ly = ty, raf = 0, seen = false, lastRing = 0, rings = 0;

    function spawnRing(x, y) {
      if (rings > 12) return;
      rings++;
      const r = document.createElement("span");
      r.className = "water-ring";
      r.style.left = x + "px";
      r.style.top = y + "px";
      document.body.appendChild(r);
      setTimeout(() => { r.remove(); rings--; }, 1000);
    }

    function tick(now) {
      const nx = lx + (tx - lx) * 0.2;
      const ny = ly + (ty - ly) * 0.2;
      const dx = nx - lx, dy = ny - ly;
      lx = nx; ly = ny;
      const sp = Math.hypot(dx, dy);
      const s = Math.min(sp / 46, 0.35);
      const a = (Math.atan2(dy, dx) * 180) / Math.PI;
      lens.style.transform =
        "translate3d(" + lx + "px," + ly + "px,0) translate(-50%,-50%) rotate(" + a + "deg) scale(" + (1 + s) + "," + (1 - s * 0.4) + ")";

      // ගමන් කරද්දී වතුර රැල්ල වගේ තුනී වළලු
      if (sp > 2.2 && now - lastRing > 110 && lens.classList.contains("show")) {
        spawnRing(lx, ly);
        lastRing = now;
      }

      raf = Math.hypot(tx - lx, ty - ly) > 0.5 ? requestAnimationFrame(tick) : 0;
    }
    function wake() { if (!raf) raf = requestAnimationFrame(tick); }

    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      vx = tx / window.innerWidth - 0.5;
      vy = ty / window.innerHeight - 0.5;
      queueVars();

      const t = e.target;
      spotlight(tx, ty, t);
      if (t && t.closest) {
        const isField = Boolean(t.closest(FIELD));
        lens.classList.toggle("show", !isField);
        lens.classList.toggle("big", !isField && Boolean(t.closest(INTERACTIVE)));
      }

      if (!seen) { seen = true; lx = tx; ly = ty; }
      wake();
    }, { passive: true });

    root.addEventListener("mouseleave", () => {
      seen = false;
      lens.classList.remove("show", "big");
    });

    // click කළාම පොඩි jelly බිංදුවක් පැනලා යනවා
    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "touch") return;
      if (e.target.closest && e.target.closest(FIELD)) return;
      const r = document.createElement("span");
      r.className = "fluid-ripple";
      r.style.left = e.clientX + "px";
      r.style.top = e.clientY + "px";
      document.body.appendChild(r);
      setTimeout(() => r.remove(), 800);
    }, { passive: true });

    // බටන් වලට mouse එක ගියාමත් පොඩි ජෙලි ගැස්සීමක්
    document.addEventListener("pointerover", (e) => {
      if (e.pointerType !== "mouse" || !e.target.closest) return;
      const el = e.target.closest(".btn,.chip,.tab,.a-btn,.d-btn,.dashboard-fab,.admin-fab");
      if (el && !el.contains(e.relatedTarget)) jelly(el);
    }, { passive: true });
  }
})();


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

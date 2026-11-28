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
   FLUID GLASS SCENE (desktop cursor + phone touch)
   - ඇඟිල්ල / cursor එක පස්සෙන් ගලන liquid trail (goo effect)
   - ඇඟිල්ලට උඩින් පාවෙන glass lens බබලක් (වේගයට අනුව දිග ඇදෙනවා)
   - Background blobs ඇඟිල්ලට, scroll එකට, phone එක ඇල කිරීමට අනුව ගලනවා
   - Cards මත ආලෝකයක් පස්සෙන් එනවා
   - Click / tap කළාම liquid ripple එකක්
   ===================================================== */
(function fluidScene() {
  if (reduceMotion) return;

  const root = document.documentElement;
  const coarse = window.matchMedia("(pointer: coarse)").matches; // phone / tablet
  const SPOT = ".card,.stat,.notice,.auth,.d-stat,.d-card,.d-panel,.a-panel";
  const FIELD = "input,textarea,select";
  const INTERACTIVE = "a,button,label,.chip,.tab," + FIELD;
  const LENS_OFFSET = -66; // ඇඟිල්ලෙන් lens එක පෙනෙන්න උඩට

  let tx = window.innerWidth / 2, ty = window.innerHeight / 3; // target
  let lx = tx, ly = ty;                                       // lens position
  let raf = 0, touching = false, hideTimer = 0;

  /* ----- CSS variables (rAF එකකින් batch කරනවා) ----- */
  let vx = 0, vy = 0, vs = 0, varRaf = 0;
  function pushVars() {
    varRaf = 0;
    root.style.setProperty("--px", vx.toFixed(3));
    root.style.setProperty("--py", vy.toFixed(3));
    root.style.setProperty("--scr", vs.toFixed(3));
  }
  function queueVars() { if (!varRaf) varRaf = requestAnimationFrame(pushVars); }

  /* ----- trail + lens elements ----- */
  const N = coarse ? 5 : 7;
  const ks = [0.36, 0.3, 0.26, 0.22, 0.19, 0.16, 0.13].slice(0, N);
  const head = coarse ? 30 : 38, tail = coarse ? 10 : 12;
  const from = [239, 68, 68], to = [250, 204, 21];

  document.body.insertAdjacentHTML(
    "beforeend",
    '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<filter id="ufc-goo"><feGaussianBlur in="SourceGraphic" stdDeviation="' + (coarse ? 6 : 9) + '" result="b"/>' +
    '<feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -10" result="g"/>' +
    '<feComposite in="SourceGraphic" in2="g" operator="atop"/></filter></defs></svg>'
  );

  const trail = document.createElement("div");
  trail.className = "fluid-trail";
  trail.setAttribute("aria-hidden", "true");
  const dots = [];
  for (let i = 0; i < N; i++) {
    const t = N > 1 ? i / (N - 1) : 0;
    const size = head - t * (head - tail);
    const c = from.map((v, j) => Math.round(v + (to[j] - v) * t));
    const d = document.createElement("i");
    d.style.width = d.style.height = size + "px";
    d.style.background = "rgb(" + c.join(",") + ")";
    trail.appendChild(d);
    dots.push({ el: d, x: tx, y: ty, k: ks[i] });
  }
  document.body.appendChild(trail);

  const lens = document.createElement("div");
  lens.className = "fluid-lens";
  lens.setAttribute("aria-hidden", "true");
  document.body.appendChild(lens);

  /* ----- animation loop (ඕන වෙලාවට පමණක් ධාවනය වෙනවා) ----- */
  function tick() {
    let moving = false;

    const ltx = tx, lty = ty + (touching ? LENS_OFFSET : 0);
    const nx = lx + (ltx - lx) * 0.2;
    const ny = ly + (lty - ly) * 0.2;
    const dx = nx - lx, dy = ny - ly;
    lx = nx; ly = ny;
    const sp = Math.hypot(dx, dy);
    const s = Math.min(sp / 38, 0.5);
    const a = (Math.atan2(dy, dx) * 180) / Math.PI;
    lens.style.transform =
      "translate3d(" + lx + "px," + ly + "px,0) translate(-50%,-50%) rotate(" + a + "deg) scale(" + (1 + s) + "," + (1 - s * 0.45) + ")";
    if (Math.hypot(ltx - lx, lty - ly) > 0.5) moving = true;

    let px = tx, py = ty;
    for (let i = 0; i < dots.length; i++) {
      const d = dots[i];
      d.x += (px - d.x) * d.k;
      d.y += (py - d.y) * d.k;
      d.el.style.transform = "translate3d(" + d.x + "px," + d.y + "px,0) translate(-50%,-50%)";
      if (Math.hypot(px - d.x, py - d.y) > 0.5) moving = true;
      px = d.x; py = d.y;
    }

    raf = moving ? requestAnimationFrame(tick) : 0;
  }
  function wake() { if (!raf) raf = requestAnimationFrame(tick); }

  function snap() {
    lx = tx; ly = ty + (touching ? LENS_OFFSET : 0);
    dots.forEach((d) => { d.x = tx; d.y = ty; });
  }
  function reveal() { clearTimeout(hideTimer); trail.classList.add("on"); }
  function conceal(delay) {
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => {
      trail.classList.remove("on");
      lens.classList.remove("show", "big");
    }, delay);
  }

  /* ----- shared move logic (mouse + touch) ----- */
  function move(x, y, target) {
    tx = x; ty = y;
    vx = x / window.innerWidth - 0.5;
    vy = y / window.innerHeight - 0.5;
    queueVars();

    if (target && target.closest) {
      const spot = target.closest(SPOT);
      if (spot) {
        const r = spot.getBoundingClientRect();
        spot.style.setProperty("--sx", x - r.left + "px");
        spot.style.setProperty("--sy", y - r.top + "px");
      }
      const isField = Boolean(target.closest(FIELD));
      lens.classList.toggle("show", !isField);
      lens.classList.toggle("big", !isField && Boolean(target.closest(INTERACTIVE)));
    }

    if (!trail.classList.contains("on")) snap();
    reveal();
    wake();
  }

  /* ----- mouse / pen ----- */
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch") return; // touch events වලින් handle කරනවා
    move(e.clientX, e.clientY, e.target);
  }, { passive: true });
  root.addEventListener("mouseleave", () => conceal(0));

  /* ----- touch (scroll කරද්දීත් ඇඟිල්ල පස්සෙන් යනවා) ----- */
  document.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    if (!t || (e.target.closest && e.target.closest(FIELD))) return;
    touching = true;
    move(t.clientX, t.clientY, e.target);
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    const t = e.touches[0];
    if (!t || !touching) return;
    move(t.clientX, t.clientY, document.elementFromPoint(t.clientX, t.clientY));
  }, { passive: true });

  function endTouch() {
    if (!touching) return;
    touching = false;
    conceal(650);
    wake();
  }
  document.addEventListener("touchend", endTouch, { passive: true });
  document.addEventListener("touchcancel", endTouch, { passive: true });

  /* ----- scroll: blobs scroll එකට අනුව ගලනවා ----- */
  window.addEventListener("scroll", () => {
    vs = Math.sin(window.scrollY / 380);
    queueVars();
  }, { passive: true });

  /* ----- phone එක ඇල කළාම blobs ගලනවා (Android; iPhone එකට අවසර ඕන නිසා නැහැ) ----- */
  if (coarse && "DeviceOrientationEvent" in window && typeof DeviceOrientationEvent.requestPermission !== "function") {
    let last = 0;
    const clamp = (n) => Math.max(-1, Math.min(1, n));
    window.addEventListener("deviceorientation", (e) => {
      if (touching || e.gamma == null || e.beta == null) return;
      const now = performance.now();
      if (now - last < 90) return;
      last = now;
      vx = clamp(e.gamma / 35) * 0.5;
      vy = clamp((e.beta - 50) / 35) * 0.5;
      queueVars();
    }, { passive: true });
  }

  /* ----- click / tap ripple ----- */
  document.addEventListener("pointerdown", (e) => {
    if (e.target.closest && e.target.closest(FIELD)) return;
    const r = document.createElement("span");
    r.className = "fluid-ripple";
    r.style.left = e.clientX + "px";
    r.style.top = e.clientY + "px";
    document.body.appendChild(r);
    setTimeout(() => r.remove(), 900);
  }, { passive: true });
})();

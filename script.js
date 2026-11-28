/* ===== මෙතනින් නම එක වරක් වෙනස් කරන්න / Change the name once here ===== */
const SOCIETY_NAME = "Unity For Children";
/* ======================================================================= */

/* ===== Google Apps Script Web App URL ===== */
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxYjW0GvehtZUmYMLDYBfr2IlvuWFVfuoeWaFn9IIfbMKetEMqLs6jzTaTvfOfMTTe1ig/exec";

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
   FLOATING DASHBOARD BUTTON (dashboard.html හැර අනෙක් සියලු pages වල)
   ===================================================== */
(function injectDashboardFab() {
  if (window.location.pathname.toLowerCase().includes("dashboard.html")) return;
  if (document.querySelector(".dashboard-fab")) return;

  const fab = document.createElement("a");
  fab.href = "dashboard.html";
  fab.className = "dashboard-fab";
  fab.setAttribute("aria-label", "Open Member Dashboard");
  fab.innerHTML = '<span class="fab-icon">📊</span><span>Dashboard</span>';
  document.body.appendChild(fab);
})();

/* ===== මෙතනින් නම එක වරක් වෙනස් කරන්න / Change the name once here ===== */
const SOCIETY_NAME = "Unity For Children";
/* ======================================================================= */

function applySocietyBranding() {
  document.querySelectorAll(".society-name").forEach((el) => {
    if (el.textContent !== SOCIETY_NAME) {
      el.textContent = SOCIETY_NAME;
    }
  });

  if (document.title && document.title.includes("[Society Name]")) {
    document.title = document.title.replaceAll("[Society Name]", SOCIETY_NAME);
  }

  document.querySelectorAll(".year").forEach((el) => {
    const yr = String(new Date().getFullYear());
    if (el.textContent !== yr) {
      el.textContent = yr;
    }
  });
}

applySocietyBranding();
document.addEventListener("DOMContentLoaded", applySocietyBranding);
window.addEventListener("load", applySocietyBranding);

// පිටුවේ ඕනෑම තැනක පස්සෙන් .society-name එකක් හැදුණත් ඉබේම replace කරනවා
if ("MutationObserver" in window) {
  const startObs = () => {
    if (!document.body) return;
    const obs = new MutationObserver(() => applySocietyBranding());
    obs.observe(document.body, { childList: true, subtree: true });
  };
  if (document.body) startObs();
  else document.addEventListener("DOMContentLoaded", startObs);
}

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

// දැනටමත් log වෙලා ඉන්න කෙනෙක් portal page එකට ආවොත් profile.html එකට යවනවා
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

// mobile menu + events filter + portal tabs (DOM ready වුණාමත් sure කරනවා)
function initPageControls() {
  applySocietyBranding();
  syncAuthNav();

  const btn = document.querySelector(".menu-btn");
  const nav = document.querySelector("nav");
  if (btn && nav && !btn.dataset.bound) {
    btn.dataset.bound = "1";
    btn.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open);
    });
  }

  document.querySelectorAll(".chip").forEach((chip) => {
    if (chip.dataset.bound) return;
    chip.dataset.bound = "1";
    chip.addEventListener("click", () => {
      document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c === chip));
      const f = chip.dataset.filter;
      document.querySelectorAll("[data-kind]").forEach((el) => {
        el.classList.toggle("hidden", f !== "all" && el.dataset.kind !== f);
      });
    });
  });

  const tabs = document.querySelectorAll(".tab");
  function showTab(name) {
    tabs.forEach((t) => t.setAttribute("aria-selected", t.dataset.tab === name));
    document.querySelectorAll("form[data-panel]").forEach((f) => {
      f.classList.toggle("hidden", f.dataset.panel !== name);
    });
  }
  tabs.forEach((t) => {
    if (t.dataset.bound) return;
    t.dataset.bound = "1";
    t.addEventListener("click", () => showTab(t.dataset.tab));
  });
  document.querySelectorAll("[data-goto]").forEach((a) => {
    if (a.dataset.bound) return;
    a.dataset.bound = "1";
    a.addEventListener("click", (e) => {
      e.preventDefault();
      showTab(a.dataset.goto);
    });
  });
  if (location.hash === "#register") showTab("register");
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initPageControls);
} else {
  initPageControls();
}

function say(form, text, ok) {
  const m = form ? form.querySelector(".msg") : null;
  if (!m) return;
  m.className = "msg " + (ok ? "ok" : "err");
  m.textContent = text;
}

/* =====================================================
   ANIMATIONS
   ===================================================== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function initAnimationsAndBar() {
  if (!document.body) return;

  if (!document.getElementById("progress")) {
    const bar = document.createElement("div");
    bar.id = "progress";
    document.body.appendChild(bar);

    function updateBar() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      bar.style.transform = "scaleX(" + (max > 0 ? h.scrollTop / max : 0) + ")";
    }
    window.addEventListener("scroll", updateBar, { passive: true });
    updateBar();
  }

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

  const targets = document.querySelectorAll(
    ".grid-2 > div, .stat, .board-head, .notice, .mission, .values div, .cards .card, section h2, .auth"
  );
  if (!reduceMotion && "IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in-view");
        if (e.target.classList.contains("stat")) countUp(e.target.querySelector("b"));
        io.unobserve(e.target);
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

    const seen = new Map();
    targets.forEach((el) => {
      if (el.classList.contains("reveal")) return;
      const i = seen.get(el.parentElement) || 0;
      seen.set(el.parentElement, i + 1);
      el.style.setProperty("--d", Math.min(i * 0.1, 0.6) + "s");
      el.classList.add("reveal");
      io.observe(el);
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAnimationsAndBar);
} else {
  initAnimationsAndBar();
}

document.querySelectorAll(".chip").forEach((chip) => chip.addEventListener("click", () => {
  if (reduceMotion) return;
  document.querySelectorAll("[data-kind]").forEach((el) => {
    el.classList.remove("pop");
    if (!el.classList.contains("hidden")) { void el.offsetWidth; el.classList.add("pop"); }
  });
}));

/* =====================================================
   GOOGLE SHEETS PORTAL (REGISTER & LOGIN)
   ===================================================== */
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxYjW0GvehtZUmYMLDYBfr2IlvuWFVfuoeWaFn9IIfbMKetEMqLs6jzTaTvfOfMTTe1ig/exec";

function initAuthForms() {
  const loginForm = document.querySelector('form[data-panel="login"]');
  const registerForm = document.querySelector('form[data-panel="register"]');

  if (registerForm && !registerForm.dataset.bound) {
    registerForm.dataset.bound = "1";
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

      try {
        const response = await fetch(WEB_APP_URL, {
          method: "POST",
          body: JSON.stringify({
            action: "register",
            name,
            email,
            phone,
            password
          })
        });

        const result = await response.json();
        const isOk = result.status === "success";
        say(registerForm, result.message, isOk);

        if (isOk) {
          registerForm.reset();
        }
      } catch (err) {
        say(registerForm, "Network error. Please try again.", false);
      }
    });
  }

  if (loginForm && !loginForm.dataset.bound) {
    loginForm.dataset.bound = "1";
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

      try {
        const response = await fetch(WEB_APP_URL, {
          method: "POST",
          body: JSON.stringify({
            action: "login",
            email: emailOrUser,
            password
          })
        });

        const result = await response.json();
        const isOk = result.status === "success";
        say(loginForm, result.message, isOk);

        if (isOk) {
          const userSession = {
            name: result.name,
            email: result.email || emailOrUser,
            phone: result.phone || "",
            remember
          };
          localStorage.setItem("ufc_member", JSON.stringify(userSession));
          syncAuthNav();
          window.location.href = "profile.html";
        }
      } catch (err) {
        say(loginForm, "Network error. Please try again.", false);
      }
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAuthForms);
} else {
  initAuthForms();
}

// Auto-inject Liquid Glass Dashboard Button on all pages (except dashboard.html itself)
(function injectDashboardFab() {
  if (window.location.pathname.toLowerCase().includes("dashboard.html")) return;

  function addFab() {
    if (!document.body || document.querySelector(".dashboard-fab")) return;
    const fab = document.createElement("a");
    fab.href = "dashboard.html";
    fab.className = "dashboard-fab";
    fab.setAttribute("aria-label", "Open Member Dashboard");
    fab.innerHTML = `<span class="fab-icon">📊</span><span>Dashboard</span>`;
    document.body.appendChild(fab);
  }

  if (document.body) {
    addFab();
  } else {
    document.addEventListener("DOMContentLoaded", addFab);
  }
})();

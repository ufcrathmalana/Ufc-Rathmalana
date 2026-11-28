/* ===== මෙතනින් නම එක වරක් වෙනස් කරන්න / Change the name once here ===== */
const SOCIETY_NAME = "Unity For Children";
/* ======================================================================= */

document.querySelectorAll(".society-name").forEach(el => el.textContent = SOCIETY_NAME);
document.title = document.title.replace("[Society Name]", SOCIETY_NAME);
document.querySelectorAll(".year").forEach(el => el.textContent = new Date().getFullYear());

// mobile menu
const btn = document.querySelector(".menu-btn"), nav = document.querySelector("nav");
if (btn) btn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  btn.setAttribute("aria-expanded", open);
});

// events filter
document.querySelectorAll(".chip").forEach(chip => chip.addEventListener("click", () => {
  document.querySelectorAll(".chip").forEach(c => c.setAttribute("aria-pressed", c === chip));
  const f = chip.dataset.filter;
  document.querySelectorAll("[data-kind]").forEach(el => el.classList.toggle("hidden", f !== "all" && el.dataset.kind !== f));
}));

// portal tabs
const tabs = document.querySelectorAll(".tab");
function showTab(name) {
  tabs.forEach(t => t.setAttribute("aria-selected", t.dataset.tab === name));
  document.querySelectorAll("form[data-panel]").forEach(f => f.classList.toggle("hidden", f.dataset.panel !== name));
}
tabs.forEach(t => t.addEventListener("click", () => showTab(t.dataset.tab)));
document.querySelectorAll("[data-goto]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); showTab(a.dataset.goto); }));
if (location.hash === "#register") showTab("register");

function say(form, text, ok) {
  const m = form.querySelector(".msg");
  m.className = "msg " + (ok ? "ok" : "err");
  m.textContent = text;
}

document.querySelectorAll("form[data-panel]").forEach(form => form.addEventListener("submit", e => {
  e.preventDefault();
  const d = Object.fromEntries(new FormData(form));
  if (form.dataset.panel === "register") {
    if (!/^[+\d][\d\s-]{6,}$/.test(d.phone)) return say(form, "Please enter a valid phone number.", false);
    if (d.password.length < 8) return say(form, "Password must be at least 8 characters.", false);
    if (d.password !== d.confirm) return say(form, "Passwords do not match.", false);
  }
  /* TODO: මෙතැනින් ඔබේ backend/API එකට data යවන්න (fetch("/api/..."))
     Send the data to your backend here. Until then this is a front-end demo only. */
  say(form, "Form looks good! (Demo only: connect a backend to save members and enable real login.)", true);
}));

/* =====================================================
   ANIMATIONS
   ===================================================== */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// scroll progress bar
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

// count-up numbers for the stats (e.g. 40+ -> counts 0..40 then shows +)
function countUp(el) {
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
if (reduceMotion || !("IntersectionObserver" in window)) {
  // no animation: leave everything visible
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting) return;
      e.target.classList.add("in-view");
      if (e.target.classList.contains("stat")) countUp(e.target.querySelector("b"));
      io.unobserve(e.target);
    });
  }, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });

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

// events filter: cards pop in again when shown
document.querySelectorAll(".chip").forEach((chip) => chip.addEventListener("click", () => {
  if (reduceMotion) return;
  document.querySelectorAll("[data-kind]").forEach((el) => {
    el.classList.remove("pop");
    if (!el.classList.contains("hidden")) { void el.offsetWidth; el.classList.add("pop"); }
  });
}));

const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbxYjW0GvehtZUmYMLDYBfr2IlvuWFVfuoeWaFn9IIfbMKetEMqLs6jzTaTvfOfMTTe1ig/exec";

const loginForm = document.querySelector('form[data-panel="login"]');
const registerForm = document.querySelector('form[data-panel="register"]');

function setFormMessage(form, text, type = "info") {
  const msgEl = form ? form.querySelector(".msg") : null;
  if (!msgEl) return;
  msgEl.textContent = text;
  msgEl.style.color =
    type === "error" ? "#ff3b3b" : type === "success" ? "#ffd000" : "#e5e7eb";
}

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
      setFormMessage(registerForm, "Please fill in all fields.", "error");
      return;
    }

    if (password.length < 8) {
      setFormMessage(registerForm, "Password must be at least 8 characters.", "error");
      return;
    }

    if (password !== confirmPassword) {
      setFormMessage(registerForm, "Passwords do not match.", "error");
      return;
    }

    setFormMessage(registerForm, "Submitting registration...", "info");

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
      setFormMessage(registerForm, result.message, isOk ? "success" : "error");

      if (isOk) {
        registerForm.reset();
      }
    } catch (err) {
      setFormMessage(registerForm, "Network error. Please try again.", "error");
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
      setFormMessage(loginForm, "Please enter your email and password.", "error");
      return;
    }

    setFormMessage(loginForm, "Logging in...", "info");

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
      setFormMessage(loginForm, result.message, isOk ? "success" : "error");

      if (isOk) {
        const userSession = {
          name: result.name,
          email: emailOrUser,
          remember
        };
        localStorage.setItem("ufcMemberSession", JSON.stringify(userSession));
      }
    } catch (err) {
      setFormMessage(loginForm, "Network error. Please try again.", "error");
    }
  });
}

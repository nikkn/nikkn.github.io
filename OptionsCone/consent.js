/* Consent banner for Microsoft Clarity on the OptionsCone pages.
   Clarity is loaded only after "Accept". The choice is kept in localStorage ("oc-consent": granted / denied).
   "Cookie settings" in the footer opens the banner again. */
(function () {
  var KEY = "oc-consent", CLARITY_ID = "zneonl9m9k";
  var legal = "/OptionsCone/legal.html";

  function get() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function put(v) { try { localStorage.setItem(KEY, v); } catch (e) {} }

  function loadClarity() {
    if (window.__ocClarity) return;
    window.__ocClarity = true;
    (function (c, l, a, r, i, t, y) {
      c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
      t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
      y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
    })(window, document, "clarity", "script", CLARITY_ID);
    window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "granted" });
  }

  function dropCookies() {
    ["_clck", "_clsk", "CLID", "ANONCHK", "MR", "MUID", "SM"].forEach(function (n) {
      document.cookie = n + "=; Max-Age=0; path=/";
      document.cookie = n + "=; Max-Age=0; path=/; domain=." + location.hostname.replace(/^www\./, "");
    });
  }

  var css = ".oc-consent{position:fixed;left:16px;right:16px;bottom:16px;z-index:1000;max-width:560px;margin:0 auto;" +
    "background:var(--panel,#fff);color:var(--ink,#12130f);border:1px solid var(--line-2,#cfcec2);border-radius:6px;" +
    "box-shadow:0 6px 24px rgba(0,0,0,.14);padding:16px 18px;font:15px/1.5 var(--sans,system-ui,sans-serif)}" +
    ".oc-consent p{margin:0 0 12px;color:var(--ink-2,#4a4b43)}" +
    ".oc-consent strong{color:var(--ink,#12130f)}" +
    ".oc-consent .oc-row{display:flex;gap:10px;flex-wrap:wrap}" +
    ".oc-consent button{flex:1 1 140px;font:600 15px/1 var(--sans,system-ui,sans-serif);padding:11px 16px;border-radius:4px;" +
    "cursor:pointer;border:1px solid var(--line-2,#cfcec2);background:var(--panel,#fff);color:var(--ink,#12130f)}" +
    ".oc-consent button:hover{border-color:var(--ink-3,#7d7e74)}";

  function banner() {
    if (document.querySelector(".oc-consent")) return;
    if (!document.getElementById("oc-consent-css")) {
      var s = document.createElement("style"); s.id = "oc-consent-css"; s.textContent = css; document.head.appendChild(s);
    }
    var d = document.createElement("div");
    d.className = "oc-consent"; d.setAttribute("role", "dialog"); d.setAttribute("aria-label", "Cookie settings");
    d.innerHTML = "<p><strong>Cookies.</strong> We use cookies and Microsoft Clarity to understand how visitors use " +
      "this site and to improve it. You can change your choice at any time under &ldquo;Cookie settings&rdquo;. " +
      "<a href=\"" + legal + "#clarity\">Privacy</a></p>" +
      "<div class=\"oc-row\"><button type=\"button\" data-v=\"granted\">Accept</button>" +
      "<button type=\"button\" data-v=\"denied\">Decline</button></div>";
    d.addEventListener("click", function (e) {
      var v = e.target.getAttribute && e.target.getAttribute("data-v");
      if (!v) return;
      var was = get();
      put(v);
      d.parentNode.removeChild(d);
      if (v === "granted") loadClarity();
      else if (was === "granted") {
        if (window.clarity) window.clarity("consentv2", { ad_Storage: "denied", analytics_Storage: "denied" });
        dropCookies();
        location.reload();
      }
    });
    document.body.appendChild(d);
  }

  function footerLink() {
    var a = document.querySelector('.site-foot a[href$="legal.html"]');
    if (!a || document.getElementById("oc-cookie-link")) return;
    var l = document.createElement("a");
    l.id = "oc-cookie-link"; l.href = "#"; l.rel = "nofollow"; l.textContent = "Cookie settings";
    l.addEventListener("click", function (e) { e.preventDefault(); banner(); });
    a.parentNode.insertBefore(document.createTextNode(" · "), a.nextSibling);
    a.parentNode.insertBefore(l, a.nextSibling.nextSibling);
  }

  // Pause: until this date no banner, no footer link and no Clarity, for anyone. Delete the line to end it early.
  var PAUSE_UNTIL = "2026-12-15";

  function start() {
    if (new Date() < new Date(PAUSE_UNTIL + "T00:00:00Z")) return;
    footerLink();
    var v = get();
    if (v === "granted") loadClarity();
    else if (v !== "denied") banner();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();

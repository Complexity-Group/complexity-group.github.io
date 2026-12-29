// Counts visits with Google Analytics. Every page of the site and every tool loads this one file,
// except No-Look Hoops, which is a game for children.
// ID is the Measurement ID of the web data stream in Google Analytics. While it is empty, nothing is
// loaded, stored, or shown.
(() => {
  const ID = "G-8M03SBKKCM";
  const HOST = "www.complexitygroup.org"; // copies of the pages at other addresses are not counted
  const KEY = "cg-analytics"; // the visitor's choice, "yes" or "no", kept in their browser
  if (!/^G-[A-Z0-9]+$/.test(ID) || location.hostname !== HOST) return;

  // Visitors in Europe are asked first. The time zone of the device stands in for the country.
  let zone = "";
  try { zone = Intl.DateTimeFormat().resolvedOptions().timeZone || ""; } catch {}
  const europe = /^(Europe\/|Arctic\/|Atlantic\/(Azores|Canary|Faroe|Madeira|Reykjavik)|Africa\/Ceuta|Asia\/(Nicosia|Famagusta)|America\/(Cayenne|Guadeloupe|Martinique|Marigot)|Indian\/(Reunion|Mayotte))/.test(zone);
  // The countries of the European Economic Area, the United Kingdom, and Switzerland, for Google's own check of location.
  const REGION = "AT BE BG HR CY CZ DK EE FI FR DE GR HU IS IE IT LV LI LT LU MT NL NO PL PT RO SK SI ES SE GB CH".split(" ");

  let choice = null;
  try { choice = localStorage.getItem(KEY); } catch {}
  let loaded = false;

  function load() {
    if (loaded) return;
    loaded = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { dataLayer.push(arguments); };
    const off = { ad_storage: "denied", ad_user_data: "denied", ad_personalization: "denied" };
    gtag("consent", "default", { ...off, analytics_storage: "granted" });
    if (choice !== "yes") gtag("consent", "default", { ...off, analytics_storage: "denied", region: REGION });
    gtag("js", new Date());
    gtag("config", ID, { allow_google_signals: false, allow_ad_personalization_signals: false });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + ID;
    document.head.append(s);
  }

  function forget() {
    window["ga-disable-" + ID] = true;
    for (const c of document.cookie.split("; ")) {
      const name = c.split("=")[0];
      if (!name.startsWith("_ga")) continue;
      for (const d of ["", "; domain=" + HOST, "; domain=.complexitygroup.org"])
        document.cookie = name + "=; path=/; expires=Thu, 01 Jan 1970 00:00:00 GMT" + d;
    }
  }

  function choose(yes) {
    choice = yes ? "yes" : "no";
    try { localStorage.setItem(KEY, choice); } catch {}
    if (yes) { window["ga-disable-" + ID] = false; load(); } else forget();
    document.getElementById("cg-consent")?.remove();
    show();
  }

  function ask() {
    const box = document.createElement("section");
    box.id = "cg-consent";
    box.setAttribute("aria-label", "Cookies");
    box.innerHTML = `<style>
#cg-consent{position:fixed;z-index:2147483000;left:16px;bottom:16px;box-sizing:border-box;width:min(400px,calc(100vw - 32px));padding:20px;background:#ebe8e1;color:#22211d;border:1px solid #5c5950;font:400 15px/1.5 Manrope,system-ui,"Segoe UI",Arial,sans-serif;text-align:left}
#cg-consent p{margin:0 0 16px;font:inherit;color:inherit}#cg-consent a{color:#006b45}
#cg-consent div{display:grid;grid-template-columns:1fr 1fr;gap:12px}
#cg-consent button{all:unset;box-sizing:border-box;min-height:44px;display:grid;place-items:center;border:1px solid #22211d;font-weight:600;cursor:pointer}
#cg-consent button:hover{background:#22211d;color:#ebe8e1}#cg-consent :focus-visible{outline:3px solid #006b45;outline-offset:3px}
</style><p>May we use Google Analytics cookies to learn which pages people visit? We do not use them for advertising. <a href="/privacy/">Privacy</a></p><div><button type="button">Decline</button><button type="button">Accept</button></div>`;
    const [no, yes] = box.querySelectorAll("button");
    no.onclick = () => choose(false);
    yes.onclick = () => choose(true);
    document.body.append(box);
  }

  // The choice on the Privacy page.
  function show() {
    const place = document.getElementById("analytics-choice");
    if (!place) return;
    const on = loaded && choice !== "no" && !(navigator.globalPrivacyControl && choice !== "yes");
    place.hidden = false;
    place.querySelector("p").textContent = on ? "Google Analytics is on in this browser." : "Google Analytics is off in this browser.";
    const b = place.querySelector("button");
    b.textContent = on ? "Turn it off" : "Turn it on";
    b.onclick = () => choose(!on);
  }

  function start() {
    // A browser that sends the Global Privacy Control signal counts as a no, unless the visitor said yes here.
    if (choice === "no" || (navigator.globalPrivacyControl && choice !== "yes")) forget();
    else if (choice === "yes" || !europe) load();
    else ask();
    show();
    // Three actions that Google Analytics does not name by itself.
    document.addEventListener("click", e => {
      const a = e.target.closest?.("a[href]");
      if (!a || !loaded || choice === "no") return;
      const name = a.href.startsWith("https://www.paypal.com/donate") ? "donate_click"
        : a.href.startsWith("https://calendar.app.google/") ? "booking_click"
        : a.href.startsWith("mailto:") ? "email_click" : "";
      if (name) gtag("event", name);
    });
  }
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);
})();

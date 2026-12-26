import "@fontsource/barlow/latin-600.css";
import "@fontsource/barlow/latin-800.css";
import "@fontsource/barlow/latin-900-italic.css";
import "@fontsource/barlow-condensed/latin-800.css";
import "@fontsource/anton/latin-400.css";
import "./style.css";

const standalone = matchMedia("(display-mode: standalone)");
standalone.addEventListener("change", () => location.reload());

if (import.meta.env.PROD && "serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js").catch(console.error);
}

if (standalone.matches || navigator.standalone === true) {
  import("./src.js");
} else {
  const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const steps = apple
    ? `In Safari, tap&nbsp;<svg role="img" aria-label="Share" width="22" height="26"
        viewBox="0 0 22 26" fill="none" stroke="#007aff" style="stroke-width:1.7"
        stroke-linecap="round" stroke-linejoin="round">
        <path d="M7 8H2v16h18V8h-5M11 16V2m-4 4 4-4 4 4"/>
      </svg> then <strong>“Add to Home Screen”</strong>. If shown, turn on Open as Web App and tap Add.`
    : /Android/.test(navigator.userAgent)
      ? "Open in Chrome, tap ⋮, then Add to Home screen → Install."
      : "Open in Chrome or Edge and choose Install TheSpeed in the address bar or browser menu.";
  document.querySelector("#app").innerHTML = `
    <main class="splash install">
      <img src="/icon-192.png" alt="" width="104" height="104">
      <div class="logo">The<span>Speed</span></div>
      <section class="box">
        <h1>Install TheSpeed</h1>
        <p>${steps}</p>
        <button class="action box" hidden>Install App ↓</button>
      </section>
      <strong>Already installed? Open TheSpeed from your app icon.</strong>
    </main>`;
  const button = document.querySelector(".install button");
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    button.hidden = false;
    button.onclick = () => {
      button.hidden = true;
      event.prompt();
    };
  });
  window.addEventListener("appinstalled", () => {
    document.querySelector(".install section").innerHTML = "<h1>Installed!</h1>";
    document.querySelector(".install strong").textContent = "Open TheSpeed from your app icon.";
  });
}

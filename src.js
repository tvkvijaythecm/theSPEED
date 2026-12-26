import {
  createElement,
  Menu,
  Bell,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  House,
  Gauge,
  ChartPie,
  Wrench,
  Ellipsis,
  History,
  Wifi,
  Activity,
  Gamepad2,
  BatteryFull,
  Database,
  ChevronRight,
  Settings,
  Info,
  LifeBuoy,
  Signal,
  Globe,
  Trash2,
  Zap,
} from "lucide";
const app = document.querySelector("#app"),
  icon = (i) => createElement(i).outerHTML;
const logo = '<div class="logo">The<span>Speed</span></div>';
const tools = [
  ["Test History", History, "#ffdf37"],
  ["WiFi Detector", Wifi, "#71e8ff"],
  ["Diagnostics", Activity, "#ff9bbd"],
  ["Ping Monitor", Gamepad2, "#bfabff"],
  ["Data Usage", Database, "#96f58f"],
  ["Battery Monitor", BatteryFull, "#ffab65"],
];
const nav = [
  ["Home", House],
  ["Test", Gauge],
  ["Usage", ChartPie],
  ["Tools", Wrench],
  ["More", Ellipsis],
];
const names = [
  "Home",
  "Speed Test",
  "Data Usage",
  "Tools",
  "More",
  ...tools.map((t) => t[0]),
  "Network Quality",
  "Usage Record",
  "Settings",
  "About the Developer",
  "Help / Contact",
  "Welcome",
  "Notifications",
];
const online = () => navigator.onLine,
  net = navigator.connection;
const connection = () =>
  ({ wifi: "Wi-Fi", cellular: "Mobile", ethernet: "Ethernet" })[net?.type] ||
  null;
const records = JSON.parse(localStorage.tests || "[]");
let page = 16,
  stack = [],
  generation = 0,
  battery,
  filter = "All",
  period = 0,
  offset = 0,
  busy = false,
  controller;
const button = (id, label, cls = "") =>
  `<button class="${cls}" data-go="${id}">${label}</button>`;
const action = (id, title) =>
  button(id, title + icon(ArrowRight), "box action");
const row = (title, value = "", i) =>
  `<div class="box row">${i ? icon(i) : ""}<span>${title}</span><b>${value}</b></div>`;
const link = (id, i) =>
  button(
    id,
    icon(i) + "<span>" + names[id] + "</span>" + icon(ChevronRight),
    "box row",
  );
const panel = (title, value, clr = "#96f58f") =>
  `<div class="box center" style="--bg:${clr}">${title}<strong class="big">${value}</strong></div>`;
const tabs = (items, selected) =>
  '<div class="tabs">' +
  items
    .map((v, i) => button("tab" + i, v, i === selected ? "active" : ""))
    .join("") +
  "</div>";
function dial(angle = 43) {
  return `<svg class="dial" viewBox="0 0 220 180" fill="none" stroke="#101010" stroke-width="5">
 <path fill="#101010" d="M18 146 A96 96 0 1 1 202 146Z" transform="translate(2 5)"/>
 <path fill="#fffaf0" d="M18 146 A96 96 0 1 1 202 146Z"/>
 ${["#62ed55", "#a0f44e", "#ffea22", "#ff9c24", "#ff3946"].map((c, i) => `<path transform="rotate(${i * 43 - 17.5} 110 118)" d="M17 118 A93 93 0 0 1 42 54 L59 70 A70 70 0 0 0 40 118Z" fill="${c}" style="stroke-width:4"/>`).join("")}
 ${Array.from({ length: 11 }, (_, i) => `<path transform="rotate(${i * 21.5 - 107.5} 110 118)" d="M110 55v${i % 2 ? 7 : 13}" stroke-linecap="round"/>`).join("")}
 <g transform="rotate(${angle} 110 118)" fill="#101010"><path d="M101 118L110 54L119 118Z"/><circle cx="110" cy="118" r="14"/><circle cx="110" cy="118" r="5" fill="white"/></g>
 <rect x="67" y="139" width="86" height="27" rx="7" fill="#101010"/><text x="110" y="159" text-anchor="middle" stroke="none" fill="white" style="font:800 20px Barlow">Mbps</text></svg>`;
}
const grid = () =>
  '<div class="grid">' +
  tools
    .map(
      ([title, i, c], k) =>
        `<button class="box tile" style="--bg:${c}" data-go="${5 + k}"><div class="flex">${icon(i) + icon(ArrowUpRight)}</div>${title}</button>`,
    )
    .join("") +
  "</div>";
function home() {
  return `<div class="status"><span><i class="dot" style="background:${online() ? "" : "#ff4343"}"></i>${online() ? "Online" : "Offline"}</span>${button(11, icon(connection() === "Mobile" ? Signal : Wifi) + (connection() || "Network Quality") + icon(ChevronRight))}</div>
 <button data-go="start" class="box hero">${dial()}<strong>Speed Test</strong><small>Check your internet speed</small><span class="box action">Start Test ${icon(ArrowRight)}</span></button>
 <h2>Quick Tools</h2>${grid()}`;
}
const types = ["All", "Wi-Fi", "Mobile", "Ethernet"];
const size = (n) =>
  n >= 1e9 ? (n / 1e9).toFixed(2) + " GB" : +(n / 1e6).toFixed(2) + " MB";
const date = (t) =>
  new Date(t).toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
function chart(title, values) {
  if (!values.length) return "";
  const peak = Math.max(1, ...values);
  return (
    '<div class="box plot">' +
    title +
    "<div>" +
    values
      .map(
        (v) =>
          `<span style="height:${Math.max(2, (100 * v) / peak)}%"><small>${+v.toFixed(1)}</small></span>`,
      )
      .join("") +
    "</div></div>"
  );
}
function usage() {
  let list = records,
    head = "";
  if (page === 12) {
    let start = new Date();
    start.setHours(0, 0, 0, 0);
    if (period === 2) {
      start.setDate(1);
      start.setMonth(start.getMonth() - offset);
    } else
      start.setDate(
        start.getDate() -
          (period ? ((start.getDay() + 6) % 7) + offset * 7 : offset),
      );
    let end = new Date(start);
    if (period === 2) end.setMonth(end.getMonth() + 1);
    else end.setDate(end.getDate() + (period ? 7 : 1));
    list = list.filter((x) => x.t >= start && x.t < end);
    head =
      tabs(["Daily", "Weekly", "Monthly"], period) +
      '<div class="flex">' +
      button("prev", icon(ArrowLeft)) +
      date(start) +
      (period ? " – " + date(end - 1) : "") +
      (offset ? button("next", icon(ArrowRight)) : "<span></span>") +
      "</div>";
  }
  const total = (k) =>
    list.reduce((n, x) => n + (!k || x.type === k ? x.bytes : 0), 0);
  const days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - 6 + i);
    return (
      records.reduce(
        (sum, x) => sum + (date(x.t) === date(d) ? x.bytes : 0),
        0,
      ) / 1e6
    );
  });
  const limit = Number(localStorage.limit);
  const month = new Date();
  month.setDate(1);
  month.setHours(0, 0, 0, 0);
  const used =
    records.reduce((n, x) => n + (x.t >= month ? x.bytes : 0), 0) / 1e6;
  if (page !== 12 && limit)
    head +=
      row("This month", used + " / " + limit + " MB") +
      (used >= limit ? "<p>Monthly test data limit reached.</p>" : "");
  return (
    head +
    panel("Speed test data", size(total()), "#71e8ff") +
    types
      .slice(1)
      .map((k) => row(k, size(total(k))))
      .join("") +
    "<p>Completed test payloads only. Your browser may hide the connection type. Device-wide totals are in system settings.</p>" +
    (page === 12 ? chart("Last 7 days • MB", days) : "") +
    (page === 2 || page === 9 ? action(12, "View Usage Record") : "")
  );
}
function results(x) {
  return (
    panel("Download • Mbps", x.down, "#96f58f") +
    row("Upload", x.up + " Mbps") +
    row("HTTP ping", x.ping + " ms") +
    row(types.slice(1).includes(x.type) ? x.type : "Test data", size(x.bytes))
  );
}
function batterySummary() {
  if (!battery) return "";
  const status = battery.charging
    ? (battery.level === 1 ? "Fully charged" : "Charging")
    : "On battery";
  return row(status, Math.round(battery.level * 100) + "%", battery.charging ? Zap : BatteryFull);
}

function batteryMonitor() {
  if (!battery) {
    const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
      (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    return panel("Battery", icon(BatteryFull)) + (apple
      ? "<h2>Show battery percentage</h2><p>iOS keeps battery readings private. Open <strong>Settings → Battery → Battery Percentage</strong> to see your charge in the status bar during tests.</p><p>You can also open Control Center to check your charge.</p>"
      : "<p>This device doesn’t share battery readings with TheSpeed. Check Settings → Battery for charge details.</p>");
  }
  const percent = Math.round(battery.level * 100);
  const seconds = battery.charging ? battery.chargingTime : battery.dischargingTime;
  return panel("Battery level", percent + "%", percent <= 20 ? "#ffab65" : "#96f58f") +
    `<progress aria-label="Battery charge" max="100" value="${percent}"></progress>` +
    batterySummary() +
    (Number.isFinite(seconds) && seconds > 0
      ? row(battery.charging ? "Time to full" : "Estimated time left", Math.ceil(seconds / 60) + " min")
      : "");
}

function content() {
  switch (page) {
    case 0:
      return home();
    case 1:
      return (
        '<div id="result">' +
        dial(-105) +
        panel("Download • Mbps", "—", "#71e8ff") +
        '</div><div id="power">' + batterySummary() +
        "</div><p>Each speed test uses up to " +
        (localStorage.light ? 2 : 12) +
        " MB.</p>" +
        action("run", "Start Test") +
        link(5, History)
      );
    case 2:
    case 12:
      return usage();
    case 3:
      return grid() + link(11, Signal);
    case 4:
      return (
        link(13, Settings) +
        link(17, Bell) +
        link(14, Info) +
        link(15, LifeBuoy)
      );
    case 5: {
      const matches = records.filter(
        (x) => filter === "All" || x.type === filter,
      );
      return (
        tabs(types.slice(0, 3), types.indexOf(filter)) +
        chart(
          "Recent downloads • Mbps",
          matches
            .slice(0, 5)
            .reverse()
            .map((x) => x.down),
        ) +
        (matches
          .map(
            (x) =>
              "<h2>" +
              date(x.t) +
              " · " +
              new Date(x.t).toLocaleTimeString() +
              "</h2>" +
              results(x),
          )
          .join("") || "<p>No matching speed tests yet.</p>") +
        action(1, "Speed Test")
      );
    }
    case 6:
      return (
        panel("Wi-Fi settings", connection() || icon(Wifi), "#71e8ff") +
        "<p>Browsers cannot scan nearby Wi-Fi networks or read network names and signal strength. Open Settings → Wi-Fi on your device to compare networks and connect.</p>" +
        link(11, Signal)
      );
    case 7:
      return (
        panel("Network diagnostics", icon(Activity), "#ff9bbd") +
        '<div id="result">Check server reachability, latency and stability over five requests.</div>' +
        action("diagnose", "Run Diagnostics")
      );
    case 8:
      return (
        '<h2>Choose a target</h2><select id="target"><option value="">TheSpeed server</option><option value="https://discord.com">Discord</option><option value="https://store.steampowered.com">Steam</option><option value="custom">Custom HTTPS origin</option></select><input hidden id="custom" placeholder="https://example.com" aria-label="Custom origin"><div id="result">' +
        panel("HTTP latency", "— ms", "#bfabff") +
        "</div><p>Measures web response time every two seconds, including connection overhead. Game server ping can differ.</p>" +
        action("ping", "Start Ping")
      );
    case 9:
      return usage();
    case 10:
      return batteryMonitor();
    case 11:
      return (
        panel("Network status", online() ? "Online" : "Offline") +
        (connection() ? row("Connection", connection()) : "") +
        (net?.effectiveType ? row("Effective network", net.effectiveType.toUpperCase()) : "") +
        (net?.downlink ? row("Estimated download", net.downlink + " Mbps") : "") +
        (net?.rtt ? row("Estimated RTT", net.rtt + " ms") : "") +
        action(7, "Check Stability")
      );
    case 13:
      return (
        '<h2>Monthly test data alert</h2><input id="limit" type="number" min="0" placeholder="MB, zero to disable" value="' +
        (Number(localStorage.limit) || "") +
        '">' +
        button("save", "Save Alert", "box action") +
        button(
          "light",
          "Low data test (2 MB)<b>" +
            (localStorage.light ? "On" : "Off") +
            "</b>",
          "box row",
        ) +
        button("clear", icon(Trash2) + "Clear Test History", "box row") +
        link(14, Info) +
        link(16, Zap)
      );
    case 14:
      return (
        '<div class="center">' +
        logo +
        "</div>" +
        row("Developer", "Suresh Kaleyanna") +
        row("Version", "1.0.0") +
        '<p>A lightweight internet speed meter. Your results stay on this device.</p><a href="mailto:hello@suresh.app">hello@suresh.app</a>'
      );
    case 15:
      return '<h2>How do I test my speed?</h2><p>Pause large transfers, choose Test and tap Start Test. Compare repeat measurements in Test History.</p><h2>Why do results vary?</h2><p>Server distance, congestion and VPNs affect throughput. Try Diagnostics to check response times.</p><h2>Contact support</h2><a href="mailto:hello@suresh.app">hello@suresh.app</a>';
    case 17:
      return records.length
        ? "<h2>Last test completed</h2>" +
            date(records[0].t) +
            results(records[0])
        : "<p>No speed test notifications yet.</p>";
  }
}
function render() {
  generation++;
  controller?.abort();
  busy = false;
  if (page === 16) {
    app.innerHTML =
      '<main class="splash">' +
      dial() +
      logo +
      '<div class="box" style="--bg:#ffea22">Internet Speed Meter</div>' +
      action(0, "Get Started") +
      "</main>";
    return;
  }
  const active =
    page === 9 || page === 12
      ? 2
      : page === 5
        ? 1
        : page >= 6 && page <= 11
          ? 3
          : page > 11
            ? 4
            : page;
  app.innerHTML =
    "<header>" +
    (page
      ? button("back", icon(ArrowLeft)) + "<h1>" + names[page] + "</h1>"
      : button(4, icon(Menu)) + logo + button(17, icon(Bell))) +
    "</header><main>" +
    content() +
    "</main><nav>" +
    nav
      .map(([label, i], k) =>
        button(k, icon(i) + label, k === active ? "active" : ""),
      )
      .join("") +
    "</nav>";
  app
    .querySelectorAll("button")
    .forEach((b) =>
      b.setAttribute(
        "aria-label",
        b.textContent || names[b.dataset.go] || "Back",
      ),
    );
  const target = document.querySelector("#target");
  if (target)
    target.onchange = () =>
      (document.querySelector("#custom").hidden = target.value !== "custom");
}
function go(id) {
  if (id === "back") page = stack.pop() ?? 0;
  else {
    if (+id === 0) stack = [];
    else if (page !== +id && page !== 16) stack.push(page);
    page = +id;
  }
  render();
}
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function measure(n = 0, upload = false, url = "") {
  const signal = AbortSignal.any([
    controller.signal,
    AbortSignal.timeout(n ? 60000 : 10000),
  ]);
  const body = upload ? new Uint8Array(n) : undefined;
  if (body)
    for (let i = 0; i < n; i += 65536)
      crypto.getRandomValues(body.subarray(i, i + 65536));
  const start = performance.now();
  const response = await fetch(url || "/api/measure?n=" + n, {
    signal,
    cache: "no-store",
    credentials: "omit",
    mode: url ? "no-cors" : "same-origin",
    method: url ? "HEAD" : upload ? "POST" : "GET",
    headers: upload ? { "Content-Type": "application/octet-stream" } : {},
    body,
  });
  if (
    !url &&
    (!response.ok ||
      (upload
        ? Number(await response.text())
        : (await response.arrayBuffer()).byteLength) !== n)
  )
    throw Error();
  return Math.max(1, Math.round(performance.now() - start));
}
async function run(id, b) {
  if (busy) {
    if (id === "ping") {
      generation++;
      controller.abort();
      busy = false;
      document.querySelector("#target").disabled = false;
      b.textContent = "Start Ping";
    } else render();
    return;
  }
  busy = true;
  controller = new AbortController();
  const g = generation,
    out = document.querySelector("#result");
  b.textContent = "Stop";
  try {
    if (id === "run") {
      const type = connection();
      const n = localStorage.light ? 1000000 : 4000000;
      out.innerHTML = panel("Measuring latency…", "…");
      const ping = await measure();
      async function transfer(up, count) {
        let ms = 0;
        for (let i = 0; i < count; i++) {
          if (g !== generation) throw Error();
          out.innerHTML =
            dial(up ? 55 : -45) +
            panel(up ? "Uploading…" : "Downloading…", "…", "#71e8ff");
          ms += await measure(n, up);
        }
        return +((n * count * 8) / ms / 1000).toFixed(2);
      }
      const down = await transfer(false, localStorage.light ? 1 : 2),
        up = await transfer(true, 1);
      if (g !== generation) return;
      const x = {
        down,
        up,
        ping,
        t: Date.now(),
        bytes: localStorage.light ? 2e6 : 12e6,
        type,
      };
      records.unshift(x);
      localStorage.tests = JSON.stringify(records);
      const start = new Date();
      start.setDate(1);
      start.setHours(0, 0, 0, 0);
      const reached =
        Number(localStorage.limit) > 0 &&
        records.reduce((n, r) => n + (r.t >= start ? r.bytes : 0), 0) >=
          Number(localStorage.limit) * 1e6;
      out.innerHTML =
        results(x) + (reached ? "<p>Monthly test data limit reached.</p>" : "");
      b.textContent = "Test Again";
    } else {
      const target = document.querySelector("#target");
      let url = target?.value || "";
      if (url === "custom") {
        const origin = new URL(document.querySelector("#custom").value);
        if (origin.protocol !== "https:") throw Error();
        url = origin.origin;
      }
      if (target) target.disabled = true;
      const samples = [];
      let failures = 0;
      do {
        if (!samples.length && !failures)
          out.innerHTML = "<p>Checking response…</p>";
        try {
          samples.push(await measure(0, false, url));
        } catch {
          failures++;
        }
        if (g !== generation) return;
        const avg = samples.length
          ? Math.round(samples.reduce((a, b) => a + b) / samples.length)
          : null;
        out.innerHTML =
          panel(
            "Average HTTP latency",
            avg ? avg + " ms" : "Unavailable",
            avg && avg < 100 ? "#96f58f" : "#ffab65",
          ) +
          row(
            "Responses",
            samples.length + " / " + (samples.length + failures),
          ) +
          row("Failed requests", failures) +
          (avg
            ? row(
                "Range",
                Math.min(...samples) + " – " + Math.max(...samples) + " ms",
              )
            : "<p>Check connectivity or target restrictions.</p>") +
          "<p>" +
          samples.slice(-8).join(" · ") +
          "</p>";
        if (id === "diagnose" && samples.length + failures >= 5) break;
        await sleep(id === "ping" ? 2000 : 200);
      } while (g === generation);
      b.textContent = "Run Again";
    }
  } catch {
    out.innerHTML =
      "<p>Check your connection and server address, then try again.</p>";
    b.textContent = "Retry";
  } finally {
    if (g === generation) {
      busy = false;
      document.querySelectorAll("select").forEach((s) => (s.disabled = false));
    }
  }
}
app.onclick = (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  let id = b.dataset.go;
  if (id === "start") {
    go(1);
    document.querySelector("[data-go=run]").click();
  } else if (["diagnose", "run", "ping"].includes(id)) run(id, b);
  else if (id.startsWith("tab")) {
    if (page === 5) filter = types[+id.slice(3)];
    else {
      period = +id.slice(3);
      offset = 0;
    }
    render();
  } else if (id === "prev" || id === "next") {
    offset += id === "prev" ? 1 : -1;
    render();
  } else if (id === "save") {
    localStorage.limit = Math.max(
      0,
      Number(document.querySelector("#limit").value),
    );
    b.textContent = "Saved";
  } else if (id === "light") {
    localStorage.light = localStorage.light ? "" : "1";
    render();
  } else if (id === "clear") {
    if (confirm("Clear all test results and usage records?")) {
      records.length = 0;
      localStorage.tests = "[]";
      render();
    }
  } else go(id);
};
navigator
  .getBattery?.()
  .then((x) => {
    battery = x;
    function refreshBattery() {
      if (page === 10) render();
      const power = document.querySelector("#power");
      if (power) power.innerHTML = batterySummary();
    }
    for (const event of ["levelchange", "chargingchange", "chargingtimechange", "dischargingtimechange"]) {
      x.addEventListener(event, refreshBattery);
    }
    document.addEventListener("visibilitychange", refreshBattery);
    refreshBattery();
  })
  .catch(() => {});
window.ononline = window.onoffline = () => {
  if ([0, 11].includes(page)) render();
};
document.addEventListener("gesturestart", (e) => e.preventDefault());
document.addEventListener(
  "wheel",
  (e) => {
    if (e.ctrlKey) e.preventDefault();
  },
  { passive: false },
);
render();

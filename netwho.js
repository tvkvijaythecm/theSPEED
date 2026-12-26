import { createElement, Radar, Router, Smartphone, Monitor, Printer, Network, ChevronRight } from "lucide";

const key = "netwho.devices";
const kinds = { Device: Network, Router, Phone: Smartphone, Computer: Monitor, Printer };
const icon = (symbol) => createElement(symbol).outerHTML;

function privateIP(ip) {
  const [a,b,c,d] = ip.split(".").map(Number);
  return [a,b,c,d].every(n => n >= 0 && n <= 255) &&
    (a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168));
}

// Host candidates only. Never contact STUN/TURN or connect to a peer.
function localAddresses() {
  return new Promise(resolve => {
    const addresses = new Set();
    let peer;
    const finish = () => {
      clearTimeout(timer);
      peer?.close();
      resolve([...addresses]);
    };
    const timer = setTimeout(finish, 3000);
    try {
      peer = new RTCPeerConnection({ iceServers: [] });
      peer.onicecandidate = ({ candidate }) => {
        if (!candidate) return finish();
        const ip = candidate.address;
        if (candidate.type === "host" && /^(?:\d{1,3}\.){3}\d{1,3}$/.test(ip) && privateIP(ip)) {
          addresses.add(ip);
        }
      };
      peer.createDataChannel("local");
      peer.createOffer().then(offer => peer.setLocalDescription(offer)).catch(finish);
    } catch {
      finish();
    }
  });
}

export function readDevices(text) {
  const found = new Map();
  for (const line of text.split(/\r?\n/)) {
    const ip = line.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/)?.[0];
    if (!ip || !privateIP(ip)) continue;
    const status = line.match(/\b(online|offline)\b/i)?.[0].toLowerCase() || "";
    const name = line.replace(ip, "").replace(/\b(?:[\da-f]{2}[:-]){5}[\da-f]{2}\b/ig, "")
      .replace(/\b(online|offline)\b/ig, "").replace(/[,;"\t]+/g, " ").trim().slice(0,64);
    found.set(ip, { ip, name, status });
  }
  return [...found.values()];
}

export function mountNetWho(root) {
  let devices = JSON.parse(localStorage.getItem(key) || "[]");
  let query = "", filter = "All";
  const find = selector => root.querySelector(selector);
  function save(next) {
    localStorage.setItem(key, JSON.stringify(next));
    devices = next;
    home();
  }
  function home() {
    root.innerHTML = `
      <div class="box nw-banner">${icon(Radar)}<div><strong>Local devices</strong>
        <div>On this device only</div></div></div>
      <button class="box action" id="import">+ Add or import devices</button>
      <input type="search" aria-label="Find devices" placeholder="Find by name, type or IP">
      <div class="tabs">${["All","Online","Offline"].map(s => `<button class="${s===filter?"active":""}">${s}</button>`).join("")}</div>
      <div id="matches"></div>
      <p>NetWho uses your router’s device list. Status reflects the last import. This app can’t scan Wi-Fi directly.</p>`;
    find("#import").onclick = importer;
    find("input").value = query;
    find("input").oninput = e => { query = e.target.value; list(); };
    root.querySelectorAll(".tabs button").forEach(b => b.onclick = () => {
      filter = b.textContent;
      home();
    });
    list();
  }
  function list() {
    const matches = devices.filter(d => (filter === "All" || d.status === filter.toLowerCase()) &&
      [d.alias,d.name,d.ip,d.kind].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
    const area = find("#matches");
    area.innerHTML = "<h2>" + (devices.length ? matches.length + " of " + devices.length + " devices" : "Add your first device") + "</h2>";
    for (const d of matches) {
      const button = document.createElement("button");
      button.className = "box row";
      button.innerHTML = icon(kinds[d.kind]) + "<span><strong></strong><small></small></span>" + icon(ChevronRight);
      button.querySelector("strong").textContent = d.alias || d.name || d.kind;
      button.querySelector("small").textContent = d.ip + (d.status ? " · " + d.status : "");
      button.onclick = () => details(d);
      area.append(button);
    }
  }
  function importer() {
    root.innerHTML = `<h2>Find devices in a list</h2>
      <p>Copy the connected devices from your router’s settings or load a CSV or text file. Use one private IPv4 address per line. Name and status are optional.</p>
      <button id="my-ip" class="box row" style="--bg:#71e8ff">${icon(Radar)} Find my IP</button>
      <div id="ip-result" role="status"></div>
      <input aria-label="Router list" type="file" accept=".txt,.csv,text/plain,text/csv">
      <textarea class="box" rows="5" aria-label="Device list" placeholder="Example:&#10;192.168.1.4, Phone, Online&#10;192.168.1.1, Router, Online"></textarea>
      <p role="status"></p><button class="box action">Find devices</button>
      <button class="box row" id="cancel">Cancel</button>`;
    const note = find("p[role=status]");
    const scan = find("#my-ip");
    const result = find("#ip-result");
    const field = find("textarea");
    scan.onclick = async () => {
      scan.disabled = true;
      result.textContent = "Checking this device…";
      const addresses = await localAddresses();
      scan.disabled = false;
      if (!addresses.length) {
        const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) ||
          (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        result.textContent = "No local IPv4 address shared. " + (apple
          ? "Open Settings → Wi-Fi → ⓘ beside your network. Copy IP Address under IPv4 Address and paste it below."
          : "Open your connected Wi-Fi network’s settings and paste its IPv4 address below.");
        return;
      }
      function insert(ip) {
        if (!readDevices(field.value).some(d => d.ip === ip)) {
          field.value = [field.value.trim(), ip + ", This device"].filter(Boolean).join("\n");
        }
        result.textContent = "Your local IP is " + ip + ". Tap Find devices to save it.";
      }
      if (addresses.length === 1) return insert(addresses[0]);
      result.textContent = "Select this device’s Wi-Fi address";
      for (const ip of addresses) {
        const choice = document.createElement("button");
        choice.className = "box row";
        choice.textContent = ip;
        choice.onclick = () => insert(ip);
        result.append(choice);
      }
    };
    find("input").onchange = async e => {
      const file = e.target.files[0];
      if (!file) return;
      if (file.size > 500000) { note.textContent = "Choose a file under 500 KB."; return; }
      try { find("textarea").value = await file.text(); }
      catch { note.textContent = "Could not read file. Paste the list instead."; }
    };
    find("#cancel").onclick = home;
    find(".action").onclick = () => {
      const found = readDevices(find("textarea").value);
      if (!found.length) { note.textContent = "No private IPv4 addresses found."; return; }
      const next = new Map(devices.map(d => [d.ip,d]));
      for (const device of found) {
        const old = next.get(device.ip);
        next.set(device.ip, { kind:"Device", first:Date.now(), ...old, ...device,
          name: device.name || old?.name || "", updated:Date.now() });
      }
      query = "";
      filter = "All";
      save([...next.values()]);
    };
  }
  function details(d) {
    root.innerHTML = `<button class="box row" id="list">← Devices</button>
      <div class="box nw-banner">${icon(kinds[d.kind])}<div><strong></strong><div id="state"></div></div></div>
      <label>Device name<input maxlength="64"></label>
      <label>Device type<select>${Object.keys(kinds).map(k => "<option>"+k+"</option>").join("")}</select></label>
      <p>First added · ${new Date(d.first).toLocaleString()}<br>Last import · ${new Date(d.updated).toLocaleString()}</p>
      <button class="box action">Save changes</button>
      <button class="box row" id="forget">Forget this device</button>`;
    find("strong").textContent = d.ip;
    find("#state").textContent = d.status ? "Last reported " + d.status : "Saved locally";
    find("input").value = d.alias || d.name;
    find("select").value = d.kind;
    find("#list").onclick = home;
    find(".action").onclick = () => {
      query = "";
      save(devices.map(item => item === d ? {...d, alias:find("input").value.trim(), kind:find("select").value} : item));
    };
    find("#forget").onclick = () => {
      if (confirm("Forget this device?")) {
        query = "";
        save(devices.filter(item => item !== d));
      }
    };
  }
  home();
}

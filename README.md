<div align="center">
  <img src="public/icon-192.png" width="80" alt="TheSpeed speedometer">
  <h1>TheSpeed</h1>
  <p><strong>Internet speed meter for your home screen</strong></p>
  <p>Measure download and upload speeds, check latency, and compare Wi-Fi and mobile results over time.</p>
  <p><a href="https://thespeed.vercel.app/"><strong>Install TheSpeed</strong></a> · <a href="#features">Features</a> · <a href="#local-development">Local development</a></p>
</div>

<p align="center">
  <img src="docs/screens/welcome.png" width="31%" alt="Welcome screen with the speedometer and Get Started button">
  <img src="docs/screens/home.png" width="31%" alt="Home dashboard with Start Test and six color-coded tools">
  <img src="docs/screens/test.png" width="31%" alt="Speed Test screen with a gauge, connection selector and test size">
</p>

## Install and run your first test

TheSpeed is a progressive web app (PWA). A browser tab shows installation instructions. Open the installed icon to use the tools in a standalone window.

- **iPhone or iPad** — Open [TheSpeed](https://thespeed.vercel.app/) in Safari. Tap **Share → Add to Home Screen**. Enable **Open as Web App** if shown, then tap **Add**.
- **Android** — Open the site in Chrome and tap **Install App**. If the button is missing, use **⋮ → Add to Home screen → Install**.
- **Desktop** — Use the install option in Chrome or Edge. The app keeps its phone-sized layout.

Open the app, tap **Get Started**, then choose **Test** in the bottom bar. Tap **Start Test**. TheSpeed detects Wi-Fi or mobile data when the device shares that information. Otherwise, results appear under **All** and count toward overall usage.

## Features

| Tool | What you can do |
| --- | --- |
| Speed Test | Measure download and upload throughput in Mbps and HTTP response time in milliseconds. |
| Test History | Filter saved results by All, Wi-Fi or Mobile and compare the five most recent matching downloads. |
| Diagnostics | Run five requests and review successful responses, failures, average latency and the response-time range. |
| Ping Monitor | Sample web response times for TheSpeed, Discord, Steam or a custom HTTPS destination. Game servers may respond differently. |
| Data Usage | Review daily, weekly and monthly test totals, see the last seven days and set a monthly alert. |
| Network Quality & WiFi Detector | Check available connection estimates and find instructions for comparing nearby networks in device settings. |
| NetWho | Find local devices in a router list, filter by reported status and edit names and types offline. |

## NetWho

<img src="docs/screens/netwho.png" width="230" alt="NetWho with three sample devices imported from a router list">

Open **NetWho → Add or import devices**. Paste your router’s connected device list or choose a CSV or text file. Use one private IPv4 address per line, for example `192.168.1.4, Phone, Online`. Tap **Find devices** and select a result to rename it, set its type or forget it.

Tap **Find my IP** to check whether your browser shares a private IPv4 address for this device. If it is hidden, copy the address from Wi-Fi settings. NetWho uses no external lookup services. It stores records locally by IP address. Online and offline labels come from the imported snapshot. The PWA cannot discover devices automatically. Reimport to update entries and forget stale entries when changing networks or when an address is reassigned.

## How the measurements work

The app times transfers to its own [measurement endpoint](api/measure.js). It verifies the received byte count and divides transferred bits by elapsed time. Server distance, congestion and VPN routing can all affect the result.

| Mode | Download | Upload | Total test payload |
| --- | ---: | ---: | ---: |
| Standard | 2 × 4 MB | 4 MB | 12 MB |
| Low data | 1 MB | 1 MB | 2 MB |

Enable **More → Settings → Low data test** to reduce data use. Usage records count completed test payloads only. Network overhead, interrupted transfers and traffic from other apps are excluded.

**For a fair comparison**, pause background downloads, run a few tests in the same location and repeat after switching networks in your device settings.

## Design

TheSpeed uses a **neo-brutalist** visual style. Thick black outlines and hard shadows separate touch targets on a warm cream background. Yellow highlights the primary action and active tab. The blue speed test card sits above a two-column grid so the six tools stay easy to find.

The speedometer ties the app icon, welcome screen and test screen together. Anton gives the main headline its weight, Barlow Condensed keeps tool names compact, and Barlow handles instructions and readings.

## Privacy and device support

- Results and preferences stay in local storage on the device. **More → Settings → Clear Test History** removes saved tests and their usage records.
- The app shell and saved history can open offline after caching. Live measurements require a connection. The service worker excludes measurement requests from its cache.
- Browsers restrict access to nearby Wi-Fi names and signal strength. Connection details depend on browser support.
- Selecting a custom ping target sends requests directly from your device to that destination.

## Local development

Use Node.js 24 and npm. From the repository root, run the following commands.

```sh
npm ci
npm run dev
```

To test installation and offline caching, use the production preview.

```sh
npm run build
npm run preview
```

Open the local preview address in Chrome or Edge, install the app, and launch it from its icon. Run a test and confirm the result appears in **Test History**.

Both Vite servers use the same handler as Vercel for `/api/measure`. Deploy the repository root to Vercel with the Vite preset. Deploying only the static `dist/` folder leaves the measurement endpoint unavailable.

---

Developed by **Suresh Kaleyanna** · [hello@suresh.app](mailto:hello@suresh.app)

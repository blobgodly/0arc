<div align="center">

# 0arc

**Everything worth keeping.**  
A private, local-first personal digital archive for your tools, notes, watchlist, and encrypted passwords — with zero accounts, zero servers, and zero tracking.

[![Build All Platforms](https://github.com/HSDOPZ/0arc/actions/workflows/build-all.yml/badge.svg)](https://github.com/HSDOPZ/0arc/actions/workflows/build-all.yml)
[![License](https://img.shields.io/badge/License-Apache--2.0-d99b38.svg)](./LICENSE)
[![Platforms](https://img.shields.io/badge/Platforms-Web%20%7C%20Windows%20%7C%20Linux%20%7C%20Android-1b1e25.svg)](#-download--install)
[![Storage](https://img.shields.io/badge/Storage-100%25%20Local--First-3fa876.svg)](#-privacy--encryption)

[**Download Latest Release**](https://github.com/HSDOPZ/0arc/releases/latest) · [**Install Guide**](#-download--install) · [**Features**](#-features) · [**Build from Source**](#-building-from-source)

</div>

---

## Why 0arc?

Most productivity tools split your life across four separate cloud accounts — a bookmark manager, a notes app, a movie tracker, and a password manager — all locked behind subscriptions and remote servers.

**0arc** brings them together into one fast, distraction-free workspace that lives entirely on your own devices:

- **100% Local-First**: Every entry is saved directly in on-device storage (IndexedDB). No sign-ups, no databases, and no telemetry.
- **Cross-Platform**: Runs natively via Tauri v2 on **Windows**, **Linux**, and **Android**, or directly in any browser as an installable **PWA**.
- **Zero-Server Sync**: Transfer your entire archive directly between devices over local **Wi-Fi P2P (WebRTC)** or **encrypted QR codes** protected by a one-time 6-digit PIN.
- **Encrypted Vault & Backups**: Lock your Passwords section with PBKDF2 + AES-256-GCM encryption and export portable `.0arc` vault snapshots anytime.

---

## Features

### 1. Overview & Command Palette
- Live local summary across **Tools**, **Notes**, **Watchlist**, **Passwords**, and **Favorites**.
- Instant global search across your entire archive via **`⌘K`** / **`Ctrl+K`**.
- One-key Quick Add anywhere via **`C`**.

### 2. Tools & Bookmarks
- Save developer utilities, references, websites, and resources with URLs, descriptions, categories, and favorite pins.
- Filter by category and launch external links with a single click.

### 3. Notes Workspace
- Clean two-column writing workspace with instant search, folder categories (`General`, `Ideas`, `Design`, `Engineering`, `Writing`, `Inbox`), live word count, estimated read time, and one-click copy.
- Works seamlessly across desktop split view and mobile full-screen editing.

### 4. Watchlist & Pick Tonight
- Track **Movies**, **Series**, and **Anime** across `Want to Watch`, `Watching`, `Completed`, `On Hold`, and `Dropped`.
- **Zero-API-Key Auto-Lookup**: Search titles directly from the client using open catalogs (IMDb/Cinemeta, AniList, TVMaze, and Wikipedia) to auto-fill posters, descriptions, release years, ratings, genres, and episode counts.
- **Episode Progress**: Increment progress with quick counters (`+1`).
- **Pick Tonight**: Built-in filtered randomizer when you cannot decide what to watch.

### 5. Encrypted Password Vault
- Store site names, links, usernames, and secrets locally.
- **Built-in Password Generator** with configurable length and character sets.
- **Optional Main Lock**: Encrypt your vault using **WebCrypto AES-256-GCM** with a **PBKDF2 (600,000 iterations)** wrapped Data Encryption Key (DEK) and a customizable security recovery question.

### 6. Device-to-Device Sync & `.0arc` Backups
- **Wi-Fi P2P Transfer**: Direct peer-to-peer WebRTC DataChannel sync between desktop, mobile, and browsers on the same network.
- **Offline QR Sync**: Multi-frame animated QR transfer encrypted with a 6-digit Sync PIN (`PBKDF2-SHA-256` + `AES-256-GCM`).
- **Encrypted `.0arc` Snapshots**: Export your complete vault (including Passwords and Main Lock) compressed and encrypted with `PBKDF2-SHA-512` (600,000 iterations) + `AES-256-GCM`, or export per-section plaintext JSON with **Merge** or **Replace All** restore modes.

---

## Download & Install

Grab prebuilt packages directly from the [**GitHub Releases**](https://github.com/HSDOPZ/0arc/releases/latest) page:

| Platform | Package | How to Install |
| --- | --- | --- |
| **Windows (x64)** | `0arc-installer.exe` / `0arc-installer.msi` / `0arc-portable.exe` | Run the `.exe` or `.msi` installer, or launch `0arc-portable.exe` directly with no installation. |
| **Linux (x64)** | `*.AppImage` / `*.deb` | **AppImage:** `chmod +x 0arc_*.AppImage && ./0arc_*.AppImage`<br>**Debian / Ubuntu:** `sudo apt install ./0arc_*.deb` |
| **Android** | `0arc-android.apk` | Download the `.apk` on your phone, tap it, and allow **Install unknown apps** if prompted. |
| **Web / PWA** | Hosted web app | Open the app in Chrome, Edge, or Safari and select **Install app** / **Add to Home Screen**. |

> **Tip (Windows SmartScreen / Android):** Because community builds are self-signed in CI rather than signed with a paid commercial certificate, Windows may show a SmartScreen prompt (*More info → Run anyway*) and Android will ask to permit unknown-source installs for the APK.

---

## Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `⌘K` / `Ctrl+K` | Open global Quick Search |
| `C` | Open Quick Add modal |
| `1` | Switch to **Overview** |
| `2` | Switch to **Tools** |
| `3` | Switch to **Notes** |
| `4` | Switch to **Watchlist** |
| `5` | Switch to **Passwords** |
| `6` | Switch to **Favorites** |
| `7` | Switch to **Settings** |

---

## Privacy & Encryption

0arc has no backend database and makes no analytics or tracking calls. All archive data resides locally on your device.

- **Local Persistence**: Stored in browser/WebView IndexedDB (`0arc_vault`) with automatic migration from legacy `localStorage`.
- **Passwords Section Lock**: Uses a random 256-bit Data Encryption Key (DEK) wrapped via PBKDF2 (600,000 iterations) + AES-256-GCM with authenticated additional data (`0arc:passwords:v2`, `0arc:lock-wrap:v2`, `0arc:recovery-wrap:v2`).
- **Encrypted `.0arc` Files**: Compressed with `deflate-raw` and encrypted with `PBKDF2-SHA-512` (600,000 iterations) + `AES-256-GCM` (`0arc:backup:v1`).
- **Device Sync Packets**: Compressed and encrypted with your temporary 6-digit Sync PIN via `PBKDF2-SHA-256` (120,000 iterations) + `AES-256-GCM` (`0arc:sync:v1`).

---

## Building from Source

### Prerequisites
- **Node.js 22+** and **npm**
- For **Desktop / Android native builds**: [Rust toolchain](https://rustup.rs/) (`rustup`), [Tauri v2 prerequisites](https://v2.tauri.app/start/prerequisites/), and for Android: Java 21 + Android SDK/NDK (`ANDROID_HOME`, `NDK_HOME`).

### 1. Run the Web App Locally

```bash
git clone https://github.com/HSDOPZ/0arc.git
cd 0arc
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.

For a production web build:

```bash
npm run build
npm start
```

### 2. Build Native Desktop Apps (Windows / Linux)

```bash
npm run lint
npx @tauri-apps/cli build
```

Built bundles are written to `src-tauri/target/release/bundle/`.

### 3. Build Android APK

```bash
rustup target add aarch64-linux-android armv7-linux-androideabi i686-linux-android x86_64-linux-android
npx @tauri-apps/cli android init
npx @tauri-apps/cli android build --apk
```

---

## Publishing Downloadable Releases (For Maintainers)

This repository includes an automated CI/CD workflow at [`.github/workflows/build-all.yml`](.github/workflows/build-all.yml) that compiles **Windows**, **Linux**, and **Android** packages and attaches them directly to **GitHub Releases**:

1. Push a semantic version tag:
   ```bash
   git tag v1.0.0
   git push origin v1.0.0
   ```
2. GitHub Actions automatically builds `0arc-installer.exe`, `0arc-installer.msi`, `0arc-portable.exe`, `.AppImage`, `.deb`, and the signed `0arc-android.apk`.
3. Once all three jobs finish, the `release` job creates a public **GitHub Release** with all files ready for one-click download at `/releases/latest`.
4. You can also run test builds anytime without creating a release from **Actions → Build 0arc (Windows, Linux, Android) → Run workflow**.

---

## Project Structure

```text
0arc/
├── .github/workflows/build-all.yml   # Windows, Linux, Android CI & Release pipeline
├── public/                           # Web manifest, favicon, and app icons
├── src/
│   ├── components/
│   │   ├── common/                   # GlobalSearchModal, QuickAddModal, ConfirmModal, Toasts
│   │   ├── layout/                   # Sidebar, Header, MobileNav
│   │   ├── notes/                    # Split Notes workspace & NoteModal
│   │   ├── overview/                 # Dashboard summary & recent feeds
│   │   ├── passwords/                # Vault view, MainLockModal, PasswordModal
│   │   ├── settings/                 # Backups, preferences, DeviceSyncModal
│   │   ├── tools/                    # Tools & bookmarks view + modal
│   │   ├── unified/                  # Favorites view
│   │   └── watchlist/                # Media cards, DetailModal, PickTonightModal
│   ├── context/ArchiveContext.tsx    # Local vault state, CRUD, import/export, shortcuts
│   ├── lib/mediaLookup.ts            # Client-side IMDb/Cinemeta/AniList/TVMaze lookup
│   └── utils/                        # WebCrypto vault, .0arc backup, WebRTC/QR sync, IDB
├── src-tauri/                        # Tauri v2 Rust host, capabilities, and native icons
├── server.ts                         # Local Express + Vite dev/static server
└── vercel.json                       # One-click static frontend deployment config
```

---

## Contributing

Contributions, bug reports, and feature ideas are welcome! Please read [`CONTRIBUTING.md`](./CONTRIBUTING.md) before opening a pull request.

## License

Licensed under the **Apache License 2.0** — see [`LICENSE`](./LICENSE) for details.

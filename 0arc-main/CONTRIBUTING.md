# Contributing to 0arc

Thank you for helping improve **0arc**!

## Core Principles

1. **Local-First & Zero-Server**: User archive data must stay strictly on-device (IndexedDB / local WebCrypto). Never introduce backend user databases, tracking, or telemetry.
2. **Cross-Platform Ready**: Keep changes compatible with Web/PWA, Windows, Linux, and Android Tauri targets.
3. **Clean Verification**: Always make sure TypeScript and production builds pass cleanly before submitting.

## Local Development

```bash
git clone https://github.com/HSDOPZ/0arc.git
cd 0arc
npm install
npm run dev
```

Before opening a pull request, verify:

```bash
npm run lint
npm run build
```

## Pull Request Checklist

- Clear description of what changed and why.
- Tested across desktop and mobile viewport sizes.
- No hardcoded secrets or external server dependencies for user data.

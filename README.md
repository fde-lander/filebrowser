**Language / 語言**: **English (default)** | [繁體中文 / Traditional Chinese](README-CN.md)

<div align="center">

  [![Apache-2.0 License](https://img.shields.io/badge/License-Apache_2.0-blue.svg)](https://www.apache.org/licenses/LICENSE-2.0)

  <h3>FileBrowser Quantum (FDE Custom Fork)</h3>
  Based on FileBrowser Quantum v1.4.0-stable<br/>
  Latest stable version: v1.4.1.2-fde<br/><br/>
</div>

## About the FDE Fork

This repository is a custom enhanced fork of [FileBrowser Quantum](https://github.com/gtsteffaniak/filebrowser), built on the `v1.4.0-stable` tag and maintained by **FDE**.

**Fork repository**: https://github.com/fde-lander/filebrowser.git

**Upstream project**: https://github.com/gtsteffaniak/filebrowser (original Quantum)

**Official upstream docs**: https://filebrowserquantum.com/en/docs/getting-started/docker

This fork does not submit PRs upstream. All modifications are for personal/self-hosted use and aim for minimal, targeted intrusion while staying compatible with upstream code structure.

**Recommended version**: `v1.4.1.2-fde` — the latest recommended release of this fork (developed on top of the proven `v1.4.0.5-fde-hotfix` stable baseline).

---

## ⚠️ Important: Deployment Model

This project uses the **"Local Build + tar.zst Transfer + Remote Load"** model:

- Build the Docker image on the **builder machine** with `docker build`
- Export and compress it with `docker save` + `zstd -5` into a `.tar.zst` archive
- Transfer the `.tar.zst` archive to the target server
- Load it on the target server with `docker load`
- Start the service with `docker compose up -d`

**Why local build?** Low-memory target servers (e.g., 1GB RAM + 1GB ZRAM + 1GB SWAP) cannot reliably run the heavy 3-stage Docker build (`npm` / `vite` + `go build` with CGO MuPDF), which peaks at over 2GB RSS during frontend compilation and previously OOM'd repeatedly.

**The target server needs NO build environment, NO Git, NO Go, NO Node.js — only Docker Engine.**

Full step-by-step instructions (Traditional Chinese) are in **[DEPLOY.md](DEPLOY.md)**.

---

## Version History (newest first)

- **2027-01-01** — **v1.4.1.2-fde** — Smooth keyboard image navigation (A/D keys + Left/Right arrow keys reusing the click crossfade path, two independent default-ON settings) — **CURRENT LATEST STABLE**
- **2026-09-30** — **v1.5.6.1-fde** — **VOIDED** (upgrade failed: fork core features lost after upstream merge)
- **2026-07-16** — **v1.4.0.5-fde-hotfix** — Mobile compress preview layout fix (Bug I); first GitHub Release — **Baseline stable** (included in v1.4.1.2-fde)
- **2026-07-16** — v1.4.0.6 — **VOIDED** (failed after deployment; fully rolled back)
- **2026-07-16** — v1.4.0.7 — **VOIDED** (never implemented; skipped)
- **2026-07-14** — v1.4.0.5 — Queue-based compression polling — Adopted (merged into baseline)
- **2026-07-13** — v1.4.0.4-hotfix — 3-level fallback for backup paths — Adopted
- **2026-07-12** — v1.4.0.3 — Transition architecture rewrite — Adopted
- **2026-07-11** — v1.4.0.2 — Image viewer enhancements + image compression — Adopted
- **2026-07-11** — v1.4.0.1 — Extract to new folder — Adopted

---

## Quick Deployment

**Official flow: local build tar.zst → transfer → remote `docker load` → `docker compose up`.**

The easiest way to install is to download the pre-built release assets from **[GitHub Releases](https://github.com/fde-lander/filebrowser/releases)**:
- `filebrowser-fde-v1.4.1.2-fde.tar.zst`
- `filebrowser-fde-v1.4.1.2-fde.tar.zst.xxh64`

**Step 1: Transfer the archive and checksum to the target server**

- `scp filebrowser-fde-v1.4.1.2-fde.tar.zst filebrowser-fde-v1.4.1.2-fde.tar.zst.xxh64 user@server:/tmp/`

**Step 2: Verify checksum (with `xxhsum -H3`)**

- `cd /tmp && xxhsum -c filebrowser-fde-v1.4.1.2-fde.tar.zst.xxh64`
- Expected: `...filebrowser-fde-v1.4.1.2-fde.tar.zst: OK`

**Step 3: Load the image**

- `docker load -i /tmp/filebrowser-fde-v1.4.1.2-fde.tar.zst`

**Step 4: Create `data/config.yaml` (required, container fails to start without it)**

```yaml
server:
  sources:
    - path: "/srv"
      config:
        defaultEnabled: true

auth:
  adminUsername: admin
  adminPassword: admin
```
- `sources` **must** be nested under `server:`, use spaces (never tabs).
- `path: "/srv"` is the **in-container** path matching the compose volume mount.

**Step 5: Create `docker-compose.yaml` with `image: filebrowser-fde:v1.4.1.2-fde`**

```yaml
services:
  filebrowser:
    image: filebrowser-fde:v1.4.1.2-fde
    container_name: filebrowser-fde
    environment:
      - TZ=Asia/Taipei
    volumes:
      - /your/actual/files:/srv
      - ./data:/home/filebrowser/data
    ports:
      - 8080:80
    restart: unless-stopped
```
- Do **not** add a `build:` section — the image is loaded via `docker load`.

**Step 6: Start**

- `cd /opt/filebrowser-fde && docker compose up -d`

Full detailed deployment and backup guide (Traditional Chinese): **[DEPLOY.md](DEPLOY.md)**.

---

## Pre-Built Release Asset Verification (v1.4.1.2-fde)

All release binaries were built locally and verified before packaging:

- **Version output**: `Version: v1.4.1.2-fde`, `Commit: a7f3ecd8`
- **Compression format**: `docker save` → `zstd -5` (`tar.zst`)
- **Checksum algorithm**: `xxhsum -H3` (XXH3 64-bit), stored in `.tar.zst.xxh64`
- **Fork feature check**: `compressImages` and `extractToFolder` verified present in the packaged frontend bundle

---

## Historical Release Asset Note (Archive Only)

Earlier released assets had a legacy numbering mismatch. This is documented for historical reference only — **use v1.4.1.2-fde for new installs and upgrades**:

- Release tag: `v1.4.0.5-fde-stable`
- Asset filename: `filebrowser-fde-v1.4.0.6.tar`
- Image tag inside the archive: `filebrowser-fde:v1.4.0.6`

Layer inspection confirmed that archive's actual contents equal `v1.4.0.5-fde-hotfix` (Bug I mobile layout fix) and contain **none** of the broken `v1.4.0.6` code. If you ever load that legacy archive, retag it:

- `docker load -i filebrowser-fde-v1.4.0.6.tar`
- `docker tag filebrowser-fde:v1.4.0.6 filebrowser-fde:v1.4.0.5-fde-hotfix`

---

## Voided Versions (Do Not Use)

The following versions are abandoned and must never be used for upgrades:

**v1.5.6.1-fde — VOIDED**
- Date voided: 2026-09-30
- Reason: Attempted merge with upstream `v1.5.6-stable`. The build succeeded and passed all compilation checks, but after deployment **all fork core features disappeared** (no "Compress images" in context menu, no "Extract to folder"). Conflict resolution had replaced custom fork frontend components with upstream versions.
- Disposition: Branch deleted (local + remote), image removed, tar.zst removed. Repository rolled back to `v1.4.0.5-fde-hotfix` (`main` at the time). Lesson recorded: *build-pass != functional-pass* — always verify fork features on the deployed image.

**v1.4.0.6 — VOIDED**
- Date voided: 2026-07-16
- Reason: Most features failed after deployment — global status bar never triggered, compress control buttons invisible, degraded navigation transitions, navigation buttons stopped showing.
- Disposition: Fully rolled back on the same day. Not maintained, not part of any upgrade path.

**v1.4.0.7 — VOIDED**
- Date voided: 2026-07-16
- Reason: Originally planned as follow-up to v1.4.0.6. Terminated before implementation when v1.4.0.6 was abandoned.

---

## Full Custom Feature List (This Fork vs. Upstream Quantum v1.4.0-stable)

### v1.4.1.2-fde — Smooth Keyboard Image Navigation (based on v1.4.0.5-fde-hotfix)

**Feature**: Keyboard navigation in the image viewer now reuses the exact **dual-buffer smooth crossfade/fade path** as clicking the middle-left / middle-right regions of the image. Left/Right arrow keys no longer trigger the legacy full-preview dimming (`opacity: 0.3`) and loading spinner.

- **A / D key navigation**: `A`/`a` = previous image, `D`/`d` = next image. Case-insensitive; `Ctrl`/`Meta`/`Alt` combinations never trigger.
- **Arrow key smooth navigation override**: `ArrowLeft` / `ArrowRight` use smooth transitions by default. Disable its toggle to 100% restore original `prev()`/`next()` arrow behavior (including legacy transition).
- **Exact click-consistent guards**:
  - Suppressed while zoomed (`scale > 1`) — matches clicking side regions when zoomed
  - Ignores auto-repeat (`event.repeat`) — holding a key advances only one image
  - Respects boundaries (no previous / no next image -> no action), open prompts/dialogs, and input/textarea/select/contentEditable focus for A/D
  - Active **only** while the image viewer is mounted (audio/video previews, PDF, text editor, and listing views are unaffected — e.g., A/D listing prefix-jump and Plyr seek shortcuts still work as before)
- **Two independent settings (both default ON, persisted per user)**:
  - `imageAdKeyNav` (A/D smooth navigation)
  - `imageArrowKeySmooth` (Arrow smooth navigation)
  - Stored as optional `*bool` fields in `NonAdminEditable` (`nil` = default true, avoiding DB migration issues for existing users). Toggling in profile settings persists without requiring password re-auth.
- **Settings location**: Settings → Profile → **Image Viewer Options** section (below "Tap to navigate images"). i18n provided for `en`, `zh-cn`, and `zh-tw`.
- **Minimal intervention**: New pure decision helper `frontend/src/utils/imageKeyNav.js` with 14 Vitest unit tests (36/36 full Vitest suite passing, `vue-tsc` typecheck 0 errors, Go tests passing). Zero changes to the dual-buffer transition engine, click-zone logic, or touch/swipe gestures.
- **Dockerfile build fix**: Pinned `npm@11.11.0` + `package-lock.json` (`npm ci`) in the frontend build stage to avoid the npm 10.9.9 Arborist `edgesOut` crash and ensure reproducible dependency installation.

### v1.4.0.5-fde-hotfix — Mobile Preview Layout Fix (Baseline Stable)

**Bug I — Mobile compress preview layout**: Fixed the preview overlay and item block arrangement on portrait mobile screens (3 lines of CSS).

- Added `@media (max-width: 768px)` responsive rules
- Preview overlay switched to vertical stacking + scrollable
- Preview item max height limited to avoid overflowing dialogs
- Zero overlap with pagination controls

### v1.4.0.5 — Queue-Based Compression Architecture

**Backend**:
- Replaced SSE progress streaming (removed `progressManager`) with background queue-based compression
- Added compression queue manager `compressQueueManager` (enqueue / dequeue / updateProgress / finishCurrent / getStatus)
- Added status endpoint `GET /compress-images/status` (replacing legacy SSE progress endpoint)
- Added background `compressWorker` processing items sequentially to avoid long-lived connection resource drain
- Backup path resolution with 3-level fallback (same directory → parent directory → source root directory)
- Recursive expansion of directories into image lists

**Frontend**:
- Replaced `subscribeProgress()` SSE with `pollStatus()` polling (3s interval)
- Backup toggle persisted across sessions (`compressBackup` in auto-persist allowlist), default ON
- Directories expand into internal image lists
- Fixed original image preview sharpness + layout overflow
- Fixed progress counter (no longer stalls at N-1/N)
- Fixed folder compression (`selectedFileList` uses expanded list)
- PNG low tier switched to WebP Q75
- Portrait mobile compatibility
- Preview mode checkbox moved below file list
- Legacy CSS annotated as LEGACY (kept, not deleted)
- **Transition engine**: Preserved v1.4.0.4-hotfix behavior without modification.

### v1.4.0.4 — Hotfix (Backup Paths + Preview UI + Decode-First Transitions)

- **Issue 1 — Backup path resolution + 3-level fallback**: `backupPath` resolved via `resolveCompressPath` to real filesystem path; fallback chain (same dir → parent dir → source root); abort compression if all fail (backup-first principle); `BackupFallback` field notifies frontend on fallback.
- **Issue 2 — compressPreviewHandler directory expansion**: Right-click folder preview no longer returns HTTP 500; `os.Stat` + `filepath.Walk` finds the first image for preview.
- **Issue 3 — Polling field alignment**: Event names and field mapping aligned to backend (`processed` -> `current`, `current` -> `currentFile`, `complete` -> `success`/`skipped`/`failed` + `backupPath` + `backupFallback`, error uses `data.error` with `data.message` compatibility).
- **Issue 4 — Brand-new Preview UI**: "Enable preview mode" checkbox; preview overlay (left original + right compressed + loading + fade-in); fullscreen dark overlay with back button and click-outside dismiss; preview via `getPreviewURL` blob URL with cleanup on unmount.
- **Issue 5 — Decode-first transition architecture**: `waitForDecode()` helper (`decode()` + 3s timeout + legacy load-event fallback); rewritten `navigateToImage` (set src → `waitForDecode` → `swapBuffers` unified path); all `swapBuffers` modes crossfade simultaneously after decode completes — never flashes black; `fade_to_black` renamed to soft `fade` (500ms seamless fade, `fade_to_black` kept for compatibility); `translate` → `translate3d` GPU compositing fix.

### v1.4.0.3 — Bug Fix (Transition Rewrite + API Alignment + Permission Gating)

- Image transition architecture rewrite: CSS-managed transitions + generation token against stale callbacks
- Compression API frontend/backend alignment: URLs, field names, payload formats matched to backend
- Folder context-menu detection: `isDir || type === 'directory'` double detection
- Admin permission gating: both Extract to Folder and Compress Images restricted to Admin users

### v1.4.0.2 — Image Viewer Enhancements + Image Compression

- **Feature A — Image viewer enhancements**: Dual-buffer architecture (`imgA`/`imgB` swap without destroying the component); 3-image cache pool (`Set` for prev/current/next, zero wait on back-and-forth navigation); crossfade transition registry supporting `crossfade` / `fade` (soft) / `instant`; click navigation (left/right 40% zones, 200ms double-click delay, drag >10px cancels click); persistent mobile nav buttons + opacity slider; settings persisted via `NonAdminEditable` across sessions.
- **Feature B — Image compression**: Right-click batch compression (files/folders/multi-select); 3 compression tiers (low WebP Q75, medium Q65, high Q55); PNG low tier uses WebP Q75; automatic ZSTD backup (`.tar.zst`) before compression (backup-first); 3-level backup path fallback.

### v1.4.0.1 — Extract to New Folder

- Context-menu option **"Extract to folder"** automatically creates a subfolder named after the archive and extracts into it.
- Backend `archive.go` adds `CreateSubfolder` + `archiveFolderName()` + `resolveUniqueSubfolderName()`
- Frontend adds `ExtractToFolder.vue` + `ContextMenu` registration + i18n (`en`/`zh-cn`/`zh-tw`)
- Filename collision handling: appends `(1)`, `(2)`... up to 100 suffixes
- Reuses `deleteAfterArchive` user preference persistence
- Security: reuses `normalizeArchiveEntryName` + `safeExtractPath` + symlink checks

---

## Tech Stack

- Backend: Go 1.25 (HTTP handlers + SQLite index + WebP/ZSTD)
- Frontend: Vue 3 / Vite (dual-buffer image viewer + compression dialog + polling)
- Docker: 3-stage build (Go backend → Node frontend → Alpine final)
- Deployment: local build tar.zst → transfer → remote `docker load` → `docker compose`

## Environment Notes

- Target server reference profile: 1 vCPU core, 1GB RAM, 1GB ZRAM + 1GB SWAP (runs pre-built image only — never builds on remote)
- Docker volume mapping example: `/root/qbb/downloads:/srv` (in-container `/srv`)
- Reverse proxy: Nginx Proxy Manager (Docker, cross-server)

## Upstream Acknowledgements

This fork builds on:
- [FileBrowser Quantum](https://github.com/gtsteffaniak/filebrowser) by gtsteffaniak
- [Original FileBrowser](https://github.com/filebrowser/filebrowser)

## License

Apache-2.0 (same as upstream)

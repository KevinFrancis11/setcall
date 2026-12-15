# SetCall — Film Production Call Sheet Application

SetCall is a lightweight, responsive web application that enables film production coordinators to build, manage, preview, print, and share daily production call sheets directly from the browser—with zero backend required.

## Features

- **Shoot Information Management**: Record optional production name, shoot date, shooting location, and 24-hour general crew call time with field-level validation.
- **Scene Management**: Add, edit, and delete scenes with scene numbers, short descriptions, and 24-hour scheduled shooting times. Includes confirmation before deletion and helpful empty states.
- **Cast Management**: Add, edit, and delete cast members with actor names, character names, and 24-hour individual call times.
- **Automatic Chronological Ordering**: Scenes and cast members are always sorted in ascending chronological order using 24-hour `HH:mm` time comparisons (with deterministic tie-breakers).
- **Automatic Local Persistence**: Editor changes are automatically saved to browser `localStorage` and restored on reload, with graceful handling for missing or corrupted stored data and a confirmed Reset option.
- **Editorial Preview & Public Call Sheet**: Clean, production-document layout highlighting the general crew call time, shoot metadata, chronological scene schedule, and chronological cast call list—optimized for both mobile devices and desktop printing.
- **Backend-Free URL Hash Sharing**: Generates compact, compressed `#sheet=...` URLs containing the serialized call sheet so anyone can open the read-only public call sheet on another device or incognito browser without authentication or `localStorage`.
- **Sample Call Sheet**: One-click sample data loader to explore the editor, preview, and sharing flows immediately.
- **Print Support**: Print-specific CSS (`@media print`) hides navigation bars and interactive controls for clean physical or PDF handouts.

## Technology Stack

- **React 19** (JavaScript only, no TypeScript)
- **Vite 6**
- **Tailwind CSS v4** (`@tailwindcss/vite`)
- **Lucide React** for UI icons
- **Browser `localStorage`** for editor persistence
- **Web Compression Streams API (`CompressionStream` / `DecompressionStream`) + Base64url** for compact URL hash sharing
- **Node.js `node:test`** for utility unit tests

## Installation

```bash
npm install
```

## Development Commands

Start the Vite development server:

```bash
npm run dev
```

Run automated unit tests for validation, chronological sorting, storage persistence, and URL hash sharing:

```bash
npm test
```

## Production Build

Build the optimized static bundle into `dist/`:

```bash
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Deploying to Vercel

SetCall is a static single-page application and deploys directly to Vercel with zero server configuration:

1. Push this repository to GitHub, GitLab, or Bitbucket (or use the Vercel CLI).
2. Import the project in Vercel:
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
3. Deploy. Because sharing uses URL hash fragments (`#sheet=...`), shared links work immediately on any deployment domain without custom rewrite rules.

Alternatively, using the Vercel CLI:

```bash
npx vercel --prod
```

## How `localStorage` Persistence Works

- Editor state is stored under the key `setcall:v1:callsheet` in `window.localStorage` (`src/utils/storage.js`).
- On load, SetCall parses the stored JSON inside a `try/catch` block, validates top-level structure and individual scene/cast entries, regenerates any missing IDs, and sorts items chronologically.
- If stored JSON is corrupted or unrecognizable, SetCall falls back to a clean empty call sheet and displays a dismissible notice.
- Selecting **Reset** clears both the active editor state and the `setcall:v1:callsheet` entry after user confirmation.
- **Important**: The public shared view (`#sheet=...`) never reads from `localStorage` as a data source.

## How URL-Based Sharing Works

- Clicking **Share** validates that required shoot information (`shootDate`, `shootingLocation`, `generalCallTime`) and any added entries are valid (`src/utils/sharing.js`).
- The call sheet is converted into a compact versioned JSON payload (`v: 1`) using short keys and ordered tuples for scenes and cast.
- The payload is UTF-8 encoded, compressed via the browser-native `CompressionStream('deflate-raw')` API (falling back to uncompressed UTF-8 if unavailable), and encoded as URL-safe Base64 (`z.` or `u.` prefix) inside the `#sheet=` URL hash.
- Opening a `#sheet=...` URL decodes, decompresses, and strictly validates the payload schema before rendering `PublicSheet`, handling malformed, truncated, or oversized URLs gracefully with a clear error state.
- Payloads exceeding `8000` characters are rejected before link generation to keep URLs reliable across mobile browsers and messaging apps.

## Known Limitations

- **URL Length Ceiling**: Very large call sheets (e.g., dozens of scenes with lengthy descriptions) can exceed the `8000`-character URL hash limit because all shared data lives in the URL without a backend database.
- **Browser Compression Support**: Reading `z.` compressed links requires `DecompressionStream` (supported in Chrome 80+, Edge 80+, Firefox 113+, and Safari 16.4+). Older browsers still decode uncompressed `u.` links.
- **Single Active Draft**: `localStorage` stores one active call sheet draft at a time per browser profile.
- **Static Snapshot Sharing**: Shared URLs are immutable snapshots—subsequent edits in the editor produce a new share link rather than updating previously sent links.

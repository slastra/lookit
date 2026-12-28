# lookit

Collaborative brand lockup builder for designers and their clients.

Live: https://lookit.revolve.trading

Upload logo SVGs, configure typography and colors, fine-tune proportions, then share a live preview link. Clients browse the options and save their preferred lockup with optional feedback, no account required.

## Features

- **Multi-variant logomarks**: upload and name multiple SVG options (A, B, C, etc.)
- **Wordmark and tagline**: optional SVG slots with independent scaling
- **Two-line wordmarks**: line 2 and the tagline can each lock to line 1's width, edge to edge at any letter spacing
- **37 curated Google Fonts**: organized by category with per-font weight maps
- **Live SVG recoloring**: primary and accent color replacement in uploaded SVGs
- **Layout modes**: horizontal, stacked, or mark-only compositions
- **Proportions editor**: scale, gap, offset, and letter-spacing controls with real-time preview
- **Shareable preview links**: unique 12-character URLs for client review
- **Edit from a preview**: the footer's Edit link opens a copy in the editor, and the original link stays as it was
- **Client selections**: visitors pick a lockup, leave a name and optional message
- **Selection feed**: designers see all client picks with mini previews
- **Zero external services**: self-contained SQLite database, no third-party auth

## How it works

- [Nuxt 4](https://nuxt.com) with Nitro server
- [Nuxt UI v4](https://ui.nuxt.com) and Tailwind CSS 4
- [Bun](https://bun.sh) runtime and package manager
- SQLite via `bun:sqlite` (WAL mode, zero config)
- TypeScript throughout

```
app/
  components/      Vue components (BrandPreview, ShareLink, ColorPalette, ...)
  composables/     Composition functions
  pages/           File-based routing (editor at /, preview at /p/[id])
  types/           TypeScript definitions
  utils/           Fonts config, SVG recolor utility
server/
  api/previews/    REST endpoints for previews and selections
  utils/           SQLite database initialization
```

## API

Create a preview without opening the editor. Send SVG files as a form, repeating `logomark` for each option. File names become the labels.

```bash
curl https://lookit.revolve.trading/api/previews \
  -F logomark=@badge.svg \
  -F logomark=@monogram.svg \
  -F brandName="Acme" \
  -F fonts="Outfit,Syne" \
  -F primaryColor="#18181b"
# {"id":"V1StGXR8_Z5j","url":"https://lookit.revolve.trading/p/V1StGXR8_Z5j"}
```

The same endpoint takes JSON, with `logomarks` as a list of `{ "label", "svg" }`. Only a logomark, a `wordmark` SVG, or a `brandName` is required. Everything else falls back to the editor's defaults, and every field is listed under `PreviewConfig` in `app/types/index.ts`. For a second wordmark line, send `wordmarkLine2="Studio"` and `wordmarkLine2.lockWidth=true` in a form, or a `wordmarkLine2` object in JSON. `lockTaglineWidth=true` does the same for the tagline.

In uploaded SVGs, `#000000` becomes the primary color and `#0000FF` the accent. Uploads are capped at 10 MB.

Read back what clients picked with `GET /api/previews/:id/selections`. There are no API keys: anyone can create a preview, and anyone with its link can read it.

## Development

Requires [Bun](https://bun.sh).

```bash
git clone https://github.com/slastra/lookit.git
cd lookit
bun install
bun run dev
```

The dev server starts at `http://localhost:3000`. The SQLite database is created automatically on first request in the `data/` directory.

| Command              | Description                        |
| -------------------- | ---------------------------------- |
| `bun run dev`        | Start development server           |
| `bun run build`      | Build for production                |
| `bun run preview`    | Run production build locally        |
| `bun run lint`       | Lint and auto-fix with ESLint       |
| `bun run type-check` | Type-check with vue-tsc             |

## Deploying

### Docker

```bash
docker build -t lookit .
docker run -p 3000:3000 -v lookit-data:/app/data lookit
```

The app needs no environment variables. On Dokploy it builds with Railpack from `railpack.json`.

Mount `/app/data` as a volume to persist the SQLite database across container restarts.

### Manual

```bash
bun install
bun run build
bun run preview
```

The production server listens on port 3000. Ensure the `data/` directory is writable.

## License

MIT © 2026 Shaun Lastra. See [LICENSE](LICENSE).

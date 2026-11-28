# Marwan's Living Archive

An interactive personal portfolio built with **React and Vite**. Instead of a traditional page with a static project gallery, it combines a readable, independently scrolling portfolio with a full-screen **living mosaic** of projects, interests, writing, and other moments worth exploring.

The mosaic is made of genuine squares. Its geometry varies procedurally, its colors flow continuously across the canvas, and its entries open into detailed pages through a shared flashback-style navigation transition.

> **Project status:** An evolving personal website with illustrated covers for some entries.

## Getting started

**Requirements:** Node.js 20+ recommended, npm, and network access for the initial dependency installation.

```bash
npm ci
npm run dev
```

Open the local address printed by Vite (typically `http://localhost:5173`). To build and preview a production version:

```bash
npm run build
npm run preview
```

Run the automated layout and behavior tests with:

```bash
npm test
```

Deploy the contents of `dist/` to a static host. The portfolio uses client-side routes for `/`, `/projects`, `/writing`, `/contact`, and `/archive/<id>`. Configure the host to serve `index.html` as the fallback for page routes so direct visits and refreshes work.

## The experience

### Portfolio Mode

- A centered, vertically scrollable editorial page presents the introduction, projects, writing, and contact details.
- The surrounding mosaic occupies the **entire viewport**, including the space behind the three floating controls. Its square tiles meet the portfolio's side edges without a separate header or outer frame.
- Project and archive squares are clickable. Decorative squares are not.
- The mosaic scrolls passively, allowing visitors to encounter entries beyond the first screen without having to move it themselves.

### Archive Mode

- The **Archive** control makes the central portfolio recede while the mosaic reorganizes into an edge-to-edge, scrollable square gallery.
- The same archive content stays available; selecting an entry opens its detail view.
- The mosaic is an *orderly asymmetric square tiling*, **not** a mathematically perfect squared square. Repeated square sizes are intentional so the collection can grow freely.

### Smaller screens

- On phones, tablets, and narrow or short windows, Portfolio Mode uses **two visible vertical rails of squares** around a narrower reading panel.
- The rails scroll automatically. In Archive Mode, the squares reconfigure into an edge-to-edge grid with a column count adapted to the viewport.
- On smaller rails, images take priority over tiny, unreadable captions; the full title and details remain available after opening an entry.
- The responsive layout adapts when the window is resized or a device changes orientation.

### Literary Explorer

The Writing page and the Writing and Literary Club archive entries include an author picker, browsable quotations, and a saved-quotes view. The browser fetches quotes from Wikiquote and author records from Open Library in parallel. Live results require internet access and use public endpoints without API keys. Saved quotes are stored locally in the browser.

## Geometry: varied, but stable

The tiling system is implemented in `src/lib/mosaicLayout.js`.

- **Square-only geometry:** Every tile retains a 1:1 aspect ratio, including decorative filler.
- **Procedural variation:** A seeded generator rotates square formations, subdivides some squares into four children, and sometimes merges eligible children back into a larger square.
- **No repeated rigid template:** The generator varies the arrangements of neighboring square regions rather than repeating an identical module everywhere.
- **Readable achievement placement:** Desktop achievement entries occupy suitable larger squares; small subdivisions remain decorative.
- **Session-stable topology:** A layout seed is created once when the React app mounts. Resizing the browser, rotating a device, and entering or exiting Archive Mode do **not** reroll the underlying square formations. A full page reload can generate a different arrangement.
- **Responsive projection:** The same generated geometry is positioned and scaled for the available desktop space; compact layouts intentionally use simplified side streams and grids.

When achievements are added, the layout allocates further square regions as needed. It is not constrained to a fixed number of entries per row or to a perfect-square solution.

## Passive scrolling and motion

Automatic movement is controlled by `src/lib/autoScroll.js` and applied in `src/components/ArchiveMosaic.jsx`.

| Behavior | Current setting |
| --- | --- |
| Pause before automatic motion resumes | **2 seconds** after interaction |
| Scrolling direction | Downward |
| Cruising speed | About **25.3 px/second** |
| Ease into motion | **900 ms** |
| Ease out on non-manual pause | **650 ms** |
| Approaching the bottom | Slows gently before the endpoint |
| Return to the top | **2-second eased rewind**, followed by another downward pass |
| Direct touch/wheel input | Takes control immediately |
| Reduced-motion preference | Disables automatic movement |

To tune these, edit `SCROLL_RESUME_DELAY_MS`, `SCROLL_SPEED_PX_PER_MS`, `START_EASE_DURATION_MS`, `STOP_EASE_DURATION_MS`, and `REWIND_DURATION_MS` in `src/lib/autoScroll.js`.

The navigation animation is separate from the background scroll. Clicking an archive entry or internal page button triggers a brief zoom/flashback handoff; internal navigation uses the browser History API so Back and Forward remain available.

## Floating controls

Three circular controls hover directly over the collage, without a conventional navigation bar:

1. **Appearance:** Toggle light and dark mode.
2. **Language:** Switch the supported English/Arabic interface text.
3. **Archive:** Enter or leave Archive Mode.

The controls fade out after **3 seconds of inactivity** and reappear on pointer, touch, wheel, or keyboard interaction. They do not block the collage while hidden. Keyboard focus is also considered when hiding them.

Theme and language preferences are stored locally in the browser. The language switch covers interface strings and any Arabic entry fields supplied in the content data.

## Managing achievements

Edit **`src/data/achievements.js`** to add, update, or remove real entries. Each entry has a stable `id`, a title, a category, an image, text, and optional links.

```js
{
  id: 'new-project',
  category: 'Development',
  title: 'My New Project',
  summary: 'A concise explanation of the work.',
  body: 'The longer story, technical decisions, and results.',
  image: '/art/new-project.jpg',
  meta: '2026 · React · CSS',
  links: [
    { label: 'View project', href: 'https://example.com' },
  ],
  sample: false,
}
```

Images placed in `public/art/` can be referenced as `/art/filename.jpg`, `.png`, `.webp`, or `.svg`. Use real photographs and screenshots where possible. Replace `example.com` with a working destination; omit `links` or use an empty array when no verified URL exists.

Optional Arabic fields include `titleAr`, `categoryAr`, `summaryAr`, `bodyAr`, `metaAr`, `captionAr`, and `imageAltAr`. Individual links can have a `labelAr`. Keep IDs unique and stable so links such as `/archive/new-project` remain dependable.

### Optimizing images

After adding or updating raster artwork, run these commands from the project root to regenerate responsive WebP variants in `public/optimized/` and their manifest in `src/data/optimizedImages.json`.

```bash
python -m pip install Pillow
python scripts/optimize-images.py
```

The app uses the manifest to offer multiple image sizes, and assets without a manifest entry are served from their original paths.

### Content and contact notes

- Some early project covers are locally created SVG illustrations rather than genuine project screenshots.
- The portfolio's contact page links to public profiles; it does not pretend to send messages through a nonfunctional contact form.
- Replace example copy, placeholder metadata, and unverified imagery as the archive develops.

## Customizing the appearance

The React app loads **`src/styles/global.css`** from `src/main.jsx`. The repository also contains earlier stylesheets at `css/styles.css` and `src/global.css`.

| What to change | Where to look |
| --- | --- |
| Light-mode color field | `:root` → `--mosaic-horizontal`, `--mosaic-vertical` |
| Dark-mode color field | `:root[data-theme="dark"]` → the same variables |
| Rate of vertical color variation | `.mosaic-plane` → `background-size` (currently `100% 2200px`) |
| Tile outlines, typography, image treatment | `.mosaic-tile`, `.tile-title`, `.tile-visual` |
| Portfolio width and spacing | `.portfolio-panel` and `computeMetrics()` in `mosaicLayout.js` |
| Floating-button appearance and position | `.floating-controls`, `.orb-button` |
| Floating-button idle delay | `CONTROLS_IDLE_MS` in `FloatingControls.jsx` (currently `3000`) |
| Decorative pattern artwork | `src/lib/ambientPattern.js` |

**Color design:** The decorative squares use a shared continuous gradient beneath the tiles, rather than unrelated color palettes assigned to groups. Changing the gradient stops adjusts the color landscape without changing the tiling geometry.

## Performance approach

The site is designed to remain usable as the archive expands:

- Procedural formations are generated deterministically and cached by module/seed.
- Only tiles near the visible scroll window are mounted; distant decorative squares do not remain in the DOM.
- Decorative SVG artwork is cached per tile identity.
- React updates the visible set in scroll-position buckets rather than on every animation frame.
- Resize handling is delayed to avoid repeatedly rebuilding the layout during continuous zoom or resizing.
- Automatic motion changes the mosaic's **scroll position**, not the transform of every individual tile.

These are architectural optimizations, **not a guarantee of a particular frame rate**. Test large real-world datasets, image sizes, and the target browsers before release.

## Project structure

```text
index.html                      Vite HTML entry point
package.json                    npm scripts and dependencies
package-lock.json               Locked npm dependencies
README.md                       Project guide
css/
  styles.css                    Earlier portfolio stylesheet
dist/                           Generated production site and bundled assets
docs/
  mosaic-growth.svg             Historical growth illustration
  AI-Conversation.md            AI conversation record
  AI Declaration.md.pdf         AI declaration
  ai-usage-report.md            AI usage report
  Artifacts/                    Assignment evidence and archived snapshots
presentation/
  slides.pdf                    Presentation slides
  demo-video.mp4                Website demonstration
public/
  portrait.png                  Portfolio portrait
  art/                          Original project and archive images
  optimized/                    Responsive WebP variants and other image assets
scripts/
  make_art.py                   Generates SVG illustrations
  make_diagram.py               Generates the historical growth diagram
  optimize-images.py            Generates responsive images and their manifest
src/
  main.jsx                      React entry point
  App.jsx                       App state, routes, archive mode, navigation
  global.css                    Earlier React stylesheet
  components/
    ArchiveMosaic.jsx           Tiles, visible-window rendering, scrolling
    PortfolioPanel.jsx          Home, projects, writing, contact, entry pages
    LiteraryExplorer.jsx        Author lookup, quotations, and saved quotes
    FloatingControls.jsx        Theme, language, and archive buttons
    TransitionLayer.jsx         Zoom/flashback navigation overlay
    Icons.jsx                   Shared icons
  content/
    translations.js             English/Arabic interface strings
    localizeEntry.js            Localized entry fields, captions, and alt text
  data/
    achievements.js             Archive entries and demo samples
    optimizedImages.json        Responsive image manifest
  hooks/
    useViewport.js              Responsive viewport measurements
  lib/
    mosaicLayout.js             Square geometry and responsive projection
    visibleMosaicTiles.js       Viewport-based tile selection
    ambientPattern.js           Procedural decorative SVGs
    ambientPattern.test.js      Decorative pattern tests
    autoScroll.js               Easing, pauses, looping/rewind behavior
    imageAssets.js              Responsive image and variant selection helpers
    literaryApis.js             Wikiquote and Open Library requests and parsing
  styles/
    global.css                  Themes, layout, typography, animation
tests/
  *.test.js                     Layout, scrolling, controls, localization,
                                literary API, and image checks
```

The growth diagram in `docs/mosaic-growth.svg` depicts an earlier fixed-module layout.

## Accessibility and deployment checklist

Before publishing, verify the following on the actual devices and browsers you intend to support:

- [ ] Light and dark themes are legible, including decorative tiles and text contrast.
- [ ] Mobile portrait, mobile landscape, tablets, and narrow desktop windows show usable side rails or the complete archive grid.
- [ ] The collage scrolls and rewinds smoothly without preventing manual touch or wheel navigation.
- [ ] Floating controls can be revealed and reached with keyboard and touch input.
- [ ] `prefers-reduced-motion` is respected.
- [ ] Each real project has correct content, images, alt text, and functioning links.
- [ ] Direct URLs and browser Back/Forward work after deployment.
- [ ] A production build completes with `npm run build`.

---

*Built as a portfolio that can grow with its owner: a readable introduction in the foreground and an explorable archive of work and ideas around it.*

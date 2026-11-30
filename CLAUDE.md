# FULL SALSING — Agent Instructions

---

## PART 1: WRITING NEW SALSINGS (most frequent task)

This is the main thing you'll be asked to do. When the user says "write a salsing", "add news", or similar — follow these rules exactly.

### Where to write
- File: `news-data.json`
- **Always prepend** — insert the new item at the **top** of the `"news"` array
- **Never append** to the bottom; the site renders items in array order, top = newest

### Commit message
After adding salsings, commit with a short message listing the topics, e.g.:
`Add salsings: topic one and topic two`

### ID assignment
- Look at the current highest `id` in the array (it's the first item)
- Assign `id: current_highest + 1`

### Required fields
```json
{
  "id": 27,
  "title": "🚨 BREAKING: Something Outrageous Just Happened",
  "content": "1-3 sentences of spicy commentary. Sarcastic, punchy, entertaining.",
  "category": "AI",
  "size": "medium"
}
```

| Field | Rules |
|-------|-------|
| `id` | Next integer after current highest |
| `title` | Emoji + ALL CAPS label + punchy headline. Max 80 chars. |
| `content` | 1–3 sentences. Gossip tone. Sarcasm welcome. Not harmful. |
| `category` | One of: `Tech`, `Software`, `Programming`, `AI` |
| `size` | `small` (1 sentence hot take), `medium` (default), `large` (big story) |

### Optional fields
| Field | Use when |
|-------|----------|
| `link` | Source URL — renders as a sriracha 🌶️ button |
| `tweet_url` | Twitter/X URL — auto-embeds the tweet |
| `embed_html` | Custom embed HTML block |
| `image` | Image URL for visual content |
| `image_thumb` | Set `true` to render the image as a small square floated left (default renders full width) |
| `image_width` | Number 1–100 to float the image at that percentage of the card width, with text wrapping around it (e.g. `25`) |

### Title format
- Start with an emoji: 🚨 🔥 ⚡ 💥 🌶️ 💉 🤡 🇨🇳 ⚖️ 💊
- Follow with an ALL CAPS label: `BREAKING:`, `EXCLUSIVE:`, `SHOCKING:`, `LOSER ALERT:`, `CONFIRMED:`
- Then a punchy, sensational headline
- Examples:
  - `🚨 BREAKING: New Framework Claims to Be 10x Better`
  - `🔥 EXCLUSIVE: DevOps Engineer Hasn't Slept 73 Hours`
  - `⚖️ LOSER ALERT: Elon's $135B Lawsuit Crashes in Two Hours`
  - `💊 BREAKING: Drug Discovery AI Now Speaks Human — No PhD Required`

### Content tone
- Tech gossip energy — irreverent, sarcastic, entertaining
- Phrases like: "Sources say...", "Insiders report...", "Rumor has it...", "Nobody asked but..."
- Include real details (company names, numbers, context) to make it feel grounded
- Punchy ending — a kicker sentence that lands
- **Not harmful** — no personal attacks, no misinformation presented as fact

---

## PART 2: WEB DESIGN & IMPLEMENTATION

Reference this section only when modifying the site's look, structure, or behaviour.

### Tech stack
- Pure HTML + CSS + vanilla JS — no frameworks, no npm, no build step
- Single page: `index.html`
- All news loaded from `news-data.json` via `script.js`

### File structure
```
fullsalsing/
├── index.html          # Only page
├── share.html          # Share page template / legacy ?id= page
├── styles.css          # All styling
├── script.js           # News loader, carousel, share buttons
├── share.js            # Renders a salsing from news-data.json
├── news-data.json      # All content
├── fullsalsing.png     # Header banner
├── og-image.png        # 1200×630 card used by link previews
├── sriracha.webp       # Link button icon
├── background.png      # Tiled background pattern
├── s/                  # Generated /s/<id>/ share pages (not committed)
└── scripts/            # Autosalsing, feed, and share-page generators
```

### Design system
- **Aesthetic**: Soft gossip magazine — pastel pink, glass-morphism, no harsh retro/pixel effects
- **Layout**: 2-column grid on desktop, 1 column on mobile
- **News blocks**: 75% opacity, backdrop-filter blur, soft shadows

**Color palette** (`styles.css` `:root`):
```css
--primary-pink: #FFB6D9;
--hot-pink:     #FFC0CB;
--light-pink:   #FFE4E1;
--dark-bg:      #FFF0F5;
--text-dark:    #333333;
```

**Banner**: 35% page width, max 600px (`styles.css` `.header-banner`)

### Carousel
- Full-bleed band (100vw, square edges) with a compact height
- The carousel and top pager live in a sticky band (`#sticky-band`) that pins to the top while scrolling
- When stuck, the band gets a frosted background and a small logo fades/slides in over the left side of the carousel
- Rotates 20 phrases every 4 seconds
- Glittery rainbow gradient text (Deep Pink → Gold → Turquoise → Hot Pink → Purple)
- Smooth slide-in from top, hold, slide-out to bottom
- Phrases defined in `script.js` → `CAROUSEL_SENTENCES` array
- Timing in `styles.css` → `.carousel-item { animation: carouselFade 4s ... }`

### "matrix" easter egg
- Typing `matrix` anywhere on the page turns the **whole page** into the Matrix: black background, a full-screen canvas of falling green katakana behind the content, green terminal styling for every salsing, and the animated ASCII logo in the header; typing it again unplugs everything
- `matrix.js` handles the key sequence, the digital rain canvas (`requestAnimationFrame`, throttled to ~18fps, paused when the tab is hidden, one static frame under `prefers-reduced-motion`), mounts the ASCII art, and remembers the mode in `sessionStorage`
- The artwork is `ascii/fullsalsing-ascii.gif`, only fetched on first trigger
- Styles live in `styles.css`: the header/GIF rules under the `matrix` section near the top, the full-page theme in the `"matrix" full-page mode` block at the end of the file

### Share links (copy button + share page)
- Each card gets a `.block-actions` row bottom-right with the external **Link...** button and a **Copy** button
- Copy writes `s/<id>/` (built from `location.href`, so LAN links work too) and flashes "Copied!" for 1.6s; `copyToClipboard()` falls back to a hidden textarea when the Clipboard API is unavailable
- `scripts/generate_share_pages.py` runs in the Pages workflow and writes `s/<id>/index.html` for every salsing. It uses `share.html` as the template and bakes the salsing title + opening text into the description/OG/Twitter tags, so preview bots (Telegram, Slack…) show the real story. `s/` is gitignored and never committed
- `share.html` is still a single static shell for legacy `?id=` links; `share.js` reads `window.SALSING_ID`, `?id=` or `#<id>`, fetches `news-data.json`, renders that salsing as `.share-block` and sets the document title. Unknown ids render `.share-missing`
- Generated pages add `<base href="../../">` so `share.js`, `news-data.json`, the CSS and images resolve from the site root
- `?salsing=<id>` on the main page finds the salsing across all pages via `revealSalsing()`, switches page if needed, scrolls to it and pulses `.salsing-highlight`
- Card markup: `.block-actions` is hidden inside `.game-board .game-card` like the other chrome

### "game" easter egg
- Typing `game` anywhere launches **Salsing Breaker**, an inverted Arkanoid game: the pepper paddle is at the top, the ball travels down through the newest salsings, and the bottom wall sends it back up
- `game-loader.js` watches for the word and loads `game.js` on demand (the payload is not fetched until the egg is triggered)
- The board reuses the **actual `.news-block` elements** currently rendered in `#blocks-container`: they are moved into `.game-board`, restyled with `.game-card` into a bottom-anchored wall (3×4 desktop, 2×6 mobile, real titles + content snippets), and put back on close (scroll position restored). On launch they animate from their original page rects to the wall with a rainbow trail canvas (`.game-trails`). If none exist, real cards are built from `newsStore` via `createNewsBlock`
- Mouse/touch or ←/→ / A/D moves the pepper; Space serves/restarts; P pauses; Esc or the × button closes
- Each destroyed card spawns a canvas popup with a random exclamation: `SALSING!`, `PEIM!`, `GOOD ONE!`, `CONCHETIZING!`, `CHIVITS!`, `JODETE ANDONI`, `XABI TRAITOR`, `PAELLA DE CHORIZO`, `ENSALADA DE HOSTIAS`
- The ball is `pball.png`; it gets a spin/rotation kick on wall, paddle, and block impacts
- Overlay/board styles live in `styles.css` under the `game` section; the `.game-card` overrides are at the end so they beat the site's `.news-block` rules

### "wind" easter egg
- Typing `wind` blows every real `.news-block` card off the page with a gust overlay and then returns them; it uses per-card CSS variables (`.wind-blown` / `.wind-return`) and a fixed `.wind-gust` streak layer
- Ignored while the game is open or while a gust is busy; `window.Wind.isBusy()` is checked by `game-loader.js`
- Reduced-motion falls back to a short fade instead of the flight
- On mobile, the bottom `.mobile-eggs` dock exposes ASCII/GAME/WIND buttons; `mobile-eggs.js` calls `window.MatrixLogo`, `window.SalsingGameLoader`, and `window.Wind`

### Pagination### Pagination
- 12 salsings per page (`ITEMS_PER_PAGE` in `script.js`)
- A compact right-aligned selector sits above the grid (`#pagination-top`), with the full-size one below (`#pagination`)
- The top bar keeps the current scroll position; the bottom bar scrolls back to the news
- Prev / numbered pages / Next controls rendered into both bars
- Current page is reflected in the URL as `?page=N` for shareable links

### Twitter/X embeds
- Any `link` or `tweet_url` pointing to twitter.com or x.com auto-embeds
- Uses Twitter's official `widgets.js` — no API key needed
- Custom embeds via `embed_html` field

### Deployment
```bash
git add .
git commit -m "Add salsings"
git push origin main
```

Static hosting only — no backend, no database, no build process required.

---

## PART 3: CONTENT REFERENCE

### Categories
| Category | Use for |
|----------|---------|
| `Tech` | General technology news |
| `Software` | Tools, frameworks, libraries |
| `Programming` | Languages, paradigms, dev culture |
| `AI` | LLMs, ML drama, AI company news |

### Block sizes
| Size | When to use |
|------|-------------|
| `small` | One-liner hot take |
| `medium` | Standard gossip item — **use this by default** |
| `large` | Big stories needing more space |

---

## PART 4: AUTOSALSING (automated news harvesting)

When the user says **"autosalsing"** — follow this exact workflow. Do not skip steps.

### Step 1 — Fetch the front pages

Use the `WebFetch` tool to fetch both pages **in parallel**:
- `https://news.ycombinator.com/`
- `https://techcrunch.com/`

Extract all visible headlines and their URLs.

### Step 2 — Match to salsing topics

Filter headlines to only those that fit the site's topic universe:
- AI drama (LLMs, model releases, AI company beef, AGI hype)
- Corporate lawsuits & tech legal battles
- Chip wars, GPU supply, semiconductor geopolitics
- Dev culture absurdity (vibe coding, frameworks, "10x" claims)
- Startup personalities & founder drama
- Big Tech power moves (acquisitions, layoffs, pivots)
- Geopolitics intersecting with tech (export controls, bans, state-sponsored)

Discard: pure finance, sports, politics without tech angle, lifestyle, non-tech science.

Pick **2–6 stories** that would make the best salsings. Prefer juicy, surprising, or drama-adjacent stories.

### Step 3 — Draft the salsings

For each selected story, draft a salsing following PART 1 rules exactly:
- Read `news-data.json` to get the current highest `id`
- Assign IDs sequentially starting from `current_highest + 1`
- Set `link` to the source URL (HN or TechCrunch article URL)
- Title: Emoji + ALL CAPS label + punchy headline (≤80 chars)
- Content: 1–3 sentences, gossip tone, grounded in real details
- Category: Tech / AI / Software / Programming
- Size: **always `small`** — autosalsings must fit two per row in the two-column
  grid, so never use `medium` or `large` (a large block spans both columns and
  leaves a visible hole)

### Step 4 — Individual approval loop

**Present each drafted salsing one at a time.** For each one:

1. Show the full JSON block
2. Show a preview of how the title and content read together
3. Ask: **"Add this salsing? (yes / skip / edit)"**
   - `yes` → mark it as approved, move to next
   - `skip` → discard it, move to next
   - `edit` → let the user provide corrections, update the draft, re-show it, ask again

Do **not** write anything to `news-data.json` until all items have been reviewed.

### Step 5 — Write approved salsings

After all items are reviewed:
- If zero items approved → stop, tell the user nothing was added
- If 1+ items approved:
  - Re-read `news-data.json` to confirm current highest `id` (in case it changed during the session)
  - Re-assign IDs sequentially from `current_highest + 1`, in approval order
  - Prepend all approved items to the top of the `"news"` array (newest first)
  - Commit following PART 1 rules: `Add salsings: topic one and topic two`

### Rules
- Never write to `news-data.json` before all approval prompts are done
- Never batch-approve — each salsing must be shown and confirmed individually
- Always set `link` to the original article URL
- **Never publish a story that is already on the site** — no repeats from a
  different angle, headline or source. The CI autosalsing passes recent
  headlines to the model and drops duplicates (same URL or ≥60% similar title).
- **Autosalsings are always `small`** so two fit per row; never `large`.
- IDs must be contiguous integers; re-check after all edits

---

**FULL SALSING** — Where Tech Gets Spicy 🌶️

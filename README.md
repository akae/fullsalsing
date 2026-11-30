# 🌶️ FULL SALSING — Tech Gossip with a Spicy Flavour

**[fullsalsing.com](https://fullsalsing.com)** — Sensationalist tech news, programming gossip, and AI drama.

## Tech Stack

- Pure HTML + CSS + vanilla JS — no frameworks, no npm, no build step
- All news stored in `news-data.json`, loaded on page load
- Deployed via **GitHub Pages** (`main` branch → auto-deploy)

## File Structure

```
fullsalsing/
├── index.html          # Main page
├── share.html          # Single-salsing share page template / legacy ?id= page
├── styles.css          # All styling
├── script.js           # News loader, carousel, share buttons
├── share.js            # Renders a salsing from news-data.json
├── news-data.json      # All news content
├── fullsalsing.png     # Banner image
├── og-image.png        # 1200×630 card used by link previews
├── sriracha.webp       # Link button icon
├── background.png      # Tiled background pattern
├── s/                  # Generated /s/<id>/ share pages (not committed)
├── scripts/            # Autosalsing, RSS feed, and share-page generators
├── QUICKSTART.html     # Quick reference for content authors
├── CLAUDE.md           # Agent instructions (salsing format, autosalsing)
└── README.md           # This file
```

## How to Update News

**Always prepend** new items at the top of the `"news"` array in `news-data.json`. The site renders items in array order — top = newest.

### News item structure

```json
{
  "id": 27,
  "title": "🚨 BREAKING: Your Sensationalist Headline Here",
  "content": "1-3 sentences of spicy commentary...",
  "category": "Tech",
  "size": "medium",
  "link": "https://example.com/source-url"
}
```

| Field | Required | Rules |
|-------|----------|-------|
| `id` | ✅ | Next integer after current highest |
| `title` | ✅ | Emoji + ALL CAPS label + headline. Max 80 chars. |
| `content` | ✅ | 1–3 sentences. Gossip tone. Sarcasm welcome. |
| `category` | ✅ | `Tech`, `Software`, `Programming`, or `AI` |
| `size` | ✅ | `small`, `medium` (default), or `large` |
| `link` | ☐ | Source URL — renders as a 🌶️ sriracha button |
| `embed_html` | ☐ | Custom embed HTML block |
| `image` | ☐ | Image URL for visual content |
| `image_thumb` | ☐ | `true` renders the image as a small 96px thumbnail floated left |
| `image_width` | ☐ | Float the image at this percentage of the card width (e.g. `25`), text wraps around it |

### Title format

```
[Emoji] [ALL CAPS LABEL]: [Punchy headline]
```

Examples:
- `🚨 BREAKING: New Framework Claims to Be 10x Better`
- `⚖️ LOSER ALERT: Elon's $135B Lawsuit Crashes in Two Hours`
- `🔥 EXCLUSIVE: DevOps Engineer Hasn't Slept 73 Hours`

### Content tone

Gossip magazine energy. Use phrases like "Sources say...", "Insiders report...", "Rumor has it...". Ground it with real names and numbers. End with a punchy kicker. Not harmful.

## Shareable links

Every salsing card has a **Copy** button next to its **Link...** button. It copies a URL of the form
`https://fullsalsing.com/s/<id>/`.

Those pages are generated at deploy time by `scripts/generate_share_pages.py` from `share.html` and
`news-data.json`. Each one has the salsing's own title and opening text in its description, OG and
Twitter tags, so Telegram, Slack and friends show the actual story in the link preview. The generated
`s/` directory is not committed; the Pages workflow rebuilds it on every deploy. To preview locally,
run `python3 scripts/generate_share_pages.py` first.

`share.html?id=<id>` remains as a legacy fallback for older links. Typing/opening `/?salsing=<id>` on
the main page scrolls to that card, switching pages if needed.

## Autosalsing

Say **"autosalsing"** to an AI agent (with `CLAUDE.md` loaded) to run the automated news harvesting workflow:

1. Fetches front pages of Hacker News and TechCrunch
2. Picks 2–6 stories matching the site's topic universe
3. Drafts salsings in the correct format with source links
4. Shows each one for individual approval (yes / skip / edit)
5. Writes only approved items and commits

In CI, the **Generate Salsings** GitHub Action runs daily at 07:00 Spanish time (Europe/Madrid) and publishes 2 salsings picked from the top-voted / most important stories. These are always written with `size: "small"` so two fit side by side in the grid.

## Easter eggs

Type **`matrix`** anywhere on the site to replace the header sticker with an
animated ASCII version of the logo. Type it again to bring the sticker back.
The mode persists for the tab via `sessionStorage`.

- `matrix.js` — key-sequence detection and mounting
- `ascii/fullsalsing-ascii.gif` — animated header artwork (loaded only on first trigger)
- `styles.css` — the `matrix` section has the frame + reveal

Type **`game`** anywhere to play **Salsing Breaker**, an inverted Arkanoid
game. The pepper paddle sits at the top, the ball travels down through the
salsings, and the bottom wall sends it back. Mouse/touch or ←/→ / A/D
moves the pepper; Space serves and restarts; P pauses; Esc or × closes.

The blocks are the **actual `.news-block` cards from the current page**,
moved into the game board and arranged in a big, bottom-anchored wall:
3 columns × 4 rows on desktop, 2 × 6 on mobile. The real card titles and
content snippets are visible. On launch the cards fly from their original
page positions into the wall, leaving rainbow trails. Everything is restored
when the game closes. If the page has no cards yet, the game builds them
from `newsStore` through the site's own `createNewsBlock` factory.

- `game-loader.js` — key-sequence detection, loads the game on demand
- `game.js` — canvas physics/HUD, real DOM cards as targets, win/lose states
- `styles.css` — the `game` section and the compact `.game-card` overrides
- Every destroyed card pops a random exclamation: **SALSING!**, **PEIM!**,
  **GOOD ONE!**, **CONCHETIZING!**, **CHIVITS!**, **JODETE ANDONI**,
  **XABI TRAITOR**, **PAELLA DE CHORIZO**, or **ENSALADA DE HOSTIAS**
- The ball is `pball.png`; it gets a spin/rotation kick whenever it hits the
  walls, the pepper, or a block

Type **`wind`** anywhere to send a gust across the page. The real salsing
cards tumble off to the right, a gust of streaks sweeps over the page, and
then they flutter back after a beat. Reduced-motion users get a simple fade
instead of the flight.

On mobile, a fixed glass dock at the bottom gives you the three eggs without
typing: **▦ ASCII**, **🎮 GAME**, **🌬️ WIND**. The buttons use the same
`MatrixLogo`, `SalsingGameLoader`, and `Wind` APIs as the typed triggers.

## Design

- **Aesthetic**: Soft gossip magazine — pastel pink, glass-morphism
- **Layout**: 2-column grid on desktop, 1 column on mobile
- **Carousel**: 20 rotating phrases, rainbow gradient, 4s interval (`script.js` → `CAROUSEL_SENTENCES`)

Color palette (`styles.css` `:root`):
```css
--primary-pink: #FFB6D9;
--hot-pink:     #FFC0CB;
--light-pink:   #FFE4E1;
--dark-bg:      #FFF0F5;
--text-dark:    #333333;
```

## Deployment

Push to `main` — GitHub Pages deploys automatically.

```bash
git add news-data.json
git commit -m "Add salsings: topic one and topic two"
git push origin main
```

# Tartan Puffins · FTC Team #33055

Website for FTC Team #33055 (Campbell Robotics 2) at Campbell Collegiate, Regina, SK.
Plain HTML, CSS and a little JavaScript. No build step, no frameworks.

## Folder structure

```
ftc_website/
├── index.html              Home page: title page, contents, who we are, last season
├── pages/                  One file per tab in the menu
│   ├── robot.html          2026–27 reveal (coming soon) + how the DECODE robot worked
│   ├── team.html           2026–27 roster (coming soon), how we work, coaches & mentors
│   ├── outreach.html       What we did, what's next, 2026–27 log (coming soon)
│   ├── sponsors.html       Sponsor wall (coming soon), how we fund the team
│   ├── media.html          Gallery (coming soon), Instagram & YouTube
│   └── join.html           Ways to join, contact
├── assets/
│   ├── css/
│   │   └── main.css        All styles (colours, fonts, tabs, tables, footer)
│   ├── js/
│   │   ├── main.js         Light/dark toggle, footer year
│   │   ├── puffin-egg.js   Puffin scene (home intro + logo click)
│   │   └── motion.js       Interactions (version switcher, progress line, menu underline, reveals)
│   ├── fonts/avenir/       Avenir font files (body text)
│   └── img/
│       └── puffin-mark.svg Logo mark, also used as the favicon
├── package.json
└── README.md
```

## Preview it locally

Double-clicking `index.html` may work, but some browsers block local font files opened
that way, so the body text can fall back to another font. A tiny local server always works.
Run this from this folder, then open http://localhost:5173:

```
python -m http.server 5173
```

or `npx serve .`, or the "Live Server" extension in VS Code.

## Editing

- **Text** lives in the HTML files. Each section is marked with a comment like `<!-- ===== 01 Who we are ===== -->`.
- **Tabs and footer** are copied into every page. If you add or rename a tab, update all 7 files,
  the Contents list on the home page, and the "Page N of 7" number in each footer.
  Pages inside `pages/` link with `../` (for example `../index.html`, `../assets/...`).
- **Colours and fonts** are CSS variables at the top of `assets/css/main.css` ("Tokens").
- **Empty tabs** use `<p class="todo">`. Replace it when the real content is ready.
- **Tables** number their captions across the site (Table 1, Table 2, …), like the engineering portfolio.

## Design

Clean "tech studio" look, using a 60 / 30 / 10 colour rule:

- **Major 1, cream `#f6f4ee` (~60%):** page backgrounds.
- **Major 2, ink `#111613` (~30%):** text, the code panel on the home page, the dark band and the footer.
- **Minor, team green `#15762b` (~10%):** highlighted words (`<em>` in headings, `<mark>`), the active tab, buttons and small markers.
  A lighter green (`#4cc36d`) is used only on dark backgrounds.
- **Fonts:** Chakra Petch (headings), Avenir (body), JetBrains Mono (labels and code), Zen Dots (the team wordmark).
- **Home hero:** a code panel that describes the DECODE V3 robot in Java. Edit it in `index.html`.
- **Dark mode:** the round button at the right of the header switches light/dark. Each visitor's choice is
  remembered; until they pick, the site follows their device's setting. Dark mode keeps the same rule —
  near-black background, cream text, lightened team green as the only accent. Its colours are in
  `assets/css/main.css` under `:root[data-theme="dark"]`. Each page's `<head>` has a one-line script that
  applies the saved theme before the page draws, so there is no white flash.
- **Puffin animation (home intro + logo):** a short scene in the middle of the screen — a puffin flies in,
  dives, comes up with fish, and "FTC TEAM 33055" hovers above it.
  - **Intro:** it plays by itself every time someone lands on the home page (`<body data-puffin-intro>` in
    `index.html`), then closes after about 6 seconds. Click or Esc skips it. A small script in `index.html`'s
    `<head>` dims the page from the first frame so nothing flashes first; it clears itself after 3 seconds if
    the animation script can't load. If the page opens in a background tab, the intro waits until it's viewed.
    To turn the intro off, remove `data-puffin-intro` and that `<head>` script.
  - **Logo:** clicking the puffin icon in the header plays it on any page. The team name next to the icon is
    still the link to the home page. It closes on click or Esc, or by itself after about 7.5 seconds.
- **Interactions** (`assets/js/motion.js`, styles in the "Interactions" section at the end of `main.css`):
  - **Robot version switcher:** V1 / V2 / V3 tabs in the home page code panel re-type the robot's code and swap
    the stats. The snippets are in `VERSIONS` at the top of `motion.js`.
  - **Progress line:** a thin green line under the header fills as you scroll.
  - **Menu underline:** slides to the tab you point at, and rests under the current page.
  - **Reveals:** the home strip, Explore rows, table rows and "How we work" columns rise in once as you scroll.
    The home hero rises in as the intro closes.
  - **Page transitions:** the header stays put while the page slides softly (CSS `@view-transition`; browsers
    without it just change page normally).
  - **Light/dark switch:** the new theme grows as a circle from the toggle (in `main.js`).
  - Only transform and opacity move. Visitors who ask for reduced motion get instant changes, and nothing is
    hidden unless the script runs.
  Everything is in `assets/js/puffin-egg.js`: the drawing (`SCENE`), the timings (`MOTION`) and the flight
  path (`PUFFIN_PATH`). Its colours are at the end of `assets/css/main.css`. Visitors whose device asks for
  reduced motion see the finished picture with a short fade instead.

## Still to fill in

| Where | What's needed |
|---|---|
| `pages/robot.html` | 2026–27 robot photos, specs and reveal video |
| `pages/team.html` | 2026–27 roster; confirm this season's coaches and mentors |
| `pages/sponsors.html` | 2026–27 sponsor names and logos (and sponsorship tiers, if any) |
| `pages/media.html` | Photo gallery and videos |
| `pages/outreach.html` | 2026–27 outreach events |
| `pages/join.html` | A team email address, if you want one listed |
| `assets/img/` | Team and robot photos |

Content for last season comes from the DECODE engineering portfolio (July 16 update) and the CRLA style guide.

## Note on fonts

Avenir is a commercial typeface. Check that the team has a licence to publish these font files.
If not, replace `assets/fonts/avenir/` with a free font and update the `@font-face` rules at the top of `main.css`.

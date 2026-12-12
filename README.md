# চারু · charu.com.bd

The website for চারু (Charu), the handloom saree page at facebook.com/charubd1.
A static site: plain HTML, CSS and JavaScript, no framework and no build server, so GitHub Pages can host it as it is.

## Look at it locally

```bash
cd charu-website
python3 -m http.server 8080
```

Then open http://localhost:8080. Opened straight from the disk, the film and the language switch will not run (browsers block scripts from local files); a server or GitHub Pages runs everything.

## What is where

| Path | What it holds |
| --- | --- |
| `index.html` | The main site, the maison edition: a film first screen, the eight weaves as tiles, lookbook, recent sarees, clients, ordering. Generated from `src/luxe.template.html`. |
| `atelier.html` | The first design (swatch-strip chooser over moving light), kept as a second edition and linked from the footer. Generated from `src/index.template.html`. |
| `css/luxe.css`, `js/luxe.js` | Styles and script for the maison edition (film, nav, reveals). |
| `motion.html`, `css/motion.css`, `js/motion.js` | The motion edition: a HyperFrames weave film as the first screen, a sliding ribbon of weave names, the Remotion lookbook reel and scroll-driven reveals. |
| `media/` | The hero films (`hero-1600.mp4` for wide screens, `hero-720.mp4` for phones) and their still posters. |
| `src/index.template.html` | The page's fixed text (English, with the Bangla in `data-bn` attributes). |
| `src/catalogue.json` | The things that change: the eight weaves, the lookbook band, the recent sarees, client photos and reviews. |
| `tools/build.mjs` | Puts the catalogue into both templates and writes `index.html` and `atelier.html`. |
| `css/` | `tokens.css` and `base.css` (the design system), `site.css` (the page). |
| `js/site.js` | Language switch, the weave chooser, the "Ask about this one" button, the sticky order bar. |
| `js/air.js` | The moving light behind the first screen (WebGL; it stays still for visitors who turn motion off). |
| `img/` | Every photograph, as WebP in several widths. All come from চারু's own Facebook albums. |

## Change the sarees

1. Put new photos in `img/` (WebP; export each at the widths listed in the catalogue, e.g. 480, 800 and 1200 px wide).
2. Edit `src/catalogue.json`: for a recent saree, its name in English and Bangla, its colours, the Facebook photo link (so "Ask about this one" sends the exact photo), and the image.
3. Rebuild:

```bash
node tools/build.mjs
```

## How ordering works on the site

There is no cart. Every button opens চারু's Messenger (m.me/charubd1), the same way the Facebook page sells.
"Ask about this one" also copies a ready message with the saree's Facebook photo link, so the customer only pastes it and adds name, address and phone.

## Publish on GitHub Pages with charu.com.bd

1. Create a repository (for example `charu-website`) and push this folder to it.
2. On GitHub: Settings, Pages, "Deploy from a branch", branch `main`, folder `/ (root)`.
3. Still in Settings, Pages, enter `www.charu.com.bd` as the custom domain (GitHub writes a `CNAME` file), and tick "Enforce HTTPS" once it is offered.
4. At the domain's DNS (the .bd registrar's panel):
   - `www` as a CNAME record pointing to `<your-github-username>.github.io`
   - the bare `charu.com.bd` as four A records: 185.199.108.153, 185.199.109.153, 185.199.110.153, 185.199.111.153
5. DNS can take a few hours. Then https://www.charu.com.bd serves this site.

## Facts the site states, and where they come from

All from the Facebook page as read on 12 December 2026: 213K followers, 94% recommend (253 reviews), the address (Rampura, Banasree, Dhaka 1219), phone 01906-987434, charubd1@gmail.com, the order, delivery and return policy (48 hours and ৳100 inside Dhaka, 72 hours and ৳150 outside, cash on delivery, no change-of-mind returns, faulty pieces returned, exchanged or refunded), the album names and photo counts, and the pre-order note about Maheshwari shipments from India arriving in about two weeks. If any of these change, update `src/index.template.html` and rebuild.

## Speed

No framework: plain HTML, CSS and under 20 KB of JavaScript. On a phone the first load is about 650 KB (poster, visible photos, fonts) and the headline paints in about a quarter of a second on a fast connection. The film (1.8 MB on phones, 2.5 MB on wide screens) starts only after the page has loaded, and never on Data Saver, 2G or for visitors who turn motion off. The full Bangla fonts load only when someone switches to Bangla.

To remake the film from new photos, see the ffmpeg commands in `tools/FILM.md`.

## Films

The main hero film (`media/hero-*.mp4`) is rendered with Remotion and the motion edition's weave film (`media/weaves-*.mp4`) with HyperFrames. Their sources live in `~/projects/Personal/charu-motion` (`rm/` and `hf/`, `hf-tall/`).

# Quads Gym website concept

A concept redesign for Quads Gym, 3727 N Broadway, Chicago. Built by Jason Kemp as a pitch.

This is not the gym's live site. Nothing here books, sends or charges. Every page says so, and the pages carry `noindex` so search engines skip them. The gym's live site is https://www.quadsgym.com/.

## What it shows

- A rates page where a visitor picks a pass or membership, leaves a name and pays at the front desk.
- Open or closed status at the top of every page, read from the posted hours.
- Trainers on their own page, with one request form for the desk.
- The gym's story with dates from the 50th anniversary coverage.
- A staff inbox demo at `#admin` that collects every request made on the site.
- An "About this concept" panel with the audit, the changes, the plan and questions for the owners.

## Folder map

```
index.html      all pages; each <section class="view"> is one page
css/site.css    all styles; colors and fonts are the tokens at the top
js/site.js      hours, routing, forms, the demo inbox, the About panel
img/            webp images
.nojekyll       empty file so GitHub Pages serves the folder as is
README.md       this file
```

No build step and no framework. Open `index.html` in a browser, or serve the folder with any static server.

Pages are hash routes: `#home`, `#rates`, `#equipment`, `#trainers`, `#story`, `#visit`, `#admin`. The slash form (`#/rates`) works too. All paths are relative, so the site runs from a GitHub Pages project URL.

## How to edit

**Hours.** Edit the `HOURS` list at the top of `js/site.js`. Times are minutes after midnight (5:30 am is `5 * 60 + 30`). The status line, the open-now dot and the table on the Visit page all read from that list. Then update the three places where hours are written as plain text in `index.html`: the fallback line in the status bar, the fallback table on the Visit page (marked with a comment) and the footer.

**Rates.** Each rate is one `<label class="board-row">` in the Rates section of `index.html`. Change the visible price and the `data-price` on the same line. The four quick picks on the home page repeat four of the prices.

**Phone, address, links.** Search `index.html` for `7734047867`, `3727 N Broadway`, `google.com/maps`, `facebook.com` and `instagram.com`.

**Trainers.** Each trainer is one `<li class="nameplate">` plus one `<option>` in the trainer form.

**Colors and fonts.** The tokens at the top of `css/site.css`. Fonts load from Google Fonts in the `<head>` of `index.html`.

## Photos to replace before launch

Every image in `img/` is a preview placeholder. The ten `wall-*` photos are small black and white crops of the gallery on quadsgym.com, captured from a screenshot of that page. They are 384 by 256 pixels and are not sharp enough for a live site.

| File | Shows | Before launch |
| --- | --- | --- |
| `wall-neon-sign.webp` | Neon "quads gym" sign over the dumbbell racks | replace with owner-supplied photo before launch |
| `wall-dumbbells-stamped.webp` | Dumbbells stamped Quads Chicago | replace with owner-supplied photo before launch |
| `wall-lifting-platform.webp` | Lifting platform with Quads artwork | replace with owner-supplied photo before launch |
| `wall-barbell-plate.webp` | Quads Olympic Standard Barbell plate on brick | replace with owner-supplied photo before launch |
| `wall-benches.webp` | Benches and plate racks on the main floor | replace with owner-supplied photo before launch |
| `wall-speed-bag.webp` | Speed bag | replace with owner-supplied photo before launch |
| `wall-dumbbell-rack.webp` | Close view of the dumbbell rack | replace with owner-supplied photo before launch |
| `wall-heavy-bags.webp` | Heavy bags in the boxing area | replace with owner-supplied photo before launch |
| `wall-upper-level.webp` | Gym floor from the upper level | replace with owner-supplied photo before launch |
| `wall-plate-loaded-floor.webp` | Plate-loaded machines | replace with owner-supplied photo before launch |
| `before-desktop.webp` | Screenshot of quadsgym.com, Nov 29, 2026 | remove with the About panel before launch |
| `before-mobile.webp` | Phone screenshot of quadsgym.com, Nov 29, 2026 | remove with the About panel before launch |

Shots worth taking with the owners: the photo and memorabilia walls, the price board, the front desk, the main floor from the upper level.

The Quads logo is not used anywhere. The name is set in type.

## Where the facts came from

Checked on November 29, 2026.

- Address, phone, hours, rates, discounts, equipment list, trainer names and links, the three video titles, house rules: quadsgym.com.
- Address and hours also match the MapQuest and Yahoo Local listings. Phone also matches Yahoo Local.
- History dates, the owners' names and "at Quads since 1992" for Danny Vasić: Block Club Chicago, May 14, 2025.
- The three member quotes are from the testimonials on quadsgym.com, trimmed at sentence ends.
- "California Power Bars" corrects a typo on the current site. "Hamton", "Glut Ham Raise", and "Louie Simmons" and "Reverse Hyper" as two lines are kept as the current site has them. Confirm with the owners.
- Trainer phone numbers and personal emails from the current site are left out on purpose.
- The film links open a YouTube search for each title. Swap in the real video links.

## The demo forms and the staff inbox

The three forms (pass request, training request, question) save to `localStorage` in the visitor's own browser. Nothing leaves the device. The staff inbox at `#admin` reads the same storage, so it only shows requests made in that browser.

For a live site, replace this with a real backend: a small database, an email notification to the front desk, and a staff login for the inbox. Jason has used Supabase (database plus auth) for this. The storage calls are the `load`, `save` and `addItem` functions in `js/site.js`.

## Put it on GitHub Pages

```
cd quads-gym
git init -b main
git add .
git commit -m "Quads Gym website concept"
gh repo create jasonkemp21/quads-gym --public --source=. --push
gh api -X POST repos/jasonkemp21/quads-gym/pages -f "source[branch]=main" -f "source[path]=/"
```

Or in the browser: create the repo, push, then Settings, then Pages, choose "Deploy from a branch", pick `main` and `/ (root)`, and save. The `.nojekyll` file is already in the folder. If it is missing, add an empty file with that name. The site appears at `https://jasonkemp21.github.io/quads-gym/` after a minute or two.

## Launch checklist

- [ ] Owners approve the copy, the story and the names used.
- [ ] Replace every photo in `img/` with owner-supplied photos.
- [ ] Remove the concept bar, the About panel, the two `before-*` images and the footer concept note.
- [ ] Remove `<meta name="robots" content="noindex, nofollow">`.
- [ ] Replace the title and description with ones for the gym, for example "Quads Gym | Lakeview, Chicago".
- [ ] Add LocalBusiness schema (type `ExerciseGym`) with the name, address, phone, hours and price range.
- [ ] Swap the demo forms for a real backend and put the staff inbox behind a login.
- [ ] Decide whether day passes can be paid online. If yes, link the processor the gym picks. Do not build a checkout by hand.
- [ ] Confirm equipment spellings, the 10 Pass terms and the discount rates.
- [ ] Swap the film links for the real videos.
- [ ] Point quadsgym.com at the new host and check that old links still land somewhere useful.
- [ ] Test on a phone: the bottom bar, the forms, the status line at opening and closing time.

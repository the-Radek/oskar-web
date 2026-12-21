# Site config

Data that changes over time (camp dates, prices, departure, contacts, sponsors…) lives in one file: `src/config/site.json`. No code changes needed to update it.

Not here: the camp game, which has its own file `src/app/taborova-hra/[year]/page.config.json` (one entry per year, the newest year is shown by default).

## How to change values

1. Open `src/config/site.json` on GitHub (branch `master`) and click the pencil icon (Edit).
2. Change the values. Keep the JSON format: quotes around texts, commas between items.
3. Commit the change directly to `master`.
4. The website rebuilds automatically (see below). Changes are live within a few minutes.

If the file contains an error (missing field, wrong date format, broken JSON), the build fails and the website stays on the previous version. Check the failed run in the GitHub **Actions** tab, fix the file and commit again.

New images or PDFs (banner, turnus picture, sponsor logo, forms) must be uploaded to the repository first (see "Files" below), then referenced in the config.

## Rebuild

Every push to `master` runs the **Main CI** workflow (`.github/workflows/main.yml`):

1. lint, typecheck, tests,
2. builds the Docker image and pushes it to `hub.vecernikovi.cz/oskar/web:latest`,
3. the server picks up the new image via the deploy hook.

If the deploy hook is turned off, the new image has to be pulled and the container restarted on the server by someone with server access.

To rebuild without any change: GitHub → Actions → Main CI → re-run the last run on `master`.

## Values

### `titleTemplate`

Browser tab title. `%s` is replaced by the page name. Example: `"%s | Tábor Oskar"`.

### `season` — changes every year

| Field                      | Meaning                                                                                                                            | Example                                    |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------ |
| `banner`                   | Header image, file in `src/assets/img/`                                                                                            | `"banner-2027.jpg"`                        |
| `turnusy`                  | List of camp sessions, in the order shown on the website. Number of sessions in texts is counted from this list.                   |                                            |
| `turnusy[].title`          | Session name, also the label of its phone on the Kontakty page                                                                     | `"TURNUS II."`                             |
| `turnusy[].from`, `.to`    | First and last day, format `YYYY-MM-DD`, `to` not before `from`. Departure days on the "Před odjezdem" page are taken from `from`. | `"2026-07-13"`                             |
| `turnusy[].price`          | Price in CZK, number only, no spaces                                                                                               | `8300`                                     |
| `turnusy[].phone`          | Phone to the camp during this session (Kontakty page)                                                                              | `"774 907 911"`                            |
| `turnusy[].text`           | Short description, e.g. who leads the session                                                                                      |                                            |
| `turnusy[].image`          | Card picture, file in `src/assets/img/`                                                                                            | `"turnus-2.png"`                           |
| `turnusy[].imageAlt`       | Picture description for blind users                                                                                                | `"Turnus 2"`                               |
| `departure.place`          | Departure place, shown as a map link                                                                                               | `"Oistrachova (Praha 13)"`                 |
| `departure.note`           | How to get there                                                                                                                   | `"nedaleko zastávky metra Luka (linka B)"` |
| `departure.time`           | Bus departure time, `HH:MM`                                                                                                        | `"12:30"`                                  |
| `departure.arrive`         | Latest arrival of parents with children                                                                                            | `"11:45"`                                  |
| `departure.return`         | Approximate return time (same place)                                                                                               | `"11:30"`                                  |
| `departure.maps.departure` | Mapy.com share link of the departure place                                                                                         | `"https://mapy.com/s/…"`                   |
| `departure.maps.camp`      | Mapy.com link of the camp                                                                                                          |                                            |
| `departure.maps.gate`      | Mapy.com link of the gate for individual arrival                                                                                   |                                            |
| `docs.infection`           | Form "Bezinfekčnost a GDPR", file in `public/docs/`                                                                                | `"/docs/Bezinfekcnost-GDPR.pdf"`           |
| `docs.medical`             | Form "Lékařský posudek", file in `public/docs/`                                                                                    | `"/docs/Lekarsky-posudek.pdf"`             |

Map links: on mapy.com click **Share** → copy the short link.

### `contact` — rarely changes

| Field              | Meaning                                                                                                        | Example                                          |
| ------------------ | -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `phone`            | Main phone (also the camp site operator)                                                                       | `"602 829 892"`                                  |
| `email`            | Main e-mail                                                                                                    | `"spolek.oskar@gmail.com"`                       |
| `chair.name`       | Chair of the association                                                                                       | `"Anna Puklová"`                                 |
| `chair.phone`      | Chair's phone                                                                                                  | `"732 350 322"`                                  |
| `address`          | Postal address for letters, one line per item. The website inserts the child's name line after the first line. | `["Tábor Oskar – Holubí kout", "337 01 Veselá"]` |
| `social.facebook`  | Facebook page URL (footer)                                                                                     |                                                  |
| `social.instagram` | Instagram profile URL (footer)                                                                                 |                                                  |

Phone format: `"602 829 892"` (spaces optional, no `+420` needed).

### `sponsors`

List of sponsor logos on the Kontakty page, in display order.

| Field             | Meaning                               | Example          |
| ----------------- | ------------------------------------- | ---------------- |
| `src`             | Logo file in `public/logo/`           | `"/logo/PG.png"` |
| `alt`             | Sponsor name                          | `"P&G"`          |
| `width`, `height` | Logo size in pixels (file properties) | `300`, `300`     |

To remove a sponsor, delete its `{ … }` item (and the comma before it).

## Files

| Kind                     | Folder            | Referenced as                       |
| ------------------------ | ----------------- | ----------------------------------- |
| Banner, session pictures | `src/assets/img/` | file name only, `"banner-2027.jpg"` |
| Sponsor logos            | `public/logo/`    | `"/logo/name.png"`                  |
| PDF forms                | `public/docs/`    | `"/docs/name.pdf"`                  |

Upload on GitHub: open the folder → **Add file** → **Upload files** → commit to `master`. Then update `site.json` (upload first, otherwise the build fails on a missing file).

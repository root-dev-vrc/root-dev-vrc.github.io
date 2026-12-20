# root/dev/vrc

> Soft outside. Hardcore inside.

Team site for **root/dev/vrc**, the CTF team of Colegiul Național „Gheorghe Vrânceanu” Bacău.
Live at **https://root-dev-vrc.github.io**

## Editing

Everything you'll normally change lives in **`data.js`**:

- `members`: add one object per member (handle, name, role, avatar, links). Drop avatars in `assets/members/`.
- `results`: **CTFtime results sync automatically** (see below). Only add events that aren't on CTFtime.
- `writeups`: add writeups, newest first. Put writeup pages in `writeups/` or link out.

Empty `results` / `writeups` arrays show a "coming soon" placeholder.

## Files

| file | what |
|---|---|
| `index.html` | page layout + static text (about, links) |
| `style.css` | all styling |
| `main.js` | renders `data.js`, terminal animation, background |
| `assets/` | web-sized logo, favicons |
| `logo.jpg` | original full-size logo |
| `ctftime.json` | results pulled from CTFtime (generated, don't edit) |
| `scripts/ctftime_sync.py` | fetches results from the CTFtime API |
| `.github/workflows/ctftime-sync.yml` | runs the sync every 6 hours and commits changes |

## CTFtime sync

A GitHub Action runs every 6 hours, pulls team 458689's results from the CTFtime API and commits `ctftime.json` if anything changed. To sync right away: **Actions → Sync CTFtime results → Run workflow**, or locally `python3 scripts/ctftime_sync.py`.

Plain HTML/CSS/JS, no build step. Preview locally with `python3 -m http.server` and open http://localhost:8000.

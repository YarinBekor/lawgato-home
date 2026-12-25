# Lawgato website

Run `node build.mjs` with Node 18 or newer, then `python3 preview.py`.
Open [English](http://localhost:4175/) or [Hebrew](http://localhost:4175/hebrew).
Rebuild and refresh after editing. Restart the preview if routes change.

- Edit shared components and plan prices in `build.mjs`.
- Edit translations in `content/en.json` and `content/he.json`. Both files must have matching keys and list lengths. Copy is trusted HTML so inline direction tags can be used.
- Both languages use the styles, animation, fonts and images in `assets/`.
- Vercel builds the static pages into `dist/` and serves the routes in `vercel.json`. Generated files are ignored by Git.

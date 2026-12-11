# Dhivya V — Portfolio

A dark, **monochrome** portfolio with a **soft, flowing connected-line background** inspired by [The Illusion of Separateness](https://the-illusion-of-separateness.netlify.app/#edge), built with [Three.js](https://threejs.org/) (loaded from a CDN — no build step or server required).

## ✨ Features

- 🌊 **Flowing connected-line background** (Three.js):
  - Organic, gently drifting links in teal and lilac
  - Soft light travels along the lines instead of particle sparkles
  - Mouse parallax and subtle scroll-responsive movement
- 🔷 **SpaceKart-inspired design**:
  - Dark theme with neon cyan (`#12E2FF`) accents
  - Full-screen hero with huge uppercase headline & outlined stroke text
  - Infinite scrolling marquee strips
  - Thick cyan-bordered cards with corner accent marks
  - Bold uppercase section labels
  - Accordion-style experience section
  - Neon glow drop-shadows
- 📱 Responsive: reduced particle counts on mobile, pauses when the tab is hidden
- ♿ Respects `prefers-reduced-motion`
- 🔗 Fully static & CDN-based — deployable on **GitHub Pages** with zero configuration

## 📁 Project Structure

```
portfolio/
├── index.html                  # Single-page portfolio (HTML/CSS/JS)
├── DHIVYA V RESUME.pdf         # Resume file
├── dhivya_portfolio_logo.jpeg  # Site icon / logo
├── assets/
│   └── js/
│       └── animation.js        # Three.js neural network background animation
└── .nojekyll                   # Tells GitHub Pages not to process Jekyll
```

## 🚀 Deploy to GitHub Pages

The repository now includes a GitHub Actions workflow that publishes the site automatically from the `main` branch.

### Option A — Automatic deployment

1. Push the project to GitHub.
2. Open **Settings → Pages**.
3. Set **Build and deployment** to **GitHub Actions**.
4. The workflow in [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) will build and publish the site.

### Option B — Deploy from the `main` branch manually

1. Create a GitHub repository and push this folder to it.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
4. Choose the `main` branch and the `/ (root)` folder.
5. Click **Save** — your site is live at `https://<username>.github.io/<repository>/`.

### Option B — Using Git CLI

```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/<username>/<repository>.git
git push -u origin main
```

Then enable Pages from the `main` branch as described in **Option A**.

## 🧠 Notes

- Three.js `r128` global build is fetched from `cdnjs` — no `npm install` needed.
- If the CDN is unreachable (offline), the site still works perfectly — the 3D background just won't render.
- The `.nojekyll` file prevents Jekyll processing so files/folders starting with `_` (if added later) still work correctly.

## 🛠 Local preview

Just double-click `index.html` or run:

```bash
# Python
python -m http.server 8000

# Node
npx serve
```

Then open `http://localhost:8000`.

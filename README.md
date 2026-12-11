# Dhivya V — Portfolio

A dark, **monochrome** portfolio with a **soft, flowing connected-line background** inspired by [The Illusion of Separateness](https://the-illusion-of-separateness.netlify.app/#edge), built with [Three.js](https://threejs.org/) (loaded from a CDN — no build step or server required).

## ✨ Features

- 🌊 **Flowing connected-line background** (Three.js):
  - Organic, gently drifting links in teal and lilac
  - Soft light travels along the lines instead of particle sparkles
  - Mouse parallax and subtle scroll-responsive movement
- 🖼️ Project, competition, and publication photos displayed in responsive galleries
- 📄 Current resume available for download and in-page preview
- 🔷 **SpaceKart-inspired design**:
  - Dark theme with neon cyan (`#12E2FF`) accents
  - Full-screen hero with huge uppercase headline & outlined stroke text
  - Infinite scrolling marquee strips
  - Thick cyan-bordered cards with corner accent marks
  - Bold uppercase section labels
  - Accordion-style experience section
  - Neon glow drop-shadows
- 📱 Responsive: reduced network density on mobile, pauses when the tab is hidden
- ♿ Respects `prefers-reduced-motion`
- 🔗 Fully static & CDN-based — deployable on **GitHub Pages** with zero configuration

## 📁 Project Structure

```
portfolio/
├── index.html                  # Single-page portfolio (HTML/CSS/JS)
├── DHIVYA V OFFICIAL RESUME.pdf # Current resume
├── dhivya_portfolio_logo.jpeg  # Site icon / logo
├── assets/
│   ├── images/                 # Project, achievement, and publication images
│   └── js/
│       └── animation.js        # Three.js connected-line background animation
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
# Beyond the Code

Some people see a screen filled with text.

I see possibilities.

A blank editor isn't empty to me—it's the beginning of an idea waiting to exist.

Every project starts with a simple question.

*"What if this could be better?"*

That question has led me through countless nights of debugging, hundreds of failed experiments, thousands of lines of code, and an endless pursuit of learning.

I don't believe technology is just about writing software.

I believe it's about solving problems that matter.

It's about building systems that make decisions, applications that simplify lives, and intelligence that assists humanity instead of replacing it.

My journey isn't defined by a single programming language, framework, or technology stack.

It's defined by curiosity.

Curiosity that pushed me from writing my first simple programs to exploring Artificial Intelligence, Computer Vision, Robotics, Distributed Systems, Full-Stack Development, Cloud Computing, and Agentic AI.

Every new technology feels less like another tool and more like another language through which ideas can come alive.

I've learned that code is rarely the hardest part.

The hardest part is thinking.

Understanding people.

Breaking down impossible-looking problems into small, solvable pieces.

Accepting failure as feedback.

Starting over.

Again.

And again.

There have been moments when nothing worked.

Models refused to converge.

Servers crashed.

Algorithms produced the exact opposite of what I expected.

Hours disappeared chasing a missing semicolon or a single misplaced bracket.

But those moments taught me something no tutorial ever could:

Patience is a developer's greatest framework.

Every repository you'll find here is more than just source code.

Behind every folder lies a story.

A story of late-night coffee.

Ideas scribbled on random pieces of paper.

Conversations that became projects.

Mistakes that became lessons.

And lessons that became experience.

Some projects were built to solve real-world challenges.

Some were built simply because I wanted to know *"How does this actually work?"*

Some failed spectacularly.

Some surprised me.

All of them made me a better engineer.

I don't chase perfection.

I chase progress.

One concept.

One project.

One commit at a time.

I enjoy building intelligent systems that can observe, reason, learn, and adapt.

From AI-powered applications and computer vision models to scalable backend architectures and intuitive user experiences, I love bringing together different fields of computing into something meaningful.

Because innovation rarely happens within the boundaries of a single domain.

It happens where disciplines meet.

This GitHub isn't meant to showcase that I know everything.

Quite the opposite.

It's proof that I never want to stop learning.

Every commit represents another question explored.

Every branch represents another possibility.

Every repository captures a version of myself at that moment in time.

Months from now, I'll probably look back at today's code and think,

*"I could build that better now."*

And honestly...

That's exactly the point.

Growth isn't arriving somewhere.

Growth is realizing there's always another mountain beyond the one you've just climbed.

So if you've found your way here—

Welcome.

Take a look around.

Explore the projects.

Read the code.

Question the decisions.

Borrow the ideas.

Improve upon them.

Because knowledge was never meant to be locked inside repositories.

It was meant to be shared.

This isn't the story of someone who has reached the destination.

It's the story of someone who fell in love with the journey.

And every line of code I write is simply another page in that story.

The best chapters...

are still waiting to be written.


and... still reading? well, thanks for your(my) time (credits to who typed all the way long)

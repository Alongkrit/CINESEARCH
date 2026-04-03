# 🎬 CineSearch — Movie Search Website

A beautiful, fully-functional movie search app built with **vanilla JavaScript** and the free **OMDb API**.

---

## 🚀 Step-by-Step Setup Guide

### STEP 1 — Get Your Free API Key

1. Go to → **https://www.omdbapi.com/apikey.aspx**
2. Select **FREE** plan (1,000 requests/day)
3. Enter your email address → click Submit
4. **Check your email inbox** → click the activation link
5. Copy your API key (looks like: `a1b2c3d4`)

---

### STEP 2 — Paste Your Key into `app.js`

Open `app.js` and find line 10:

```js
const API_KEY = "YOUR_OMDB_API_KEY"; // <── replace this!
```

Replace `YOUR_OMDB_API_KEY` with your real key:

```js
const API_KEY = "a1b2c3d4";
```

Save the file.

---

### STEP 3 — Open in VS Code & Preview Locally

```bash
# Option A: just double-click index.html to open in browser

# Option B: use VS Code Live Server (recommended)
# 1. Open VS Code
# 2. Install extension: "Live Server" by Ritwick Dey
# 3. Right-click index.html → "Open with Live Server"
# Your site opens at http://127.0.0.1:5500
```

---

### STEP 4 — Push to GitHub

```bash
# 1. Create a new repo on github.com (call it "cinesearch")
#    ✅ Make it Public   ❌ Don't add README (we have one)

# 2. In your project folder, open terminal:

git init
git add .
git commit -m "🎬 Initial commit — CineSearch"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/cinesearch.git
git push -u origin main
```

---

### STEP 5 — Deploy Live with GitHub Pages (FREE)

1. Go to your repo on GitHub
2. Click **Settings** → **Pages** (left sidebar)
3. Under **Source** → select branch: `main`, folder: `/ (root)`
4. Click **Save**
5. Wait ~60 seconds → your site is live at:

```
https://YOUR_USERNAME.github.io/cinesearch/
```

---

## 📁 File Structure

```
cinesearch/
├── index.html   ← Page structure & layout
├── style.css    ← Dark cinema design, animations
├── app.js       ← All JavaScript + API logic
└── README.md    ← This file
```

---

## ✨ Features

| Feature | How it works |
|---|---|
| 🔍 Movie search | OMDb API `&s=` (search) endpoint |
| 🎭 Genre chips | Quick search shortcuts |
| ⭐ Ratings & posters | Fetched per-movie with `&i=` endpoint |
| 📋 Movie detail modal | Full plot, cast, director, votes |
| 🔃 Sort results | By rating / year / title |
| ⌨️ Live search | Debounced input (fires after 400ms pause) |
| 🔥 Trending section | Pre-loaded on page start |
| 📱 Responsive | Works on mobile & desktop |

---

## 🧠 JavaScript Concepts Used

- `fetch()` + `async/await` for API calls
- `Promise.all()` / `Promise.allSettled()` for parallel requests
- DOM manipulation (`createElement`, `innerHTML`, `classList`)
- Event listeners (click, keydown, input)
- Debouncing (prevents too many API calls while typing)
- Array methods: `.filter()`, `.map()`, `.sort()`, `.forEach()`
- Template literals for HTML generation
- Error handling with `try/catch`

---

## 🔗 API Used

**OMDb API** — https://www.omdbapi.com/  
Free tier: 1,000 requests/day | No credit card needed

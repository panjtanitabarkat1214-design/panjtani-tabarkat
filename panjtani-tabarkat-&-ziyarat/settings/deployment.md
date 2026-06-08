# Deployment Guide (Static Site)

## 1️⃣ Prepare the project folder
1. Open the folder `c:/Users/ahati/Downloads/panjtani-tabarkat-&-ziyarat`.
2. Ensure the **public** directory contains the compiled static files (it already does – Vite builds to `public`).

## 2️⃣ Create a GitHub repository (free, no code changes needed)
1. Sign‑in to **GitHub** (or create an account).
2. Click **New repository** → give it a name (e.g., `panjtani-web`).
3. **Do not** initialize with a README, .gitignore or license – we will push the existing files.
4. Click **Create repository**.

## 3️⃣ Push the local folder to GitHub
Open a terminal in the project folder and run:
```bash
# Initialize git (if not already)
git init
# Add all files
git add .
# Commit
git commit -m "Initial commit – static site"
# Add remote (replace <USERNAME> and <REPO> with your GitHub details)
git remote add origin https://github.com/<USERNAME>/<REPO>.git
# Push (main branch)
git branch -M main
git push -u origin main
```
> No other configuration is required – the repository now mirrors the exact folder you received.

## 4️⃣ Import the repo to Vercel (free tier)
1. Sign‑in to **Vercel** (or create an account).
2. Click **New Project** → **Import Git Repository**.
3. Choose **GitHub**, authorize Vercel, and select the repository you just pushed.
4. Vercel detects the `vercel.json` file and will use it automatically.
5. Click **Deploy**.

### Why this works
- `vercel.json` tells Vercel to treat the project as a **static build** (`@vercel/static-build`) using the `public` folder as the output directory.
- No server code (`server.ts`) is executed; Vercel serves the static files directly.
- No API keys or environment variables are required.

## 5️⃣ After deployment
- Vercel will provide a live URL (e.g., `https://panjtani-web.vercel.app`).
- You can set a custom domain in the **Domains** tab of the project if you own one.
- Every time you push new commits to GitHub, Vercel automatically rebuilds and updates the live site.

---
### Quick checklist (non‑technical)
- ✅ Folder ready (contains `public` with HTML/CSS/JS)
- ✅ GitHub repo created and code pushed
- ✅ Vercel project created and linked to the repo
- ✅ Live site URL received

You can now share the Vercel URL with anyone – the site is live without any further coding.

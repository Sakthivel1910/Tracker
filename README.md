# Sanctuary — Personal Health & Protein Tracker

Zero-build interactive Day/Night health dashboard (`HTML + CSS + JS`) synced with a private GitHub repo (`data.json`).

## 1. Test Locally Right Now
Just open `D:\Tracker\index.html` in Chrome/Edge, or run a tiny local server:
```powershell
cd D:\Tracker
python -m http.server 8080
```
Then visit `http://localhost:8080`.

## 2. Host from a Private GitHub Repo (Free)
1. Create a **Private** repository on GitHub (e.g., `health-tracker`).
2. Push `D:\Tracker` to it:
   ```powershell
   cd D:\Tracker
   git init
   git add .
   git commit -m "Initial Sanctuary Health Tracker"
   git branch -M main
   git remote add origin https://github.com/<YOUR_USERNAME>/health-tracker.git
   git push -u origin main
   ```
3. **Deploy for free (keeps your repo private):**
   - **Cloudflare Pages** or **Vercel** -> *Import Git Repository* -> select your private `health-tracker` repo -> leave Build Command empty and Output Directory as `/` -> Deploy.
   *(Note: GitHub's own GitHub Pages requires a public repo on free accounts, whereas Cloudflare Pages & Vercel host private repos for free.)*

## 3. Store Your Data Directly in GitHub (`data.json`)
1. On GitHub -> **Settings -> Developer settings -> Fine-grained personal access tokens -> Generate new token**.
2. Set **Repository access** to **Only select repositories** -> pick `health-tracker`.
3. Under **Permissions -> Repository permissions**, set **Contents** to **Read and write**.
4. Open your deployed web app -> click the **GitHub icon** (bottom-left) -> enter your username, repo name, and token -> click **Save & Push to GitHub**.
   - Your token is stored **only in your browser's `localStorage`** (never in source code).
   - Enable **Auto-save to GitHub after changes** to automatically commit updates to `data.json`.


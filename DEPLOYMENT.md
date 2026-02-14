# 🚀 LoanPro Deployment Guide — 100% Free

This guide will deploy your app live on the internet for **₹0/month**.

**Stack:** GitHub (code) → GitHub Actions (CI/CD) → Vercel (hosting)

---

## Step 1: Create GitHub Account (if you don't have one)

1. Go to [github.com](https://github.com) and sign up (free)
2. Verify your email

---

## Step 2: Push Code to GitHub

Open your terminal in the project folder and run:

```bash
git add .
git commit -m "Initial commit - LoanPro app"
```

Then create a new repository on GitHub:
1. Go to [github.com/new](https://github.com/new)
2. Repository name: `loanpro`
3. Keep it **Public** or **Private** (both work)
4. Click **Create repository**
5. Copy the commands shown and run them:

```bash
git remote add origin https://github.com/YOUR_USERNAME/loanpro.git
git branch -M main
git push -u origin main
```

✅ Your code is now on GitHub with CI/CD auto-enabled!

---

## Step 3: Deploy on Vercel (Free)

1. Go to [vercel.com](https://vercel.com)
2. Click **Sign Up** → **Continue with GitHub**
3. Click **"Add New Project"**
4. Find and select your `loanpro` repository
5. Vercel auto-detects Vite — just click **Deploy**
6. Wait ~60 seconds for build to complete

✅ Your app is now live at `https://loanpro-YOUR_USERNAME.vercel.app`

---

## Step 4: Custom Domain (Optional, Free)

If you want a custom domain like `loanpro.yourdomain.com`:

1. In Vercel dashboard → your project → **Settings** → **Domains**
2. Add your domain
3. Update your domain's DNS as shown by Vercel
4. SSL certificate is auto-provisioned (free)

---

## How It Works After Setup

```
You edit code locally
    ↓
git push to GitHub
    ↓
GitHub Actions automatically builds & tests
    ↓
Vercel automatically deploys new version
    ↓
Live at your-app.vercel.app (within 60 seconds)
```

Every `git push` triggers an automatic deployment. No manual steps needed!

---

## Alternative Free Platforms

If you prefer not to use Vercel, these also work:

### Netlify
1. Go to [netlify.com](https://netlify.com)
2. Sign up with GitHub
3. Click "Add new site" → "Import from Git"
4. Select your repo
5. Build command: `npm run build`
6. Publish directory: `dist`
7. Click Deploy

### Cloudflare Pages
1. Go to [pages.cloudflare.com](https://pages.cloudflare.com)
2. Sign up and connect GitHub
3. Select your repo
4. Framework preset: Vite
5. Build command: `npm run build`
6. Build output: `dist`
7. Deploy

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| Build fails on Vercel | Check `npm run build` works locally first |
| Routes show 404 | `vercel.json` handles this with SPA rewrites |
| Blank page | Ensure `base` in `vite.config.js` is `/` |
| Push rejected | Run `git pull origin main` first |

---

## Monthly Cost Summary

| Service | Cost |
|---------|------|
| GitHub | Free |
| GitHub Actions CI/CD | Free (2,000 min/month) |
| Vercel Hosting | Free (100 GB bandwidth) |
| SSL Certificate | Free (auto) |
| **Total** | **₹0/month** |

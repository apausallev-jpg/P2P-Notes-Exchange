# 📚 P2P Note Exchange — Node.js + Vercel

A modern peer-to-peer note sharing platform built with Node.js, Express, PostgreSQL, and Cloudinary. Fully responsive for mobile and desktop.

---

## 🚀 Deploy to Vercel in 5 Steps

### Step 1 — Get a Free PostgreSQL Database (Neon)
1. Go to **neon.tech** and sign up free
2. Create a new project
3. Copy the **Connection String** (looks like `postgresql://user:pass@ep-xxx.neon.tech/neondb`)

### Step 2 — Get Free File Storage (Cloudinary)
1. Go to **cloudinary.com** and sign up free
2. From your dashboard, copy:
   - Cloud Name
   - API Key
   - API Secret

### Step 3 — Run the Database Schema
1. In Neon dashboard, open the **SQL Editor**
2. Paste the contents of `schema.sql` and run it
3. Your tables and sample data will be created

### Step 4 — Push to GitHub
```bash
git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/YOUR_USERNAME/p2p-notes.git
git push -u origin main
```

### Step 5 — Deploy on Vercel
1. Go to **vercel.com** and sign in with GitHub
2. Click **Add New Project** → import your repo
3. In **Environment Variables**, add:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | your Neon connection string |
| `SESSION_SECRET` | any random string (e.g. `abc123xyz789`) |
| `CLOUDINARY_CLOUD_NAME` | from Cloudinary |
| `CLOUDINARY_API_KEY` | from Cloudinary |
| `CLOUDINARY_API_SECRET` | from Cloudinary |
| `NODE_ENV` | `production` |

4. Click **Deploy** — done! 🎉

---

## 🔑 Default Login Credentials
| Username | Password | Role |
|----------|----------|------|
| `admin` | `password` | Admin |
| `alex_m` | `password` | User |
| `maria_l` | `password` | User |
| `juan_p` | `password` | User |

⚠️ **Change the admin password immediately after deploying!**

---

## 💻 Run Locally
```bash
npm install
cp .env.example .env
# Fill in your .env values
npm run dev
```
Visit `http://localhost:3000`

---

## 📦 Tech Stack
- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL (via `pg`)
- **File Storage**: Cloudinary
- **Sessions**: express-session + connect-pg-simple
- **Templates**: EJS
- **Auth**: bcryptjs
- **Deployment**: Vercel

---

## ✨ Features
- 📤 Upload PDF, JPG, PNG notes or share links
- 🗳️ Upvote/downvote system
- 🔍 Search & filter by subject, professor, semester, category
- 🔥 Sort by Top, New, Hot
- 👤 User accounts with avatar & color customization
- 🛡️ Full admin panel (users, notes, feedback management)
- ⭐ Featured notes system
- 💬 User feedback with star ratings
- 📱 Fully responsive (mobile + desktop)

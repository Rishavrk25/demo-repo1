# Quick Start Guide - Environment Variables Setup

## 🚀 Get Started in 3 Steps

### Step 1: Setup Frontend Environment

```bash
cd Frontend
cp .env.example .env
```

Edit `Frontend/.env`:
```env
VITE_API_URL=http://localhost:8080
```

### Step 2: Setup Backend Environment (if needed)

```bash
cd Backend
cp .env.example .env
```

Edit `Backend/.env` with your actual credentials (MongoDB, Cloudinary, Razorpay, etc.)

### Step 3: Restart Your Servers

```bash
# Terminal 1 - Backend
cd Backend
npm start

# Terminal 2 - Frontend  
cd Frontend
npm run dev
```

## ✅ That's It!

Your application now uses environment variables for all API URLs.

## 📝 What Changed?

- ✅ All hardcoded URLs replaced with environment variables
- ✅ Centralized API configuration in `Frontend/src/config/api.config.js`
- ✅ Easy switching between development and production
- ✅ Secure credential management

## 🔧 For Production Deployment

**Backend (Render/Heroku):**
Set these environment variables in your hosting dashboard:
- `FRONTEND_URL` = Your deployed frontend URL
- Plus all other variables from `Backend/.env.example`

**Frontend (Vercel/Netlify/Render):**
Set this environment variable:
- `VITE_API_URL` = Your deployed backend URL

Then rebuild and deploy!

## 📚 Need More Details?

See the complete documentation:
- **`ENV_SETUP.md`** - Full setup guide
- **`ENV_MIGRATION_SUMMARY.md`** - All changes made

## 🆘 Troubleshooting

**Frontend can't connect to backend?**
1. Check `VITE_API_URL` in `Frontend/.env`
2. Restart the frontend dev server
3. Verify backend is running on the correct port

**Still using old URL?**
- Clear browser cache
- Restart dev server
- Check browser console for errors

## 💡 Pro Tips

- Keep `.env.example` files updated
- Never commit `.env` files (already in `.gitignore`)
- Use different credentials for dev and production
- Restart servers after changing `.env` files

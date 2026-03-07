# Deployment Guide

## Overview
This is a full-stack application with:
- **Frontend**: React + Vite (deployed to Vercel)
- **Backend**: Express.js + MongoDB (deployed to Render)

---

## Part 1: Deploy Frontend to Vercel

### Step 1: Configure Vercel Project
1. Go to [vercel.com/dashboard](https://vercel.com/dashboard)
2. Click on your `collegemanagement` project
3. Go to **Settings** → **General**
4. Set **Root Directory** to: `client`
5. Set **Build Command** to: `npm run build`
6. Set **Output Directory** to: `dist`
7. Save and go back to deployments

### Step 2: Add Environment Variables
1. Go to **Settings** → **Environment Variables**
2. Add:
   ```
   VITE_API_URL=https://your-backend-url.onrender.com
   ```
   (You'll get the backend URL after deploying to Render)

### Step 3: Redeploy
1. Click **Deployments**
2. Click the three dots on the latest deployment
3. Click **Redeploy**

---

## Part 2: Deploy Backend to Render

### Step 1: Create Render Account
1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click **New +** → **Web Service**

### Step 2: Connect GitHub Repo
1. Select your `collegemanagement` repository
2. Enter name: `collegemanagement-api`
3. Set **Environment** to: `Node`
4. Set **Build Command**: `npm install`
5. Set **Start Command**: `node server.js`
6. Click **Advanced** and set **Root Directory**: `.` (root)

### Step 3: Add Environment Variables
Click **Advanced** → **Environment Variables** and add all from your `.env` file:
```
FRONTEND_URL=https://your-vercel-app.vercel.app
MONGODB_URI=your-mongodb-connection-string
CASHFREE_APP_ID=your-app-id
CASHFREE_SECRET_KEY=your-secret
```

### Step 4: Deploy
Click **Create Web Service** - Render will automatically deploy!

### Step 5: Get Backend URL
Once deployed, Render will give you a URL like: `https://collegemanagement-api.onrender.com`

---

## Part 3: Update Frontend with Backend URL

1. Go back to **Vercel** → Settings → **Environment Variables**
2. Update `VITE_API_URL` to your Render backend URL (from Step 5 above)
3. **Redeploy** on Vercel

---

## Important Notes

- **Free Tier**: Both Vercel and Render offer free tiers
- **Cold Starts**: Render's free tier spins down after 15 min inactivity (takes ~30 sec to wake up)
- **MongoDB**: Make sure your MongoDB URL allows connections from these IPs
- **CORS**: Already configured in `server.js` to accept your Vercel frontend URL

---

## Troubleshooting

### API calls returning 404/Not Found
- Check that `VITE_API_URL` in Vercel matches your Render backend URL
- Verify backend URL is accessible: visit `https://your-backend.onrender.com/` in browser

### CORS errors
- Ensure `FRONTEND_URL` env variable in Render matches your Vercel URL exactly
- Clear browser cache and hard reload (Ctrl+Shift+R)

### MongoDB connection errors
- Check MongoDB connection string is correct
- Verify your IP is whitelisted in MongoDB Atlas

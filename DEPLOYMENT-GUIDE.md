# Wholesaling Command Center - Deployment Guide

## Quick Start: Deploy to Vercel (Recommended)

### Step 1: Prepare Your Supabase Credentials
You'll need:
- `NEXT_PUBLIC_SUPABASE_URL`: https://mfezrbgzgxzqkujsiwrd.supabase.co
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`: sb_publishable_QGa6oGj6RNmA3_anlH5fzw_zP6-l7ip

### Step 2: Deploy to Vercel

#### Option A: Using Vercel Dashboard (Easiest)
1. Go to https://vercel.com and sign in (create account if needed)
2. Click "Add New..." → "Project"
3. Click "Import Git Repository"
4. Paste this GitHub URL (if you push to GitHub) or upload the source code
5. Click "Import"
6. In the "Environment Variables" section, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = `https://mfezrbgzgxzqkujsiwrd.supabase.co`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = `sb_publishable_QGa6oGj6RNmA3_anlH5fzw_zP6-l7ip`
7. Click "Deploy"
8. Wait 2-3 minutes for deployment to complete
9. You'll get a permanent URL like: `https://wholesaling-app-xxxxx.vercel.app`

#### Option B: Using Vercel CLI
```bash
# 1. Install Vercel CLI
npm install -g vercel

# 2. Login to Vercel
vercel login

# 3. Deploy with environment variables
cd wholesaling-app
vercel deploy --prod \
  --env NEXT_PUBLIC_SUPABASE_URL=https://mfezrbgzgxzqkujsiwrd.supabase.co \
  --env NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_QGa6oGj6RNmA3_anlH5fzw_zP6-l7ip
```

### Step 3: Add API Keys in Settings
1. Visit your deployed URL
2. Sign up with your email
3. Go to Settings page
4. Enter your API keys:
   - **Rentcast API Key**: Get from https://rentcast.io
   - **Anthropic Claude API Key**: Get from https://console.anthropic.com
   - **Google Maps API Key**: Get from https://console.cloud.google.com
     - Enable these APIs:
       - Geocoding API
       - Street View Static API
       - Maps JavaScript API

### Step 4: Start Using the App
1. Create your first lead
2. Test ARV calculation
3. Test repair estimation
4. Start managing your pipeline

---

## Alternative Deployment Options

### Deploy to Netlify
1. Go to https://netlify.com and sign in
2. Click "Add new site" → "Import an existing project"
3. Connect your Git repository or upload files
4. Add environment variables in "Site settings" → "Build & deploy" → "Environment"
5. Deploy

### Deploy to Railway
1. Go to https://railway.app and sign in
2. Click "New Project" → "Deploy from GitHub"
3. Select your repository
4. Add environment variables
5. Deploy

### Deploy to Render
1. Go to https://render.com and sign in
2. Click "New +" → "Web Service"
3. Connect your Git repository
4. Add environment variables
5. Deploy

---

## Troubleshooting

### "Page stuck on Loading"
- Check that environment variables are set correctly in your deployment platform
- Verify Supabase credentials are exact (no extra spaces)
- Check browser console for errors (F12 → Console tab)

### "Cannot sign up / Sign in not working"
- Verify Supabase project is active (not paused)
- Check that Supabase auth is enabled in your project
- Verify database tables were created (run `scripts/setup-db.sql` in Supabase SQL editor)

### "ARV/Repairs buttons not working"
- Verify API keys are entered in Settings page
- Check that API keys are valid and have correct permissions
- Check browser console for specific error messages

### "Street View not showing"
- Verify Google Maps API key is entered in Settings
- Ensure Geocoding API and Street View Static API are enabled
- Check that the property address is valid

---

## Production Checklist

- [ ] Deploy to Vercel / Netlify / Railway / Render
- [ ] Add environment variables to deployment platform
- [ ] Verify app loads without "Loading" screen
- [ ] Create test account and sign in
- [ ] Add API keys in Settings page
- [ ] Create test lead with address
- [ ] Test ARV calculation
- [ ] Test repair estimation
- [ ] Test drag-and-drop pipeline
- [ ] Test follow-up scheduler
- [ ] Test agent tracker
- [ ] Test market dashboard

---

## Support

For issues or questions:
1. Check browser console (F12 → Console tab) for error messages
2. Verify all environment variables are set correctly
3. Ensure Supabase project is active and healthy
4. Check that all API keys have correct permissions

---

## Next Steps

After deployment:
1. **Customize your markets**: Go to Settings and update your target markets (currently: Birmingham AL, Jonesboro AR, Memphis TN)
2. **Set your deal criteria**: Update assignment fee default and ARV margin percentage
3. **Add your buyers**: Go to Agents page and add your buyer contacts
4. **Start logging leads**: Create leads in the pipeline and watch the system calculate motivation scores and deal analysis
5. **Monitor your dashboard**: Use Market Dashboard to track stats by market

---

**Your wholesaling command center is now live and ready to manage your deal flow!**

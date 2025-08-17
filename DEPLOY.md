# 🚀 GitHub Pages Deployment Guide

## Quick Deploy Steps

1. **Create GitHub Repository**
   ```bash
   # In your project directory
   git init
   git add .
   git commit -m "Initial commit: When to Dry PWA"
   git branch -M main
   git remote add origin https://github.com/kjones1876/when-to-dry.git
   git push -u origin main
   ```

2. **Enable GitHub Pages**
   - Go to your repository on GitHub
   - Click **Settings** → **Pages**
   - Under "Source", select **GitHub Actions**
   - The workflow will run automatically on push

3. **Your App Will Be Live At:**
   `https://kjones1876.github.io/when-to-dry/`

## What's Already Configured ✅

- ✅ GitHub Actions workflow (`.github/workflows/deploy.yml`)
- ✅ TypeScript build process
- ✅ PWA manifest with relative paths
- ✅ Service worker with correct URLs
- ✅ Automated testing
- ✅ README with documentation

## Deployment Process

The GitHub Action will:
1. Install Node.js and dependencies
2. Run TypeScript type checking
3. Build the project (`npm run build`)
4. Deploy the `dist/` folder to GitHub Pages

## Troubleshooting

### If deployment fails:
1. Check the Actions tab in your GitHub repo
2. Make sure GitHub Pages is set to "GitHub Actions" source
3. Ensure the repository is public (or you have GitHub Pro for private repos)

### If the app doesn't work after deployment:
1. Check browser console for errors
2. Verify all paths are relative (no leading `/`)
3. Test locally with `npm run serve` first

## Local Testing

Before pushing:
```bash
npm run check    # Type checking
npm run build    # Build the app  
npm run test     # Run tests
npm run serve    # Test locally
```

## Features Ready for Production

- 📱 Progressive Web App with offline support
- 🌐 Works on all modern browsers
- 📍 Geolocation for weather data
- 🧺 Smart laundry recommendations
- ⚡ Fast loading with caching
- 📊 Free weather API (no keys needed)

Your app is ready to go live! 🎉
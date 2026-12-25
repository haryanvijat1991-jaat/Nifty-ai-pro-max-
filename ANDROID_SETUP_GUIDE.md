# Nifty AI Pro Max — Android APK & Backend Setup Guide

## 1. Install Dependencies
```bash
npm install
```

## 2. Configure Backend Environment Variables (Optional for Live Mode)
Copy `.env.example` to `.env` and fill in your authorized broker keys (never put keys inside client code or APK):
```env
SHOONYA_USER_ID=
SHOONYA_VENDOR_CODE=
SHOONYA_API_KEY=
SHOONYA_IMEI=

GROWW_API_KEY=
GROWW_ACCESS_TOKEN=
```

## 3. Run Locally
```bash
npm run dev
```

## 4. Build Production Web App & Wrap into Native Android APK (Capacitor)
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
npx cap open android
```
Inside Android Studio:
1. Replace launcher icons with `public/pwa-512x512.png` / `public/pwa-maskable-512x512.png` if desired.
2. Go to **Build → Generate Signed Bundle / APK** to generate your release `.apk` or Play Store `.aab`.

## 5. Key Assets Included
- Official Bull Logo PNG icons: `public/pwa-192x192.png`, `public/pwa-512x512.png`, `public/pwa-maskable-512x512.png`, `public/apple-touch-icon.png`
- Owner PhonePe UPI QR Scanner: `public/assets/aistudio/Screenshot_2026-12-25-18-10-59-01_944a2809ea1b4cda6ef12d1db9048ed3_5d8165e9.jpg`
- Capacitor Config: `capacitor.config.ts`

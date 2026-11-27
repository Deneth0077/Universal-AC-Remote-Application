# Universal AC Remote

A production-quality, mobile-first Next.js App Router + MongoDB Atlas smart-home application for controlling compatible Air Conditioners across smartphones and desktop browsers.

## Key Technical Principles

- **Honest Hardware & IR Capability Detection**: Standard web browsers cannot access built-in smartphone Infrared (IR) blasters (`ConsumerIrManager` on Android). This app never claims browser detection can detect an IR blaster and never simulates successful AC commands when no real control channel is configured.
- **Native Android IR Bridge Ready**: Includes a typed `window.AndroidIRBridge` interface (`src/lib/integrations/android-ir-bridge.ts`) for packaging inside a native Android WebView or Capacitor shell.
- **Modular Wi-Fi AC Adapters**: Supports Samsung SmartThings, Sensibo Cloud, and custom Wi-Fi HTTP Bridges (Home Assistant / ESPHome / Tasmota) with AES-256-GCM encrypted token storage.
- **14+ Seeded AC Brands**: Samsung, LG, Panasonic, Daikin, Mitsubishi Electric, Gree, Haier, Hisense, Midea, Carrier, Toshiba, Hitachi, Sharp, and Fujitsu.

## Tech Stack

- **Frontend**: Next.js 16 (App Router), TypeScript, Tailwind CSS v4, shadcn/ui-style components, Lucide Icons, React Hook Form, Zod, TanStack Query, `next-themes`, `sonner`
- **Backend**: Next.js Route Handlers, Node.js, MongoDB Atlas + Mongoose, JWT (`jose` HttpOnly cookies), `bcryptjs`

## Local Setup

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Configure environment variables**:
   Copy `.env.example` to `.env.local` and fill in your values:
   ```bash
   cp .env.example .env.local
   ```
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET`: Random 32+ character string (`openssl rand -base64 32`).
   - `ENCRYPTION_KEY`: 64-character hex key for AES-256-GCM token encryption (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`).
   - `NEXT_PUBLIC_APP_URL`: `http://localhost:3000` in development.

3. **Run development server**:
   ```bash
   npm run dev
   ```
   Brands, models, and remote configurations are automatically seeded on the first request to `/api/brands`.

## Deploy to Vercel

1. **MongoDB Atlas Network Access**:
   - In MongoDB Atlas → **Network Access**, allow `0.0.0.0/0` (or configure Vercel IP/VPC) so Vercel's serverless functions can connect.
2. **Push to GitHub / Import into Vercel**:
   - Push this repository to GitHub, GitLab, or Bitbucket, or run `npx vercel` from the project root.
3. **Configure Environment Variables in Vercel** (Project Settings → Environment Variables):
   - `MONGODB_URI` — Your MongoDB Atlas connection string
   - `JWT_SECRET` — Random 32+ character string (`openssl rand -base64 32`)
   - `ENCRYPTION_KEY` — 64-character hex string (`node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`)
   - `NEXT_PUBLIC_APP_URL` — Your production URL (e.g., `https://your-app.vercel.app`)
4. **Deploy & Verify**:
   - Deploy via Vercel dashboard or `npx vercel --prod`.
   - Verify database connectivity at `https://your-app.vercel.app/api/health`.

## Android APK Build (Capacitor + Native IR Blaster)

This repository includes a pre-configured `android/` Capacitor project with a native `AndroidIRBridge` (`ConsumerIrManager`) in `android/app/src/main/java/com/universalac/remote/AndroidIRBridge.java`:

1. Set your live Vercel URL in `capacitor.config.ts` (`server.url`).
2. Sync Capacitor:
   ```bash
   npm run cap:sync
   ```
3. Open `android/` in **Android Studio** (or run `cd android && ./gradlew assembleDebug` with JDK 17+ and Android SDK installed) to build the installable APK.
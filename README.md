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

## Production Deployment

1. Provision a **MongoDB Atlas** cluster and whitelist your hosting provider's IP (or configure VPC peering).
2. Set `MONGODB_URI`, `JWT_SECRET`, `ENCRYPTION_KEY`, and `NEXT_PUBLIC_APP_URL` in your hosting environment (Vercel, Railway, Render, or Docker).
3. Build and start:
   ```bash
   npm run build
   npm run start
   ```
4. Verify database connectivity at `GET /api/health`.
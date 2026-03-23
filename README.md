# 🛒 GrocerySync

A real-time shared grocery list app for households, built with React Native (Expo) + Supabase.

## Quick Start

### 1. Supabase Setup

1. Create a free project at [supabase.com](https://supabase.com)
2. Go to **SQL Editor** → paste and run `supabase/schema.sql`
3. Go to **Settings → API** → copy your **Project URL** and **anon/public key**
4. Update `.env`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here
   ```

### 2. Run the App

```bash
cd GroceryApp
npm install
npx expo start
```

Press **`i`** for iOS Simulator, **`a`** for Android Emulator, or **`w`** for web.

## Features

- ✅ **Shared Household** — Invite your partner with a 6-character code
- ✅ **Real-Time Sync** — Changes appear instantly on both devices
- ✅ **Multiple Lists** — Create lists per shopping trip
- ✅ **Category Tagging** — Organize items by category (Produce, Dairy, etc.)
- ✅ **Progress Tracking** — See completion percentage per list
- ✅ **History** — View past completed shopping trips
- ✅ **Receipt Upload** — Capture receipt photos and log item prices
- ✅ **Dark Mode** — Automatic system theme support
- ✅ **Offline Cache** — Lists and items cached locally via Zustand

## Project Structure

```
src/
├── components/     # Button, Input, Card, EmptyState
├── constants/      # Theme (colors, typography, spacing)
├── lib/            # Supabase client
├── navigation/     # Tab + stack navigators
├── screens/        # Auth, Household, Lists, Items, History, Receipt
├── stores/         # Zustand stores (auth, household, lists, items, receipts)
└── types/          # TypeScript types
```

## Tech Stack

| Layer     | Technology                       |
|-----------|----------------------------------|
| Frontend  | React Native, Expo, TypeScript   |
| State     | Zustand + AsyncStorage persist   |
| Backend   | Supabase (Auth, DB, Realtime, Storage) |
| Sync      | Supabase Postgres Realtime       |

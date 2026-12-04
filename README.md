# LinkLater

**Save Anything. Connect Ideas. Remember Everything.**

LinkLater is a cross-platform personal knowledge library that helps you save digital content across platforms, annotate it with personal notes, organize with tags and collections, work offline with IndexedDB (Dexie.js), and discover explainable relationships via tag-based Jaccard similarity.

## Architecture (MVP)

- **Frontend**: React 19 + Vite + React Router DOM + Lucide React
- **Backend / Cloud**: Supabase (Google OAuth + PostgreSQL + Row-Level Security) via `@supabase/supabase-js`
- **Offline Storage & Sync**: Dexie.js (IndexedDB)
- **Integrations (Upcoming Phases)**: Chrome Extension (MV3) & PWA + Web Share Target

## Project Structure

```text
LinkLater/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   ├── db/             # Dexie.js local IndexedDB schema
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── services/       # Supabase client & domain services
│   │   ├── styles/         # Dark navy theme tokens & global styles
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   └── package.json
└── supabase/
    └── schema.sql          # PostgreSQL tables, triggers, indexes & RLS policies
```

## Setup Instructions

### 1. Create a Supabase Project & Run Schema
1. Create a project at [Supabase](https://supabase.com/).
2. Open **SQL Editor → New Query** and execute the contents of [`supabase/schema.sql`](supabase/schema.sql).
3. In **Authentication → Providers → Google**, enable Google OAuth with your Google Cloud OAuth Client ID and Client Secret.
4. In **Authentication → URL Configuration**, set **Site URL** to `http://localhost:5178` and add `http://localhost:5178/**` to **Redirect URLs**.

### 2. Configure Environment Variables
Copy `client/.env.example` to `client/.env` and fill in your Supabase project credentials:

```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
```

*(Never commit `client/.env` to version control.)*

### 3. Install Dependencies, Test & Run
```bash
cd client
npm install
npm test
npm run dev
```

Open the local URL printed by Vite (default `http://localhost:5178`).

### 4. Chrome Extension Setup (Manifest V3)
1. Open Chrome and navigate to `chrome://extensions`.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select the `linklater-extension/` folder.
4. Click the LinkLater extension icon on any webpage, or right-click a page, link, or selected text and choose **Save ... to LinkLater**.
5. *(Optional)* Expand **Web App URL Settings** inside the popup if deploying to a URL other than `http://localhost:5178`.

### 5. PWA & Android Web Share Target
1. Build and serve the app over HTTPS (or `localhost`):
   ```bash
   cd client
   npm run build
   npm run preview
   ```
2. Install LinkLater via the browser's **Install App / Add to Home Screen** prompt.
3. On supported Android browsers, sharing a link or text from YouTube, Instagram, or Chrome offers **LinkLater**, opening `/share` with the shared metadata prefilled.

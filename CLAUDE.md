# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # start development server on http://localhost:3000
npm run build     # production build
npm start         # start production server
npm run lint      # run ESLint

node scripts/check-db.js   # verify DB connection and inspect json_configs table
```

There is no test suite configured in this project.

## Environment Variables

Create `.env.local` with:

```
DATABASE_URL=postgresql://...          # PostgreSQL connection string (Neon or local)
ADMIN_PASSWORD=your-secure-password    # admin panel login password (plain text compare)
EMAIL_HOST=smtp.example.com
EMAIL_PORT=587
EMAIL_SECURE=false
EMAIL_USER=your-email@example.com
EMAIL_PASS=your-email-password
EMAIL_FROM=noreply@photodit.com
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

## Architecture

**Next.js 13 pages router** (`src/pages/`). No app router. TypeScript pages mix with `.js` API routes — new files should follow whatever the surrounding files use.

### Content / Data Layer

All site content lives in a PostgreSQL `json_configs` table, not in flat files. The JSON files under `src/data/` are legacy reference copies and are **not read at runtime**.

| Utility | Purpose |
|---|---|
| `src/utils/db.js` | Raw `pg` pool — `query(sql, params)` |
| `src/utils/dataUtils.js` | Primary interface: `getData(key)`, `saveData(key, data)`, `updateSection(key, section, data)`, `getSection(key, section)` |
| `src/utils/configManager.js` | `DatabaseConfigManager` singleton — wraps media files, quote requests, and a 5-minute in-memory cache |
| `src/utils/fetchPageData.js` | Thin wrapper around `getData` used in `getServerSideProps` |

Config keys map one-to-one with page names: `home`, `about`, `services`, `portfolio`, `pricing`, `contact`, `news`, `settings`, `blog-settings`, `get-quote`, etc.

### Media / Image Upload

Images are uploaded to **Cloudinary** via `src/utils/cloudinaryUtils.js`. Metadata (URL, public ID, dimensions) is stored in the `media_files` PostgreSQL table. Use `uploadImageAndSaveMetadata()` from `dataUtils.js` to do both steps in one call.

### Database Tables

- `json_configs` — `(config_key PK, config_data JSONB, last_updated TIMESTAMPTZ)` — all page content
- `media_files` — uploaded image metadata with Cloudinary URLs
- `quote_requests` — submitted quote request forms with status tracking

### Admin Panel

Located at `/admin/*`. Protected by `src/middleware.js`, which checks for an `admin_auth` cookie. Authentication is a plain-text password comparison against `ADMIN_PASSWORD`. Session lasts 24 hours.

Admin pages follow the pattern: edit a page section in the UI → `POST /api/content/<page>` → `saveData(key, data)` → PostgreSQL.

### API Routes

Under `src/pages/api/`:
- `content/` — per-page CRUD endpoints that call `getData`/`saveData`
- `upload/` — Cloudinary upload handlers (uses `formidable`)
- `quote/` — save and list quote requests
- `contact/` and `send-email.js` — Nodemailer email sending
- `auth/` — login/logout cookie management
- `settings/` — site-wide settings (email config, contact info)

### Styling

SCSS with 7-1 architecture under `src/styles/`. Bootstrap 5 is included. Component-level styles in `src/styles/components/`, section styles in `src/styles/sections/`.

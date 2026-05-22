# Invoice Studio

Invoice Studio is a client-side invoice generator built with React + Vite. It provides a polished dark-themed invoice editor and printable A4 preview, with PDF export and local draft management.

Important: this fork runs in dark mode only (light mode removed).

## Highlights

- Dark-first invoice editor with multiple visual themes (Classic, Modern, Teal, Rose)
- Bilingual (English + Urdu) with RTL support for Urdu
- Live A4 preview suitable for printing and PDF export
- Export invoices to multi-page PDF using `html2canvas` + `jsPDF`
- Local autosave and draft management via `localStorage`
- Line items with per-item tax, subtotal, discount (flat or percent), and grand total
- Upload a sender logo (stored as Data URL in memory / localStorage)

## Tech Stack

- React 19
- Vite 8
- Tailwind CSS
- jsPDF
- html2canvas
- lucide-react (icons)

## Local Development

1. Install dependencies:

```bash
npm install
```

2. Run the dev server (opens at `http://localhost:5174/` if 5173 is busy):

```bash
npm run dev -- --host
```

## Project Structure

- `src/App.jsx` — main application: form, preview, export, themes and drafts logic
- `src/main.jsx` — React bootstrap
- `src/index.css` — Tailwind utilities and custom styles
- `public/` — static assets (icons, favicon)

## Notes & Limitations

- This app is client-only. Drafts and autosave are stored in the browser `localStorage` (no backend sync).
- Urdu font support is provided via Google Fonts during PDF export; offline PDF export may fail without network access.
- Print option (direct print dialog) was removed; use the built-in PDF export button instead.
- Dark mode is enforced in this build — the UI always uses the dark theme variant.

## How to contribute / push changes

If you want to push this local project to a remote GitHub repository, set the remote and push:

```bash
git remote add origin https://github.com/suleiman-code/Invoice-Studio.git
git branch -M main
git add .
git commit -m "Update README and force dark mode"
git push -u origin main
```

If your repository uses a different default branch name, replace `main` accordingly. Pushing may prompt for credentials or require a personal access token.

---

If you want, I can commit these changes and push them to your repository now. Provide access (or run the push commands locally) if needed.


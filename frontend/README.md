# Calories Tracker · web app

React 19 + TypeScript + Vite + Tailwind CSS v4 + Framer Motion. The UI components follow the
shadcn/ui style used on [21st.dev](https://21st.dev): animated tabs, spotlight cards, a shimmer
button, a number ticker, an aurora background and a calorie ring.

```bash
npm install
npm run dev        # http://localhost:5173, proxies /api to the FastAPI server on :8100
npm run build      # writes ../web/dist, which FastAPI serves at /
```

| Env var | Purpose |
|---|---|
| `VITE_API_URL` | API origin when the UI is hosted separately (e.g. GitHub Pages). Empty = same origin. |
| `VITE_BASE` | Base path, e.g. `/Calories_Tracker/` for GitHub Pages. Default `/`. |

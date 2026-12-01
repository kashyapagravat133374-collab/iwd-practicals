# Frontend (React + Vite)

```bash
npm install
npm run dev        # http://127.0.0.1:5173  (calls Flask at VITE_API_URL from .env.development)
npm run build      # production build in dist/ (VITE_API_URL=/api from .env.production)
```

Pages live in `src/pages`, reusable UI in `src/components`, and every HTTP call goes through
`src/services/api.js`.

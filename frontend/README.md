# FlowMind — AI Data Pipeline Intelligence

A polished Next.js frontend for the existing FastAPI/Snowflake data pipeline bridge.

## Frontend
- Next.js 16.1.1 / App Router
- React 19.2.3 + TypeScript 5
- Tailwind CSS 4
- shadcn/ui-compatible primitives
- Recharts 3.6
- Axios 1.13
- React Dropzone 14.3
- date-fns 4

## Run

```bash
cd frontend
npm install
npm run dev
```

Set `NEXT_PUBLIC_API_BASE_URL` if the FastAPI bridge is not running on `http://localhost:8000`.

Backend remains the existing FastAPI server:

```bash
cd backend
uvicorn main:app --reload
```

Open `http://localhost:3000` for FlowMind and `http://localhost:8000/docs` for the API bridge.

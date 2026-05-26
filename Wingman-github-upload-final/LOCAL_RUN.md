# Run Wingman Locally

Open two terminal windows by double-clicking these files:

1. `start_backend.command`
2. `start_web.command`

Then open this link in your browser:

http://127.0.0.1:8081

Notes:

- Keep both command windows open while using the app.
- The app is using a local in-memory database when MongoDB is not configured, so saved trips reset when the backend is restarted.
- AI chat and narration need a real `EMERGENT_LLM_KEY` in `backend/.env`.

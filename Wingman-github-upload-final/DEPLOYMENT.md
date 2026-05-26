# Deployment Link For College Submission

## Recommended Free Option

Use Render for one public prototype link.

What you get:

- One public app link, like `https://wingman-prototype.onrender.com`
- Frontend and backend together on the same link
- Free hosting suitable for a college prototype

Important limitation:

- Without MongoDB Atlas, the app uses temporary memory storage. It works for demos, but saved trips can reset when the free server restarts.
- AI chat and narration need a real `EMERGENT_LLM_KEY`. The rest of the prototype works without it.

## Steps

1. Put this project on GitHub.
2. Create a free Render account at `https://render.com`.
3. Click **New +**.
4. Choose **Blueprint**.
5. Connect your GitHub repository.
6. Render will detect `render.yaml`.
7. Click **Apply** or **Deploy**.
8. After deployment, copy the public Render URL and submit that.

## Optional: Persistent Saved Data

Create a free MongoDB Atlas M0 database, then add this environment variable in Render:

`MONGO_URL=your_mongodb_connection_string`

The app already has `DB_NAME=wingman` configured.

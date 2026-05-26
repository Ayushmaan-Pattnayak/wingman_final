# Wingman AI — PRD

## Overview
A mobile-first travel planning + in-trip assistant for young Indian travellers (18-30). Built on Expo (React Native) + FastAPI + MongoDB. Uses Claude Sonnet 4.5 (Emergent LLM key) for the AI chat assistant and per-place narrations.

## Core flows
1. **Onboarding** (5 steps): name+age → travel style → interests (now incl. art, architecture, hidden-gems) → **narration style** (soulful / fun-facts / academic / casual) → companions.
2. **Home / Trips dashboard** — editorial magazine cards, sunset hero CTA, dark theme.
3. **Explore** — curated destination catalogue with editorial 2-up grid.
4. **Trip creation** — pick destination → days → auto-generated day-wise itinerary tailored to interests.
5. **Itinerary view** with 4 tabs:
   - **Plan** — day pills, place cards with "People actually go here", popularity, time-spent, best-time badges. Cab/public/walk cost toggle in ₹.
   - **Group** — thumbs up/down voting per place, invite link.
   - **Split (Splitwise-style)** — member manager, add expense with payer picker, simplified "who owes whom" settlements (greedy debt-reduction algo), ledger of all transactions, per-trip total.
   - **Today** — timeline, "free 2 hours?" suggestion, **Start trip** toggle, **Hands-free walking-tour mode** CTA.
6. **Hands-free mode** (`/trip/[id]/handsfree`) — phone-stays-in-pocket immersive screen: keep-awake on, full-screen dark, oversized serif place name, Claude-generated narration tuned to user's chosen style + interests, giant prev / play-pause / next controls with haptics, auto-advance every 45s.
7. **Wingman chat** — task-based quick-action chips, Claude Sonnet 4.5 backend with personalized context (narration_style + interests in system prompt).
8. **Profile** — ticket-stub passport card with stamped interests, India emergency numbers, offline-first messaging.

## Architecture
- **Backend** `/app/backend/server.py` + `data.py`. MongoDB collections: `profiles`, `trips` (with embedded `expenses` + `votes`), `chats`. All routes under `/api`. User identified by `X-User-Id` header.
- **New endpoints**: `POST/DELETE /api/trips/{id}/expenses`, `GET /api/trips/{id}/balances` (computes net balances + simplified settlements), `POST /api/narrate` (Claude in user's narration_style).
- **Frontend**: expo-router file-based routing, bottom tabs (Trips, Explore, Wingman, Profile), dark editorial theme.
- **AI**: `emergentintegrations` LlmChat → `anthropic/claude-sonnet-4-5-20250929` with EMERGENT_LLM_KEY.

## Differentiation
- Strong group planning (voting + Splitwise built-in)
- Personalized narration style — same place feels totally different in soulful vs fun-facts mode
- Hands-free walking-tour mode — true "phone in pocket" UX with auto-advance + haptics
- Not a booking app — focused on planning, splitting, and in-trip execution

## Smart business levers
1. Cab/public/walk cost toggle → future affiliate deep-links (Uber/Rapido, tickets)
2. Splitwise integration → opens door to in-app payments (UPI deep-links to Settle Up button)
3. Hands-free narration → premium voice / paid TTS upgrade path

## Not in MVP
- Real maps tiles (offline pack)
- Real TTS audio narration (text-only for now — Claude generated text shown in handsfree mode)
- Instagram OAuth (manual paste planned)
- Native drag-drop (replaced by up/down arrows)
- Real-time push for group votes / expenses (poll-on-focus)


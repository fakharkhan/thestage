# VibeStage Remote — Functionality Documentation & Development Plan

**Source:** https://vibestage.aemalsayer.com  
**Purpose:** Workshop Control & Audience Engagement  
**Target:** Clone into Laravel (thestage) with Inertia + React

---

## 1. Functionality Specification

### 1.1 Overview

VibeStage Remote is a real-time audience engagement tool for workshops. Attendees connect via a shareable URL and can submit pace votes, reactions, questions, and feedback that the presenter sees live.

### 1.2 User Roles

| Role | Description | Actions |
|------|-------------|---------|
| **Presenter** | Workshop host | Creates workshop, views live responses, manages session |
| **Audience** | Attendee | Votes on pace, sends reactions, asks questions, provides feedback |

### 1.3 Feature Modules

#### 1.3.1 Workshop Pace

**Description:** Allows attendees to indicate if the workshop speed is too slow, just right, or too fast.

| Element | Type | Behavior |
|---------|------|----------|
| Question | Static text | "How do you feel about the current workshop speed?" |
| Too Slow | Button (🐌) | Increments "Slow" counter |
| Just Right | Button (✅) | Increments "Right" counter |
| Too Fast | Button (🚀) | Increments "Fast" counter |
| Counters | Display | Shows totals: Slow: 0, Right: 0, Fast: 0 |

**Data:**
- One vote per attendee per session (or per time window)
- Counters update in real time for presenter

#### 1.3.2 Send Reactions

**Description:** Quick emoji reactions for emotional feedback.

| Emoji | Unicode | Purpose |
|-------|---------|---------|
| 🤗 | U+1F917 | Hug / appreciation |
| 🔥 | U+1F525 | Fire / excitement |
| ❤️ | U+2764 | Love / approval |
| 🎉 | U+1F389 | Celebration |
| 🌟 | U+1F31F | Star / highlight |
| 😄 | U+1F604 | Happy |
| 🙏 | U+1F64F | Thanks |
| 🤔 | U+1F914 | Thinking |
| 🧐 | U+1F9D0 | Curious |
| 🥱 | U+1F971 | Bored / tired |
| 👏 | U+1F44F | Applause |
| 👍 | U+1F44D | Thumbs up |
| 👎 | U+1F44E | Thumbs down |
| 😊 | U+1F60A | Smile |
| 😂 | U+1F602 | Laughing |
| 😍 | U+1F60D | Love eyes |
| 🤯 | U+1F92F | Mind blown |
| ⭐ | U+2B50 | Star |
| 🚀 | U+1F680 | Rocket |
| 🤩 | U+1F929 | Star struck |
| 💡 | U+1F4A1 | Idea / lightbulb |

**Data:**
- Multiple reactions per attendee
- May include timestamps for presenter view
- Optional: show reaction stream or counts

#### 1.3.3 Ask a Question

**Description:** Free-form text questions to the presenter.

| Element | Type | Validation |
|---------|------|------------|
| Input | Textarea | Required, max length (e.g., 500 chars) |
| Submit | Button | Sends question to presenter view |

**Data:**
- `question` (text)
- `workshop_session_id`
- `attendee_identifier` (anonymous or optional name)
- `created_at`

#### 1.3.4 Provide Feedback

**Description:** Star rating plus optional text feedback.

| Element | Type | Behavior |
|---------|------|----------|
| Stars | 1–5 clickable | Click to rate |
| Text input | Textarea | Optional feedback text |
| Submit | Button | Sends rating + feedback |

**Data:**
- `rating` (1–5)
- `feedback` (text, optional)
- `workshop_session_id`
- `attendee_identifier`
- `created_at`

### 1.4 Non-Functional Requirements

- **Workshop URL:** Each workshop has a unique shareable URL (e.g., `/workshop/{slug}` or `/r/{code}`)
- **No auth for audience:** Attendees join via URL without logging in
- **Real-time updates:** Pace votes, reactions, and new questions/feedback visible to presenter as they arrive
- **Mobile-friendly:** Usable on phones and tablets
- **Anonymous by default:** Attendees don’t need accounts; optional name/identifier

---

## 2. Development Plan

### Phase 1: Database & Models (Backend)

| Task | Details |
|------|---------|
| **1.1** Create `workshops` table | `id`, `name`, `slug`, `user_id` (presenter), `created_at`, `updated_at` |
| **1.2** Create `workshop_sessions` table | `id`, `workshop_id`, `code` (e.g. 6-char), `started_at`, `ended_at`, `created_at`, `updated_at` |
| **1.3** Create `pace_votes` table | `id`, `workshop_session_id`, `vote` (enum: slow/right/fast), `attendee_token`, `created_at` |
| **1.4** Create `reactions` table | `id`, `workshop_session_id`, `emoji`, `attendee_token`, `created_at` |
| **1.5** Create `questions` table | `id`, `workshop_session_id`, `question`, `attendee_token`, `created_at` |
| **1.6** Create `feedback` table | `id`, `workshop_session_id`, `rating`, `feedback`, `attendee_token`, `created_at` |
| **1.7** Eloquent models | Workshop, WorkshopSession, PaceVote, Reaction, Question, Feedback |
| **1.8** Policies | Workshop (creator can manage), Session (creator can manage) |

### Phase 2: API & Controllers

| Task | Details |
|------|---------|
| **2.1** Workshop CRUD | Create, list, show workshop (auth required) |
| **2.2** Session management | Start/end session, generate shareable link |
| **2.3** Audience API (no auth) | Submit pace vote, reaction, question, feedback by `session_code` + optional `attendee_token` |
| **2.4** Presenter API (auth) | Get live totals, questions list, feedback list for session |
| **2.5** Form Requests | Validate all inputs (question length, rating range, emoji, etc.) |

### Phase 3: Frontend — Audience Remote Page

| Task | Details |
|------|---------|
| **3.1** Route | `GET /r/{code}` — public Inertia page |
| **3.2** Remote page | Single-page layout with all four modules |
| **3.3** Workshop Pace UI | Three buttons, display current totals (or “Voted”) |
| **3.4** Reactions UI | Grid of emoji buttons |
| **3.5** Ask Question UI | Textarea + submit button |
| **3.6** Feedback UI | 5-star rating + optional textarea + submit |
| **3.7** API integration | Call Laravel endpoints via Wayfinder/axios |
| **3.8** Attendee token | Store `attendee_token` in session or localStorage for repeat submissions |

### Phase 4: Frontend — Presenter Dashboard

| Task | Details |
|------|---------|
| **4.1** Route | `GET /workshops/{workshop}/sessions/{session}` — auth required |
| **4.2** Dashboard page | Live pace totals, reaction stream/counts, questions list, feedback list |
| **4.3** Share link | Copy/share URL for audience |
| **4.4** Session controls | Start/end session |
| **4.5** Workshop list | List workshops, create new workshop |

### Phase 5: Real-Time Updates (Optional)

| Task | Details |
|------|---------|
| **5.1** Laravel Reverb | Install & configure `laravel/reverb` |
| **5.2** Broadcast events | PaceUpdated, ReactionReceived, QuestionReceived, FeedbackReceived |
| **5.3** Frontend subscription | Echo + channels per `workshop_session_id` |
| **5.4** Fallback | Polling every 5–10s if WebSockets unavailable |

### Phase 6: Polish & Tests

| Task | Details |
|------|---------|
| **6.1** Feature tests | Workshop CRUD, session lifecycle, audience submissions |
| **6.2** Rate limiting | Limit submissions per attendee/session |
| **6.3** UI polish | Loading states, success/error toasts, responsive layout |
| **6.4** Accessibility | ARIA labels, keyboard navigation, focus states |

---

## 3. Suggested File Structure

```
app/
├── Http/
│   ├── Controllers/
│   │   ├── WorkshopController.php
│   │   ├── WorkshopSessionController.php
│   │   └── RemoteController.php          # Audience-facing, no auth
│   └── Requests/
│       ├── StoreWorkshopRequest.php
│       ├── StorePaceVoteRequest.php
│       ├── StoreQuestionRequest.php
│       └── StoreFeedbackRequest.php
├── Models/
│   ├── Workshop.php
│   ├── WorkshopSession.php
│   ├── PaceVote.php
│   ├── Reaction.php
│   ├── Question.php
│   └── Feedback.php
├── Policies/
│   └── WorkshopPolicy.php
resources/js/pages/
├── workshops/
│   ├── index.tsx
│   ├── create.tsx
│   ├── show.tsx
│   └── sessions/
│       └── show.tsx                      # Presenter live view
└── remote/
    └── show.tsx                          # Audience remote (/r/{code})
```

---

## 4. Route Summary

| Method | URI | Auth | Purpose |
|--------|-----|------|---------|
| GET | `/workshops` | Yes | List workshops |
| GET | `/workshops/create` | Yes | Create form |
| POST | `/workshops` | Yes | Store workshop |
| GET | `/workshops/{workshop}` | Yes | Show workshop |
| POST | `/workshops/{workshop}/sessions` | Yes | Start session |
| GET | `/workshops/{workshop}/sessions/{session}` | Yes | Presenter live view |
| POST | `/workshops/{workshop}/sessions/{session}/end` | Yes | End session |
| GET | `/r/{code}` | No | Audience remote page |
| POST | `/r/{code}/pace` | No | Submit pace vote |
| POST | `/r/{code}/reactions` | No | Submit reaction |
| POST | `/r/{code}/questions` | No | Submit question |
| POST | `/r/{code}/feedback` | No | Submit feedback |
| GET | `/r/{code}/data` | No | Fetch current totals (for polling) |

---

## 5. Implementation Order

1. **Phase 1** — Migrations, models, factories, seeders  
2. **Phase 2** — Controllers, Form Requests, routes  
3. **Phase 3** — Audience remote page (MVP)  
4. **Phase 4** — Presenter dashboard  
5. **Phase 5** — Real-time (Reverb) or polling  
6. **Phase 6** — Tests, rate limiting, UI polish  

---

## 6. Dependencies to Add (if needed)

- **laravel/reverb** — Real-time WebSockets (optional, Phase 5)
- No additional frontend packages required — React + Inertia + existing UI components sufficient

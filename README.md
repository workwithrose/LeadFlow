# LeadFlow OS

A clean, minimal internal operations system for a marketing agency, built with React, Tailwind CSS, Node.js, and SQLite.

## Core Features
- **Dashboard**: Command center with KPI cards, issues panel, and pipeline summary.
- **Campaigns**: Track and manage Meta ads and other campaigns.
- **Production Pipeline**: Kanban-style view for video/content production.
- **Tasks**: Smart task management highlighting overdue, stale, and blocked items.
- **My Work**: A focused view answering "What do I need to do next?".
- **Automations**: Track Zapier/Make/GHL automations status.
- **Resources**: Centralized SOPs, templates, and client assets.

## Running Locally

### Prerequisites
- Node.js (v18+)
- npm

### 1. Backend Setup
The backend runs on port 5001.

```bash
cd backend
npm install
npm start
```

### 2. Frontend Setup
The frontend is a React app using Vite.

```bash
cd frontend
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### 3. Usage
Data is stored in `backend/leadflow.db`.
The app focuses on an "Archive" system over deletion to keep history intact while maintaining a clean active view.
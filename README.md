# LeadFlow OS (Frontend Demo)

A clean, minimal internal operations system for a marketing agency, built with React and Tailwind CSS. This version is a standalone frontend demo using mock data, ready for GitHub Pages.

## Core Features
- **Dashboard**: Command center with KPI cards, issues panel, and pipeline summary.
- **Campaigns**: Track and manage Meta ads and other campaigns.
- **Production Pipeline**: Kanban-style view for video/content production with drag-and-drop.
- **Tasks**: Smart task management highlighting overdue, stale, and blocked items.
- **My Work**: A focused view answering "What do I need to do next?".
- **Automations**: Track Zapier/Make/GHL automations status.
- **Resources**: Centralized SOPs, templates, and client assets.

## Running Locally

### Prerequisites
- Node.js (v18+)
- npm

### Setup

Install dependencies and start the Vite dev server:

```bash
npm install
npm run dev
```

The app will be available at `http://localhost:5173`.

### Deploying to GitHub Pages

1. Ensure the `base` in `vite.config.js` matches your repository name (currently `/LeadFlow/`).
2. Run the deploy script:

```bash
npm run deploy
```
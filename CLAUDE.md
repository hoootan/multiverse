# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

**Start development server:**
```bash
npm run dev
```

**Build for production:**
```bash
npm run build
```

**Lint code:**
```bash
npm run lint
```

**Preview production build:**
```bash
npm run preview
```

## Project Architecture

MultiVerse is a React TypeScript application built with Vite, designed as a visual project management tool for freelancers. The architecture focuses on simplicity and immediate visual feedback.

### Core Concept
- **Visual health dashboard**: Projects display as color-coded cards based on attention received
- **Zero-complexity design**: No complex task management, just awareness and one-click logging
- **Local-first storage**: All data persists in browser localStorage

### Key Components

**App.tsx** - Main application container managing:
- Project state via React hooks
- localStorage persistence with automatic Date deserialization
- Smart sorting algorithm (client projects prioritized, then by days since last work)
- Project filtering (all/client/personal)

**ProjectCard.tsx** - Individual project display with:
- Health color coding based on `daysSinceWorked` calculation
- One-click "Worked on this today" logging
- Inline context notes editing
- Visual deadline and status indicators

**ProjectForm.tsx** - Modal form for adding new projects with conditional client name field

**types.ts** - TypeScript definitions for Project and TimeEntry interfaces

### Data Model

**Project Interface:**
- Core identification: `id`, `title`, `type` (client/personal)
- Timestamps: `createdAt`, `lastWorked`, `deadline`  
- Metadata: `status`, `urgencyLevel`, `estimatedHours`
- Context: `description`, `contextNotes`, `clientName`

**Health Calculation Logic:**
- Red (🔴): No work logged OR >7 days since last work
- Yellow (🟡): 3-7 days since last work  
- Green (🟢): 0-1 days since last work
- Blue: 2-3 days since last work

## Technical Considerations

### ES Modules Import Requirements
**Critical:** This project uses ES modules (`"type": "module"` in package.json). All TypeScript imports must use `.js` extensions:
```typescript
// Correct:
import type { Project } from './types.js';

// Incorrect (will cause white page):
import { Project } from './types';
```

### Tailwind CSS Setup
- Uses Tailwind CSS v3 with CommonJS config (`tailwind.config.cjs`)
- Includes `@tailwindcss/line-clamp` plugin for text truncation
- PostCSS config uses ES modules format

### State Management Pattern
- Single source of truth in App.tsx state
- Automatic localStorage sync with Date object serialization/deserialization
- Props drilling to child components (intentionally simple)

### Sorting Algorithm
Projects auto-sort by:
1. Priority: Client projects before personal
2. Neglect: Days since last worked (descending)
3. Urgency: Built-in but not currently used in sorting

## Development Notes

- **Local storage key:** `'project-pulse-data'`
- **Port conflicts:** Vite will auto-increment port if 5173 is occupied
- **Icon library:** Uses Heroicons React for all UI icons
- **No backend:** Purely client-side application with localStorage persistence
- **Date handling:** Manual serialization required for localStorage Date objects
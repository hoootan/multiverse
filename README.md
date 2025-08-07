# MultiVerse

A simple, visual project management tool designed specifically for freelancers who juggle multiple projects and need instant awareness of what needs attention.

## The Problem This Solves

As a freelancer, you face:
- **Attention allocation anxiety** - forgetting which projects need work
- **Context switching overhead** - losing track of where you left off
- **Complex tool fatigue** - traditional task managers create decision paralysis
- **Time blindness** - not realizing how long since you worked on something

## The Solution

**MultiVerse** works like a health dashboard for your projects:
- 🔴 **Red cards**: Haven't touched in 7+ days (danger zone)
- 🟡 **Yellow cards**: Worked on recently but needs check-in
- 🟢 **Green cards**: Recently active and healthy
- ⚪ **Gray cards**: On hold or completed

## Key Features

### ✨ Zero-Click Awareness
See all project health at a glance - no clicking needed to understand what needs attention.

### ⚡ One-Click Time Logging
Simple "Worked on this today" button - no complex time tracking.

### 🎯 Smart Auto-Sorting
- Neglected projects automatically float to the top
- Client projects get priority over personal ones
- Visual health indicators guide your attention

### 🧠 Context Switching Support
- Quick notes on each project card
- Remember where you left off
- Reduce mental overhead when jumping between projects

### 📱 Simple Interface
- Clean, uncluttered design
- Mobile-friendly responsive layout
- No complex menus or overwhelming options

## How to Use

1. **Add your projects** - Use the "Add Project" button
2. **Set project type** - Client work vs Personal projects
3. **Add context notes** - Help your future self remember where you left off
4. **Click "Worked on this today"** - Simple one-click logging
5. **Watch the health indicators** - Projects change color based on attention received

## Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
```bash
# Clone or download this project
cd multiverse

# Install dependencies
npm install

# Start development server
npm run dev
```

Visit `http://localhost:5173` to see your MultiVerse.

### Build for Production
```bash
npm run build
```

## Data Storage

Projects are automatically saved to your browser's local storage. Your data stays private and local to your device.

## Project Types

### Client Projects
- Higher priority in sorting
- Include client name field
- Perfect for tracking outsource work

### Personal Projects
- Lower priority (won't compete with paying work)
- Great for side projects and learning

## Why This Approach Works

Traditional task management fails for freelancers because:
1. **Too much granularity** - Creates decision fatigue
2. **Too many features** - Overwhelming when you just need awareness
3. **Not visual enough** - Doesn't communicate urgency at a glance

MultiVerse focuses on the **one thing that matters most**: **Which project needs your attention right now?**

## Tech Stack

- **React** - Modern UI framework
- **TypeScript** - Type safety and better development experience
- **Tailwind CSS** - Utility-first styling for rapid development
- **Vite** - Fast development server and build tool
- **Heroicons** - Clean, consistent icons

## Future Enhancements

- Export/backup functionality
- Simple analytics (time spent trends)
- Deadline proximity warnings
- Mobile app version
- Sync across devices

---

Built for freelancers who need **simple, visual project awareness** without the complexity of traditional project management tools.

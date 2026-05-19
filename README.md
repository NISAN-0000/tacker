# Cloud Security Tracker

A desktop learning tracker for cloud security students and practitioners. The app turns a cloud security roadmap into daily work, XP, streaks, milestones, progress charts, typing practice, and a quick-reference cheat sheet.

## Features

- Structured cloud security roadmap from beginner foundations to elite-level projects
- Daily task planning and study-minute tracking
- XP, streaks, stage unlocks, and achievement milestones
- Dashboard and progress views with charts and activity history
- Typing practice for security and terminal-focused snippets
- Cheat sheet for common cloud security concepts and commands
- Local-first data storage with SQLite through Electron

## Tech Stack

- Electron
- React
- TypeScript
- Vite / electron-vite
- Tailwind CSS
- Zustand
- better-sqlite3
- Recharts

## Getting Started

Install dependencies:

```bash
npm install
```

Run the app in development:

```bash
npm run dev
```

Type-check the project:

```bash
npm run typecheck
```

Build the desktop app:

```bash
npm run build
```

On Windows PowerShell, if `npm` is blocked by execution policy, use `npm.cmd` instead:

```powershell
npm.cmd run dev
npm.cmd run build
```

## Build Output

The packaged Windows build is generated in:

```text
dist/app-build/win-unpacked/
```

The generated `dist/`, `out/`, and `node_modules/` folders are ignored by Git.

## Project Structure

```text
electron/       Electron main process, preload script, and SQLite database layer
src/            React renderer app
src/components  Reusable UI components
src/pages       Main app pages
src/store       Zustand app and roadmap state
src/data        Seed data for roadmap, milestones, tips, and typing snippets
build/          App icons used by Electron Builder
```

## Notes

This app is designed as a local desktop tracker. Study progress is stored on the user's machine through the Electron database layer.

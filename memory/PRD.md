# XTOM Mouse Aimbot - Product Requirements Document

## Original Problem Statement
Build PC mouse software called "XTOM MOUSE AIMBOT" with private key authentication (KeyAuth). User provided sample GUI screenshot showing a gaming mouse optimization software with dark theme, blue accents, optimization toggles, and settings panels.

## User Choices
- Real KeyAuth API integration (not custom auth)
- KeyAuth credentials: name="BLACKXTOM", ownerid="Yp1Kd8Lr8W", version="1.0"
- All features functional (not just UI mockups)
- Dark gaming theme with blue accents (matching screenshot)
- Admin panel for key management

## Architecture
- **Frontend**: React with Tailwind CSS, Recharts for graphs
- **Backend**: FastAPI with KeyAuth API integration
- **Database**: MongoDB for sessions and user settings
- **Auth**: KeyAuth license key validation (real API)

## Core Requirements
1. KeyAuth license key login
2. Mouse acceleration slider control
3. Optimization toggles (FPS boost, keyboard optimizer, etc.)
4. Settings panel (INDEX, Z/X, Y/X values)
5. Graph visualization
6. Command prompt/log display
7. Clear temp files functionality
8. Apply settings functionality

## What's Been Implemented (Jan 2026)
- [x] KeyAuth API integration for license validation
- [x] Login screen with license key input
- [x] Console log display with real-time messages
- [x] Desktop window UI with title bar controls
- [x] Main dashboard with 3-column layout
- [x] Mouse acceleration slider
- [x] 10 optimization toggles
- [x] Settings inputs (INDEX, Z/X, Y/X)
- [x] Recharts line graph
- [x] Clear Temp functionality
- [x] Apply Settings functionality
- [x] Session persistence (localStorage)
- [x] User info panel with connection status
- [x] Logout/disconnect functionality

## API Endpoints
- POST /api/auth/login - KeyAuth license validation
- GET /api/auth/verify/{session_id} - Session verification
- POST /api/settings/{session_id} - Save user settings
- GET /api/settings/{session_id} - Get user settings
- POST /api/clear-temp/{session_id} - Clear temp files
- POST /api/apply-settings/{session_id} - Apply settings

## Prioritized Backlog
### P0 (Critical)
- None remaining

### P1 (Important)
- Admin dashboard for license key management
- HWID binding for license keys

### P2 (Nice to Have)
- Export/import settings
- Multiple profiles support
- Auto-update checker

## Next Tasks
1. Create admin panel for managing license keys
2. Add HWID locking feature
3. Implement settings profiles

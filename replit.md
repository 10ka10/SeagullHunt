# Overview

This is a 3D browser-based seagull hunting game built with React, Three.js, and Express. Players hunt seagulls flying over Amsterdam-style canals using keyboard controls within a time limit. The game features realistic 3D environments, sound effects, scoring systems, and responsive UI components.

## Recent Changes (January 2025)
- Fixed ellipsoidGeometry error by replacing with scaled sphereGeometry 
- Created complete game component architecture (Environment, Player, Seagull, GameUI, SoundManager)
- Implemented Amsterdam canal environment with buildings, bridge, and windmill
- Added seagull spawning system with multiple flight patterns (straight, curve, zigzag)
- Set up point-and-click shooting mechanics with raycasting hit detection
- Created game state management with score, ammo, and timer systems
- Game is fully functional with WASD movement controls and spacebar shooting
- Enhanced shooting with muzzle flash, bullet tracers, and hit particle effects
- Added mouse-controlled vertical movement for full 3D camera control
- Created highly realistic Amsterdam environment with authentic Dutch architecture
- Implemented detailed canal houses with proper gabled roofs, multi-story windows, doors, and balconies
- Fixed tree flickering issues by pre-calculating positions using useMemo

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
The frontend uses a modern React stack with TypeScript and Three.js for 3D rendering:
- **React 18** with TypeScript for component architecture
- **@react-three/fiber** and **@react-three/drei** for 3D scene management and Three.js integration
- **Radix UI** components with **Tailwind CSS** for styling and UI consistency
- **Zustand** for client-side state management (game state, audio controls)
- **Vite** as the build tool with hot module replacement for development

The architecture separates concerns into:
- 3D game components (Player, Seagull, Environment, Game)
- UI components (GameUI, SoundManager)
- State management stores (useGameState, useAudio, useGame)
- Utility functions for game logic

## Backend Architecture
The backend follows a minimal Express.js REST API pattern:
- **Express.js** server with TypeScript
- **Modular routing** system with prefix `/api` for all endpoints
- **Storage abstraction layer** with interface-based design allowing for memory or database implementations
- **Development/production** environment handling with Vite integration in dev mode

The server structure includes:
- Route registration system for API endpoints
- Storage interface for CRUD operations
- Error handling middleware
- Request logging with performance metrics

## Data Management
**Database Layer:**
- **Drizzle ORM** with PostgreSQL dialect for type-safe database operations
- **Neon Database** serverless PostgreSQL for cloud hosting
- Schema definitions shared between client and server
- Migration system through Drizzle Kit

**Client State:**
- Zustand stores for game state (scores, seagulls, timers)
- React Query for server state management and caching
- Local storage utilities for persistent data

**Game State Management:**
- Real-time seagull spawning and movement tracking
- Physics-based hit detection using raycasting
- Score tracking with high score persistence
- Timer and ammunition management

## Authentication & Session Management
The codebase includes basic user schema preparation but no active authentication implementation. The storage interface supports user operations (getUser, createUser) suggesting planned authentication features.

## External Dependencies

**3D Graphics & Game Engine:**
- Three.js ecosystem (@react-three/fiber, @react-three/drei, @react-three/postprocessing)
- GLSL shader support via vite-plugin-glsl
- 3D model loading capabilities (.gltf, .glb formats)

**Database & Backend Services:**
- Neon Database serverless PostgreSQL
- Drizzle ORM for database operations
- Express.js for API server

**UI & Styling:**
- Radix UI component library for accessible UI primitives
- Tailwind CSS for utility-first styling
- Lucide React for iconography
- Inter font family via Fontsource

**Development & Build Tools:**
- Vite for frontend bundling and development server
- ESBuild for backend bundling
- TypeScript for type safety
- PostCSS with Autoprefixer

**Audio & Assets:**
- HTML5 Audio API for sound effects
- Support for .mp3, .ogg, .wav audio formats
- Asset loading for textures and 3D models

The application uses environment variables for database configuration and supports both development and production deployment scenarios.
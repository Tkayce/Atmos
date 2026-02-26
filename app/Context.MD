## Context

Atmos is a minimalist, high-performance mobile weather application for iOS and Android, built with the Expo SDK and Expo Router. It targets modern devices but must remain smooth on mid-range hardware. The core experience is a glassmorphism-inspired "dynamic glass" interface that reacts to live weather conditions and time of day while maintaining fast startup and responsive interactions.

Primary platforms: iOS and Android (web is a secondary target for later).

## Visual Concept

Atmos uses a dynamic glass theme:

- Frosted glass panels over soft, colorful mesh gradients
- Colors adapt to current conditions (e.g., deep indigo for storms, soft gold for sun, cool blues for clear nights)
- Fluid but restrained animations: subtle parallax, card transitions, and opacity shifts, tuned to avoid jank on low-end devices
- Layout emphasizes clarity: a hero "current conditions" card, an hourly strip, and a 7-day outlook, with clean typography and intuitive iconography

## Key Technical Features

- **Zero-Config Weather Data**
  - Uses the Open-Meteo Forecast API (no API key) via the native `fetch` API
  - Retrieves current conditions, hourly forecast (24 hours), and daily forecast (7 days) including temperature, wind speed, humidity, and condition codes
  - API consumption is strictly typed with TypeScript models for safety and performance

- **Geospatial Intelligence**
  - Uses `expo-location` to detect the user's current coordinates on first launch (when permission is granted)
  - Coordinates feed directly into the Open-Meteo endpoint for hyper-local forecasts
  - If location is denied or fails, the user can manually add cities (by name or coordinates) as an alternative

- **Predictive Dashboard**
  - Main dashboard shows:
    - Hero glass card with current conditions and dynamic background
    - Horizontal 24-hour forecast strip (virtualized list)
    - Vertical 7-day outlook (virtualized list)
  - Optimized with React Native `FlatList` and memoized item components to minimize re-renders

- **Condition Mapping Layer**
  - A dedicated mapping from Open-Meteo WMO weather codes to:
    - Canonical condition enums (e.g., CLEAR, CLOUDY, RAIN, STORM, SNOW)
    - Associated icon identifiers (SVG or vector icons)
    - Optional hero animation keys (for Lottie or similar)
    - Color and blur "themes" used by the glassmorphism system

- **Multi-City Management**
  - Lightweight global state (e.g., `WeatherProvider`) managing:
    - List of saved cities (id, name, coordinates)
    - Active city selection
  - Cities and the active city are persisted with AsyncStorage so they survive app restarts
  - Users can quickly switch between cities via a dedicated "Cities" screen or tab

## Tech Stack

- **Core**
  - Expo SDK 54 (managed workflow)
  - React 19, React Native 0.81
  - Expo Router with `typedRoutes` enabled
  - TypeScript with `strict: true` and path alias `@/* -> ./*`

- **Styling & Theming**
  - `react-native-wind` as the primary styling system (Tailwind-style classes via the `s` helper)
  - System-driven light/dark via `userInterfaceStyle: "automatic"` in app config
  - Custom theme layer that maps weather conditions and time-of-day to gradients, text colors, and glass parameters

  Usage pattern:

  - Import: `import { s } from 'react-native-wind'`
  - Example: `<Text style={s`text-3xl font-bold text-white mb-2`}>Current Weather</Text>`

- **Location & Storage**
  - `expo-location` for requesting permissions and reading GPS coordinates
  - AsyncStorage for persisting:
    - Last successful weather data per city
    - Saved cities list and active city id

- **Data & Visuals**
  - Native `fetch` for HTTP calls (no axios) behind a small typed client module
  - Optional Lottie or similar for hero animations, used sparingly to keep performance strong
  - SVG or vector icons for most condition representations

## Architecture Overview

- **Folder Structure (high-level)**
  - `app/` – Expo Router routes (dashboard, cities, settings)
  - `features/weather/` – Weather domain (types, condition mapping, provider, hooks)
  - `features/theme/` – Theme and glassmorphism logic
  - `components/` – Reusable UI pieces (GlassCard, GradientBackground, WeatherIcon, etc.)
  - `lib/openMeteo/` – Typed API client and models
  - `lib/location/` – Location service and permission handling
  - `lib/storage/` – AsyncStorage helpers and caching logic
  - `assets/weather/` – Weather icons and optional hero animations

- **Providers & State**
  - `WeatherProvider`
    - Manages saved cities, active city, and basic metadata
    - Does not hold full weather payloads; those are fetched and cached via hooks and cache modules
  - `ThemeProvider`
    - Derives visual theme (colors, gradients, blur intensity) from current condition, time-of-day, and system theme

- **Data Flow (per city)**
  1. Determine coordinates (current location or selected city)
  2. Check in-memory and persisted cache for last successful weather data
  3. If cached and fresh (within a staleness window, e.g., 15–30 minutes), show immediately
  4. In parallel, decide whether to refetch from Open-Meteo and update cache
  5. Expose a simple state model to screens: `{ data, status, error, isRefreshing }`

## Performance Strategy

- **Caching & Offline Behavior**
  - Cache last successful weather response per city (in-memory + AsyncStorage)
  - On startup, use cached data to render quickly, then refresh in the background if data is stale
  - In offline mode or on failure, continue to show last known data with a clear "Last updated" indicator

- **Rendering & Lists**
  - Use React Native `FlatList` for hourly and daily forecasts with stable keys and memoized item components
  - Avoid heavy nested layouts; decompose UI into small presentational components to reduce re-render surface area
  - Use `React.memo`, `useCallback`, and `useMemo` in hot paths (e.g., list items, hero card bindings)

- **Animations & Glassmorphism**
  - Use `react-native-reanimated` selectively for:
    - Subtle glass card transitions (fade/scale)
    - Light parallax or scroll-based background shifts
  - Avoid full-screen heavy blur layers; limit blur radii and number of overlapping blurred views
  - Provide a "reduced motion" behavior (respecting system setting or a simple flag) that tones down animations on sensitive or low-power devices

- **Bundle & Network Efficiency**
  - Keep the API client small and focused; request only needed Open-Meteo fields
  - Lazy-load heavier visual assets (e.g., hero animations) only on screens that use them
  - Avoid unnecessary libraries when the platform provides equivalent functionality

## UX Principles

- Fast perceived performance: show something useful as quickly as possible, especially on cold start (cached data + skeletons instead of blank screens).
- Clear fallbacks: if location is denied, immediately offer manual city entry; if network fails, show last known data with an easy retry.
- Minimal but expressive visuals: rich glassmorphism and gradients that support legibility and responsiveness, not distract from data.

## Implementation Roadmap (High Level)

1. Add and configure core dependencies: `react-native-wind`, `expo-location`, AsyncStorage, and optional animation/icon libraries.
2. Establish folder structure and global providers in the root layout.
3. Implement typed Open-Meteo client and weather models.
4. Implement location service, permission flows, and the `useCurrentLocation` hook.
5. Build caching and persistence layer for per-city weather data.
6. Implement `WeatherProvider` and multi-city management (add, remove, switch).
7. Implement condition mapping and connect it to icons/animations and theme logic.
8. Build the main dashboard screen with hero card, hourly strip, and 7-day outlook.
9. Add multi-city management UI and tie it into the dashboard.
10. Tune animations, glass effects, and list performance; test on lower-end devices.

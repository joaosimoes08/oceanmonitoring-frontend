# System Architecture & Design

> An academic abstraction of the Ocean Energy IoT Dashboard's high-level architecture, exploring the transition to local PostgreSQL, Clerk authentication integration, and rendering paradigms using Next.js 16.

## 1. Top-Level Architectural Paradigm

The system adopts a decoupled, server-first modern web architecture. It leverages the **React Server Components (RSC)** paradigm dictated by Next.js App Router (version 16), which significantly shifts the computational load of data aggregation, authentication checks, and database querying from the client browser to the server. This reduces client bundle sizes, making the application extremely performant even on low-bandwidth connections typical of remote monitoring stations.

## 2. Layered Architecture Breakdown

### 2.1. Presentation Layer (Client Components)
Strictly defined by the `"use client"` directive, this layer relies on browser-only WebGL and Canvas APIs. It handles the highly interactive graphical user interface metrics:
- **WebGL Rendering:** `Three.js` wrapped via `@react-three/fiber` manages the procedural physics of oceanic wave simulations and the rendering of 3D hybrid buoys.
- **Geospatial Mapping:** Controlled by `React Leaflet` mapping real-time drift coordinates.
- **Reactive State Persistence:** Local telemetry states (like battery flow variables in `EnergyDashboard.tsx`) are retained via synchronizing `useState` hooks with `localStorage`, guaranteeing seamless transitions between views without layout jitter.

### 2.2. Processing Layer (Server Actions)
Historically, single-page applications required heavy REST or GraphQL layers. This architecture replaces those with Next.js **Server Actions**.
- Located inside `app/actions/`, these are async functions that run exclusively on the Node.js runtime.
- They invoke raw SQL or ORM queries against the local PostgreSQL instance. 
- Actions like `getEnergyReadings()` or `updateBuoy()` are called directly by React forms or client `useEffect` loops, abstracting all API routing logic natively.

### 2.3. Authentication Subsystem (Clerk Integrations)
Replacing generic API keys and Supabase Auth, **Clerk** sits at the middleware edge and component tree roots. 
- The `app/layout.tsx` wraps the application in the `<ClerkProvider>`.
- The Next.js `middleware.ts` guards the entire dashboard against unauthorized requests before the server attempts to parse server actions or hit the local database, offering robust edge-protection.

### 2.4. Persistence Layer (Local PostgreSQL)
Migrating from a clouded Supabase design, the persistence architecture now relies entirely on a localized PostgreSQL engine. This aligns with academic and enterprise requirements for **strict data sovereignty**, zero network-request latency, and enhanced capabilities to handle millions of time-series metric insertions reliably via raw Postgres indexing and aggregation functions.

## 3. Data Flow Diagram 

1. **Client Interaction:** Operator navigates to `/energy` dashboard.
2. **Edge Verification:** Clerk middleware intercepts the incoming request; verifies the JWT cookie.
3. **Server Payload:** Page requests initial data via `getEnergyReadings` Server Action. Node.js backend connects directly over TCP loopback to the Local PostgreSQL.
4. **Hydration:** Raw JSON time-series arrays are streamed back and passed directly into the Recharts components and Three.js environmental props.
5. **Real-time Polling Loop:** The client-side `useEffect` sets an asynchronous polling loop via Server Actions every 60 seconds (or 10 seconds for critical drift alerts), updating the UI selectively without triggering full SSR DOM rebuilds.

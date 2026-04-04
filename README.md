# Ocean Energy IoT Dashboard

A modern, high-performance frontend application for monitoring ocean energy buoys, analyzing wave data, and tracking environmental metrics in real-time. This project serves as the user interface for an IoT-based ocean monitoring system, distinguishing itself with a "Deep Ocean" aesthetic and advanced data visualization.

## 🌊 Overview

The **Ocean Energy IoT Dashboard** provides a responsive and visually immersive interface to visualize data from deployed ocean buoys. It utilizes advanced modern web technologies to deliver real-time insights into system status, energy production, and environmental conditions (wind, tides, waves), all wrapped in a premium, glassmorphic UI.

## ✨ Key Features

### 📊 Advanced Data Analytics
-   **Real-Time Energy Monitoring**: Live tracking of total power production (kW) and individual unit performance across Piezoelectric and Electromagnetic harvesting systems.
-   **Wave Analysis**: Interactive charts visualizing wave height trends, periods, and historical comparisons.
-   **Sea State Visualization**: Dynamic Beaufort scale representation linking wind speed to sea conditions (Calm to Moderate Breeze).
-   **Tide Forecasting**: Integration with predictive models to show tide levels and sea level height relative to MSL.

### 🗺️ Fleet Management & Geospatial Intelligence
-   **Interactive Fleet Map**: Real-time geospatial view of all deployed units using **React Leaflet**.
-   **Drift Detection System**: Automated alerts for buoys drifting beyond their calculation thresholds (Euclidean distance monitoring).
-   **Unit Status**: Instant visibility of battery levels, signal strength, and operational status (Active/Inactive) via a sidebar overlay.

### 🎨 Immersive User Experience
-   **3D Ocean Visualization**: A stunning interactive 3D ocean scene powered by **Three.js** and **React Three Fiber** that visually represents current wave heights.
-   **Global Alert System**: Critical, Warning, and Info alerts with toast notifications for immediate awareness of system anomalies (e.g., Battery Critical, High Drift).
-   **Modern "Deep Ocean" UI**: A cohesive design system featuring:
    -   **Glassmorphism**: Translucent cards and overlays.
    -   **Responsive Layout**: Seamless experience across desktop and mobile devices.
    -   **Smooth Animations**: Fluid transitions powered by **Framer Motion**.

## 🛠 Tech Stack

### Frontend
-   **Framework**: [Next.js 16](https://nextjs.org/) (App Router, Server Actions)
-   **Language**: TypeScript
-   **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
-   **Components**: [Radix UI](https://www.radix-ui.com/) (Primitives), [Shadcn/ui](https://ui.shadcn.com/) (Patterns)
-   **Animations**: [Framer Motion](https://www.framer.com/motion/)
-   **Charts**: [Recharts](https://recharts.org/)
-   **Maps**: [React Leaflet](https://react-leaflet.js.org/)
-   **3D Graphics**: [Three.js](https://threejs.org/) & [React Three Fiber](https://docs.pmnd.rs/react-three-fiber)

### Data & Backend Integration
-   **Backend Service**: Requires a separate **Node.js** backend service for data aggregation and device management.
-   **Database**: [Supabase](https://supabase.com/) (PostgreSQL) for data persistence and real-time subscriptions.
-   **State Management**: React Server Components + Client Hooks.

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed:
-   [Node.js](https://nodejs.org/) (v20+ recommended)
-   [npm](https://www.npmjs.com/) or [pnpm](https://pnpm.io/)
-   A **Supabase** account and project.
-   Access to the running Node.js backend service.

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/oceanmonitoring-frontend.git
    cd oceanmonitoring-frontend
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    # or
    pnpm install
    ```

3.  **Configure Environment Variables:**
    Create a `.env.local` file in the root directory and add your Supabase credentials.
    
    ```bash
    NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
    NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
    ```
    
    > **Note**: Additional backend API URLs may need to be configured in your server actions or environment variables depending on your deployment.

4.  **Run the development server:**
    ```bash
    npm run dev
    # or
    pnpm dev
    ```

5.  **Open the application:**
    Visit [http://localhost:3002](http://localhost:3002) in your browser.

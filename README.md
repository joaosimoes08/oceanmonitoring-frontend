# Ocean Energy IoT Dashboard

> A high-performance, real-time frontend application for monitoring ocean energy buoys, analyzing wave data, and tracking environmental metrics. Built as part of a university dissertation on marine energy management systems.

[![Next.js version](https://img.shields.io/badge/Next.js-16.1.1-black)](https://nextjs.org/)
[![React version](https://img.shields.io/badge/React-19.2.0-blue)](https://react.dev/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

## Why This Exists

As marine renewable energy solutions become increasingly vital, the need for robust, real-time monitoring of hybrid harvesting systems (electromagnetic and piezoelectric) has grown. Existing telemetry dashboards often lack real-time geospatial tracking, immersive visual feedback, or granular metrics. This dissertation project bridges that gap by providing an interactive, glassmorphic UI integrated with a local PostgreSQL backend and robust Clerk authentication to visualize deep ocean analytics.

## Quick Start

```bash
# Clone the repository
git clone https://github.com/joaosimoes08/oceanmonitoring-frontend.git
cd oceanmonitoring-frontend

# Install dependencies
npm install

# Set up local PostgreSQL and Clerk in .env.local
cp .env.example .env.local

# Run the development server
npm run dev
```

The dashboard will be available at [http://localhost:3002](http://localhost:3002).

## 📚 Dissertation Knowledge Base

For comprehensive documentation covering system design, methodology, and technical API references, explore the extended knowledge base within the `/docs` directory:

1. **[Methodology & System Design](docs/methodology.md)**: Academic abstraction, component breakdown, and why specific technology stacks were chosen for the dissertation.
2. **[Architecture Overview](docs/architecture.md)**: In-depth analysis of the Next.js App Router, React Server Components, and 3D visualization layers.
3. **[Database Schema & Integration](docs/database.md)**: Details on the local PostgreSQL time-series schema that replaces legacy cloud instances, handling buoys, waves, and alerts.
4. **[Authentication Guide](docs/authentication.md)**: Explains the Clerk implementation for securing routes and managing user sessions.
5. **[Getting Started Guide](docs/getting-started.md)**: Step-by-step local environment setup, including local DB and Clerk keys provisioning.

## Key Features

1. **Hybrid Energy Monitoring**: Live tracking of electromagnetic and piezoelectric harvesting efficiency.
2. **Interactive 3D Visualization**: Real-time rendering of ocean wave states using Three.js and React Three Fiber.
3. **Geospatial Intelligence**: Leaflet-powered fleet mapping with real-time drift anomaly detection.
4. **Secure Access Control**: Enterprise-grade authentication flows using Clerk, ensuring strict RBAC for operators vs administrators.
5. **Local Data Sovereignty**: Operates entirely on a localized PostgreSQL database for zero-latency time-series analysis and strict data control.

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Directory)
- **Language**: TypeScript
- **Authentication**: [Clerk](https://clerk.com/)
- **Database**: PostgreSQL (Local Instance)
- **Styling & UI**: Tailwind CSS v4, Radix UI, Framer Motion
- **Data Visualization**: Recharts, React Leaflet (D3-Geo support)
- **3D Engine**: Three.js, React Three Fiber, React Drei

## Contributing

This is a dissertation repository and relies heavily on accurate scientific modeling. For major architectural changes, please open an Issue to discuss before submitting a Pull Request.

## License

MIT © [Joao Simoes](https://github.com/joaosimoes08)

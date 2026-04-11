# PostgreSQL Local Database Infrastructure

> The modernized time-series relational schema localized on bare-metal PostgreSQL. 

The Ocean Monitoring System's backend logic has transitioned from distributed edge architectures (Supabase) to a purely local PostgreSQL cluster. This guarantees zero-latency internal API calls via Next.js Server actions and secures total data sovereignty.

## Schema Overview

### `buoys` Entity (Geospatial & Hardware Identification)
- `id` (UUID Primary Key): Identifier mapping to the physical asset's IoT hardware MAC address or ID.
- `name` / `description`: Operator-facing classification.
- `ref_latitude` / `ref_longitude`: Base reference point.
- `max_drift`: Tolerance bounding box.
- `status`: Finite state machine representing health (`active`, `inactive`, `maintenance`).

### Time-Series Vectors

#### `energy_readings` 
Stores massive amounts of 60-second polling arrays.
- `buoy_id` (Foreign Key).
- `electromagnetic_power` (double precision): Generated kW via magnetic oscillation induction.
- `piezoelectric_power` (double precision): Generated kW via ceramic plate crystal compression.
- `battery_level` & `consumption`: State of Charge mapping versus active load draw.
- *Performance Indexing*: Includes a secondary BTREE index acting on `recorded_at desc` to rapidly scan the latest temporal reading.

#### `wave_data` & `tides`
Simulates oceanic environment metadata.
- **Wave characteristics**: Handled as scalar `significant_wave_height` and `wave_period`. 
- **Tide mechanics**: Absolute `height` to mean sea level constraint.

### Event Action Matrices

#### `alerts` & `alert_rules`
- `alert_rules`: Hardcoded configuration constraints built to intercept the ingestion pipeline. E.g., intercepting the polling loop if Euclidean Distance calculation (`ref_lat/long` against actual polled `current_lat/long`) exceeds `max_drift`.
- `alerts`: An immutable audit log tying severity and state to the dashboard notification framework.

## Interaction Flow (Local)
Instead of communicating via an external SDK like `@supabase/supabase-js`, the Server Actions within `app/actions` connect to the PostgreSQL instance directly over localhost TCP (often port `5432`). Security is maintained without row-level security (RLS) tokens because the entire runtime is secured inside the internal server firewall. Database pools should be aggressively managed given the high velocity of incoming telemetry.

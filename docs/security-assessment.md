# Security Assessment Report: Ocean Energy IoT Dashboard

**Author**: Security Engineer & Technical Writer
**Date**: April 11, 2026
**Target**: Next.js Frontend (Server Actions, UI, Authentication layer)

## 📌 Executive Summary

While the application utilizes an edge middleware (Clerk) to protect client routes, there is a **Critical** vulnerability in the Server Actions architecture. The Next.js backend proxy essentially acts as a "Confused Deputy", blindly executing database mutations on behalf of unauthenticated or unauthorized users who bypass the UI and make HTTP `POST` requests directly to Server Action endpoints.

This document outlines the findings, explains the blast radius, and provides copy-paste-ready secure code remediations.

---

## 🚨 Vulnerability Findings

### 1. [CRITICAL] Broken Access Control in Server Actions
**Location**: `app/actions/createBuoy.ts`, `app/actions/updateBuoy.ts` (and potentially others).

**Description**:
The Server Actions are marked with `"use server"`, meaning they expose hidden HTTP POST endpoints. Currently, these files do not verify the user's session. They assume that if the function is called, it must be from an authenticated user traversing the UI. An attacker can use `cURL` or Postman to directly invoke these Next.js backend routes, creating or modifying buoys without logging in.

**Blast Radius**: An unauthenticated attacker can manipulate critical IoT physical mappings (`ref_latitude`, `status`), potentially sabotaging operations.

### 2. [HIGH] Missing Runtime Input Validation
**Location**: Server Actions accepting `interface BuoyInput`

**Description**:
TypeScript `interfaces` only exist at compile time. At runtime, the server receives raw JSON. Without a runtime parser (like Zod or Yup), an attacker could submit unexpected types, malicious strings (XSS payloads), or massively bloated payloads (Denial of Service) which are then blindly forwarded to the backend API.

### 3. [HIGH] Confused Deputy / Backend Privilege Escalation
**Location**: Global `.env` token usage (`API_BEARER_TOKEN`)

**Description**:
The Server Actions use a hardcoded global token to talk to the actual backend (`process.env.API_BEARER_TOKEN`). This grants the Next.js server total admin rights. Because the Next.js Server Action lacks its own user-validation check, it acts as a "confused deputy", blindly using its admin token to fulfill unauthorized user requests.

---

## 🛠️ Remediation & Secure Code Implementation

Below is the concrete implementation guide to fix these flaws using **Clerk** (for Auth) and **Zod** (for runtime validation).

### Step 1: Install Zod
```bash
npm install zod
```

### Step 2: Secure Your Server Actions

Rewrite your `createBuoy.ts` and `updateBuoy.ts` files to securely validate the session *before* trusting the payload.

```typescript
"use server";

import { revalidateTag } from "next/cache";
import { auth } from "@clerk/nextjs/server";
import { z } from "zod";
import { logAction } from "./logAction";

// 1. Define a strict runtime schema
const BuoySchema = z.object({
  name: z.string().min(2).max(50),
  description: z.string().max(255).nullable().optional(),
  ref_latitude: z.number().min(-90).max(90),
  ref_longitude: z.number().min(-180).max(180),
  max_drift: z.number().min(0).max(1000),
  is_active: z.boolean().optional(),
  status: z.enum(["active", "inactive", "maintenance"]),
});

export async function createBuoy(rawInput: unknown) {
    // 2. Immediate Authentication Check (No execution without auth)
    const { userId } = auth();
    if (!userId) {
        throw new Error("Unauthorized: You must be logged in to perform this action.");
    }
    
    // Optional: RBAC check if using Clerk metadata
    // if (sessionClaims?.metadata?.role !== 'admin') throw new Error("Forbidden");

    // 3. Runtime Input Validation
    const parsedData = BuoySchema.safeParse(rawInput);
    if (!parsedData.success) {
        console.error("Validation failed:", parsedData.error.flatten());
        return { success: false, error: "Invalid data submitted." };
    }
    
    const buoy = parsedData.data;
    const backendUrl = process.env.BACKEND_API_URL;
    const bearerToken = process.env.API_BEARER_TOKEN;

    try {
        const response = await fetch(`${backendUrl}/buoys`, {
            method: "POST",
            headers: {
                "Authorization": `Bearer ${bearerToken}`,
                "Content-Type": "application/json",
            },
            // Safely pass the validated and scrubbed data, nothing else
            body: JSON.stringify({ ...buoy, created_by: userId }), 
        });

        if (!response.ok) {
            throw new Error(`Backend API error: ${response.status}`);
        }

        const data = await response.json();
        revalidateTag('buoys');

        await logAction({
            type: "USER_ACTION",
            source: "BuoyManagement",
            message: `Buoy ${buoy.name} created successfully by User:${userId}.`
        });

        return { success: true, data };
    } catch (error) {
        console.error("Server Action createBuoy error:", error);
        return { success: false, error: "Failed to create buoy" };
    }
}
```

### 🎯 Key Takeaways for the Technical Writer
When updating the Developer Documentation based on these fixes:
- Ensure the **Authentication Guide** explicitly mentions that securing Next.js UI (`middleware.ts`) is only half the battle. Server Actions must independently verify `auth()` on every invocation.
- Define **Zod schemas** as the single source of truth for both TypeScript types and frontend form validation to ensure consistency.

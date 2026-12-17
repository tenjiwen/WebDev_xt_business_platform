# XT Sterkspruit — Centralized Local Business Directory

A full-stack local business discovery and promotional platform serving the community of **Sterkspruit** in the Eastern Cape, South Africa (and surrounding communities).

**Live Website:** [https://xtsterk.co.za](https://xtsterk.co.za)  
**Tagline:** *Discover Local. Support Local. Grow Together.*

---

## Table of Contents
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Brand & Sterkspruit Heritage](#brand--sterkspruit-heritage)
- [Running Locally](#running-locally)

---

## Key Features
- **Live Business Directory:** Dynamically fetches and renders verified (`status = 'approved'`) local businesses from Supabase with instant keyword search, category filtering, and direct `wa.me` WhatsApp contact links.
- **Validated Registration Modal:**
  - Enforces mandatory fields with real-time visual feedback (red/green field borders) and a live **250-character countdown** on business descriptions.
  - Supports separate **Phone (Calls)** and **`+27` South African WhatsApp** inputs with a *"Same as Phone"* auto-sync option.
  - Includes an **Application Preview** step with *Confirm & Submit* and *Cancel & Clear* controls.
- **Cloud Database & Automated Alerts:**
  - Stores submissions securely in **Supabase** (`business_applications` table protected by Row Level Security).
  - Dispatches automatic background email notifications to the platform administrator via a **Supabase Edge Function** (`notify-new-business`), Database Webhook, and **Resend**.
  - Displays a custom **uKhahlamba Gold & iGqili Silver** animated heritage confirmation banner with a 1-click *Send Copy via WhatsApp* option.

---

## Technology Stack
- **Frontend:** HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Database & Backend:** Supabase (PostgreSQL, Row Level Security, Deno Edge Functions, Database Webhooks)
- **Email Notifications:** Resend API
- **Hosting & Analytics:** GitHub Pages (`www.xtsterk.co.za` via GoDaddy DNS) & Google Analytics 4 (GA4)

---

## Project Structure
```text
WebDev_xt_business_platform/
│
├── README.md        # Project overview, features, and setup documentation
├── index.html       # Main page structure, directory UI, registration modal, and heritage SVG stage
├── style.css        # XT brand palette, responsive layout, validation states, and banner keyframes
├── script.js        # Form validation, +27 phone formatting, preview workflow, and Supabase integration
├── config.js        # Public site contact details and Supabase project configuration
├── CNAME            # Custom domain configuration (www.xtsterk.co.za) for GitHub Pages
├── assets/          # Approved XT logo artwork and visual assets
└── docs/            # Business Concept, Brand Guidelines, and AI Prompting documentation
```

---

## Brand & Sterkspruit Heritage
Inspired by Sterkspruit’s natural landmarks—**iGqili** (the Orange River) in Silver (`#C0C0C0`) and **uKhahlamba** (the Drakensberg mountains) in Metallic Gold (`#D4A017`)—and the prehistoric sauropodomorph fossil discoveries near **Qhemerha**, XT pairs XT Black (`#080808`) and Deep Charcoal (`#202020`) backgrounds with metallic gold and silver accents alongside the official XT logo.

---

## Running Locally
1. Keep `index.html`, `style.css`, `script.js`, and `config.js` in the same folder.
2. Open the folder in **VS Code** and launch with **Live Server** (`Go Live`) to preview locally with auto-refresh.

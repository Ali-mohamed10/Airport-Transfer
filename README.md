# Egypt Airport Transfers — Booking & Fleet Management Platform

A production-ready, full-stack airport transfer booking platform built with **React 19**, **Vite 7**, **Tailwind CSS v4**, **Firebase**, and **Google Maps & Places API**. Designed for high Lighthouse performance, SEO discoverability across 14 Egyptian airports, and seamless real-time fleet & pricing management via an integrated Admin CMS.

🌐 **Live Demo:** [egyptairporttransfers.com](https://egyptairporttransfers.com)

---

## Key Features

- **Dynamic Distance-Based Pricing Engine**
  - Calculates real-time trip fares using `baseFare + (distanceKm × pricePerKm)` with configurable governorate tiers, return-trip discounts, and extra waiting/luggage options.
- **Interactive Route & Location Experience**
  - Google Places autocomplete biased by governorate + interactive route map (`@react-google-maps/api`) showing distance and estimated travel duration.
- **Data-Driven SEO Airport Landing Pages**
  - 14 dedicated airport transfer pages (Cairo, Hurghada, Luxor, Sharm El Sheikh, Borg El Arab, Sphinx, Marsa Alam, and more) powered by a single reusable template (`AirportTransferTemplate`) and structured `JSON-LD` (`TransportationService`, `FAQPage`, `BreadcrumbList`).
- **Admin CMS & Role-Based Access Control**
  - Real-time Firestore dashboard for managing bookings, vehicle fleet availability, pricing tiers, promotional offers, Meet & Greet services, and dynamic site sections.
- **Authentication, Notifications & Payments**
  - Firebase Authentication (Email/Password + Google OAuth + Email Verification), automated booking confirmations via EmailJS, and configurable payment gateway checkout flow.
- **Performance-First Architecture**
  - Route-level code splitting (`React.lazy` + `Suspense`), manual Vite vendor chunking, Firestore client-side persistence, image compression (`browser-image-compression`), and pure CSS transitions/animations (zero heavy JS animation runtime).

---

## Tech Stack

| Category | Technologies |
| --- | --- |
| **Frontend** | React 19, Vite 7, React Router v7, Tailwind CSS v4 |
| **Backend / BaaS** | Firebase (Firestore, Authentication), Vercel Payment API |
| **Maps & Geo** | `@react-google-maps/api`, Google Places API |
| **Notifications & Utilities** | `@emailjs/browser`, `date-fns`, `react-helmet-async`, `react-qr-code`, `browser-image-compression` |
| **Code Quality** | ESLint 9 (Flat Config), React Hooks & React Refresh plugins |

---

## Project Architecture

```text
├── scripts/
│   └── firebase/           # Node.js CLI utilities for Firestore backup & restore
├── src/
│   ├── assets/             # Optimized WebP/SVG images & static media
│   ├── components/
│   │   ├── admin/          # Admin dashboard modals & management panels
│   │   ├── auth/           # Protected route guards
│   │   ├── Booking/        # Trip & offer booking forms, vehicle results
│   │   ├── common/         # Reusable UI primitives (ScrollToTop, SectionFallback)
│   │   ├── location/       # Google Places location inputs
│   │   ├── map/            # Interactive Google RouteMap
│   │   ├── seo/            # Dynamic meta tags & JSON-LD structured data
│   │   └── templates/      # Reusable page templates (AirportTransferTemplate)
│   ├── config/             # Firebase client initialization & lazy loaders
│   ├── context/            # AuthContext & FirestoreContext providers
│   ├── data/               # Structured airport SEO & FAQ datasets
│   ├── hooks/              # Custom React hooks (useSEO, useAutoSaveBooking, etc.)
│   ├── layouts/            # Shared page layout (Navbar, Footer, WhatsApp CTA)
│   ├── pages/              # Route-level pages (Home, Checkout, Profile, Admin, etc.)
│   ├── routes/             # Centralized lazy-loaded AppRoutes
│   ├── sections/           # Landing page sections (Hero, Vehicles, FAQ, Reviews)
│   ├── services/           # Modular Firestore service layer
│   └── utils/              # Pricing engine, date/phone validation, caching, EmailJS
├── .env.example            # Environment variables template
├── firestore.rules         # Firestore security rules
└── vite.config.js          # Manual vendor chunking & dev proxy config
```

---

## Getting Started

### 1. Clone the repository
```bash
git clone https://github.com/Ali-mohamed10/Airport-Transfer.git
cd Airport-Transfer
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure environment variables
Copy `.env.example` to `.env` and fill in your own API keys:
```bash
cp .env.example .env
```

> **Security Note:** `.env` and `serviceAccountKey.json` are excluded via `.gitignore` and must never be committed to version control.

### 4. Run locally
```bash
npm run dev
```

### 5. Lint & Production Build
```bash
npm run lint
npm run build
```

---

## Author

**Ali Mohamed**  
GitHub: [@Ali-mohamed10](https://github.com/Ali-mohamed10)

---

## License

This project is licensed under the **ISC License**.

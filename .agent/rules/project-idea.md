---
trigger: always_on
---

# 🚖 Airport Transfer Booking Website — Technical Specification (Updated with Firebase)

## 📌 Tech Stack

- React.js
- TailwindCSS v4+
- Framer Motion
- React Router
- React Icons
- Google Maps JavaScript API + Places API
- **Firebase**
  - Firestore Database
  - Firebase Auth (Admin login)
- EmailJS — Confirmation emails
- Payment Gateway — (Stripe / Paymob / Kashier — configurable)
- SMS Provider — TBD

---

# 🔥 Firebase Integration

## ✅ Firebase Services Used

### Firestore
Used for:

- Store bookings
- Store vehicle types
- Store pricing config
- Store business rules
- Store admin settings
- Store luggage limits
- Store wait times
- Store soft services flags

### Firebase Auth

Used for:

- Admin dashboard login only
- Protected routes for admin panel

---

# 🧮 Pricing System (Dynamic — Admin Controlled)

## Admin can control:

Per vehicle type:

- Price per KM
- Base fare
- Included luggage count
- Max passengers
- Max wait time
- Soft drink included toggle
- Refund hours limit
- Active / inactive vehicle

## Firestore Collection Example

vehicleTypes/
sedan
suv
van


Document structure:

```json
{
  "name": "SUV",
  "pricePerKm": 2.4,
  "baseFare": 15,
  "maxPassengers": 6,
  "maxLuggage": 4,
  "maxWaitMinutes": 45,
  "softDrink": true,
  "refundHours": 6,
  "imageBase64": "data:image/webp;base64,...",
  "active": true
}
🖼 Vehicle Images (Important Rule)
✅ Image Storage Method
Images are uploaded from Admin Panel

Stored as Base64 string

Saved directly inside Firestore document

NOT using Firebase Storage

Why
Faster setup

No storage bucket config

Easy admin upload

Direct binding to UI

Notes
Convert image to WebP before encoding

Limit size (< 300KB recommended)

Compress before Base64 conversion

🧾 Booking Storage (Firestore)
bookings collection
Each booking record includes:

{
  "bookingId": "APT-20260211-84K2",
  "customerName": "",
  "email": "",
  "phone": "",

  "fromAddress": "",
  "toAddress": "",

  "fromLat": 0,
  "fromLng": 0,
  "toLat": 0,
  "toLng": 0,

  "distanceKm": 32.5,
  "durationMinutes": 41,

  "vehicleType": "SUV",

  "priceTotal": 88,
  "pricePerKm": 2.4,
  "baseFare": 15,

  "passengers": 3,
  "luggage": 2,

  "pickupDateTime": "",
  "returnDateTime": null,

  "paymentStatus": "paid",
  "paymentGateway": "stripe",

  "createdAt": "timestamp"
}
🧑‍💼 Admin Dashboard
Protected Route
/admin
Requires Firebase Auth login.

Admin Features
🚘 Vehicle Manager
Add vehicle type

Edit pricing

Set price per KM

Set luggage count

Set passenger max

Set wait time

Toggle services

Upload Base64 image

Activate / deactivate vehicle

💰 Pricing Controls
Dynamic calculation formula:

price = baseFare + (distanceKm × pricePerKm)
Controlled fully from dashboard — no code change required.

🧾 Booking Viewer
Admin can:

View all bookings

Filter by date

Filter by vehicle

Search by booking ID

View trip details

Export later (optional)

🧱 Component Rules (Still Required)
Reusable components only

No duplicated UI blocks

Use props + children

Shared UI components folder

🎨 Tailwind Rules
Use ONLY CSS variables defined in index.css

Examples:

bg-background1
bg-surface1
text-foreground1
border-border1
Supports Light / Dark mode automatically.

🎞 Motion Rules
Use Framer Motion for:

Section reveal

Vehicle cards

Map result reveal

Page transitions

Hover states

Keep animations lightweight.

🗺 Map System
After Search
Display:

Route polyline

Distance KM

Duration

From/To markers

Used APIs:

Places Autocomplete

Directions API

Distance Matrix API

⚡ Performance Rules
Lazy load admin panel

Lazy load maps bundle

Debounce autocomplete

Compress Base64 images

Memo vehicle cards

Code split routes

🔍 SEO Rules
Unique meta per page

Structured data (TransportationService)

Semantic HTML

Mobile-first

Optimized images

Fast LCP

♿ Accessibility
Labels for inputs

Keyboard support

Focus states

ARIA roles where needed

🔐 Security Rules
Firestore Rules
bookings: write from client allowed only after payment flag

vehicleTypes: read public — write admin only

admin configs: admin only
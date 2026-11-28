---
trigger: always_on
---

🚖 Airport Transfer Booking Website — Technical Specification (Updated with Firebase & Performance Optimization)

📌 Tech Stack

React.js
TailwindCSS v4+
CSS Animations (instead of Framer Motion for better performance)
React Router
React Icons
Google Maps JavaScript API + Places API
Firebase
Firestore Database
Firebase Auth (Admin login)
EmailJS — Confirmation emails
Payment Gateway — (Stripe / Paymob / Kashier — configurable)
SMS Provider — TBD

---

🔥 Performance Update (IMPORTANT)

❌ Framer Motion REMOVED
✅ Replaced with TailwindCSS + pure CSS animations

Reason:

* Better performance on mobile devices
* Less bundle size
* No runtime animation overhead
* Smoother scrolling and rendering
* Avoid layout shifts and JS animation blocking

---

🎞 Motion Rules (Updated)

Use ONLY:

* TailwindCSS transitions
* CSS keyframes
* transform / opacity animations

Examples:

hover:scale-105
transition-all duration-300
animate-fade-in
translate-y / opacity

Avoid:

❌ Framer Motion
❌ Heavy JS-based animations

---

⚙️ Lighthouse Targets (90+)

Target Scores:

Performance ≥ 90
Best Practices ≥ 90
SEO ≥ 90
Accessibility ≥ 90

---

🚀 Performance Rules (Lighthouse)

* Use lazy loading for images and routes
* Minimize JavaScript bundle size
* Avoid unused CSS & JS
* Use optimized images (WebP + compressed Base64)
* Use transform & opacity فقط في animations
* Reduce CLS (layout shift)
* Avoid blocking resources
* Use code splitting
* Optimize LCP (largest contentful paint)

---

🛡 Best Practices

* Use HTTPS only
* Avoid deprecated APIs
* Handle errors properly
* Secure API keys (env variables)
* Use proper image aspect ratios
* Avoid console errors

---

🔍 SEO Optimization

* Unique meta title & description لكل صفحة
* استخدام semantic HTML (header, section, article)
* Structured Data (TransportationService JSON-LD)
* تحسين سرعة الصفحة
* تحسين الروابط (clean URLs)
* Mobile-first design

---

♿ Accessibility (A11y)

* All inputs must have labels
* Keyboard navigation supported
* Visible focus states
* Proper color contrast
* ARIA roles where needed
* Buttons and links واضحة ومفهومة

---

🔥 Firebase Integration

✅ Firestore → تخزين البيانات
✅ Firebase Auth → تسجيل دخول الأدمن فقط

---

🧮 Pricing System (Dynamic — Admin Controlled)

price = baseFare + (distanceKm × pricePerKm)

---

⚡ Core Performance Principles

* No unnecessary re-renders
* Use React.memo
* Use useCallback / useMemo بحكمة
* Cache Firestore data
* Debounce API calls

---

🔐 Security Rules

Firestore:

bookings → write after payment only
vehicleTypes → read public / write admin only
admin configs → admin only

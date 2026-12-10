# VedaOne product requirements

Tagline: Tradition without borders.

## Vision

VedaOne connects Hindu families living abroad with Indian religious traditions: a localized Panchang, festivals, auspicious timings, verified priests, Muhurta consultations, astrology consultations, and religious appointment bookings.

Primary launch market: United States.

Later markets: United Kingdom, Canada, Australia, Singapore, and worldwide.

Initial community: Telugu-speaking families. The product must be able to grow to other Hindu traditions and regional languages without a rewrite.

Primary platform: iOS. The Expo application must remain able to ship on Android later.

## Experience principles

- Light, warm, and premium. The visual system is Sacred Ivory, documented in [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).
- Culturally specific without clutter, generic dashboard styling, or a dark purple theme.
- Honest about what is live. The product must never invent Panchang, festival timings, Muhurta recommendations, payment confirmations, or priest verification status.
- Development preview data stays labeled and isolated from any future production data.

## Customer scope

These modules are the product, not the current build. Implementation order is in [ROADMAP.md](ROADMAP.md).

- Guest browsing
- Authentication
- Personalized onboarding
- Country and city selection
- Language preferences
- Religious tradition preferences
- Global Panchang
- Local festival calendar
- Muhurta consultation
- Verified priest marketplace
- Astrology consultations
- Online religious appointments
- Offline religious appointments
- International payments
- Booking history
- Family profiles
- Favorites
- Notifications
- Help and support
- Settings
- Account deletion

## Priest scope

- Registration and verification
- Professional profile
- Services and pricing
- Availability management
- Appointment requests
- Booking confirmations
- Earnings
- Payouts
- Reviews
- Notifications

## Admin scope

- Customer management
- Priest approval
- Booking management
- Payments and refunds
- Commission management
- Festival theme management
- Religious content management
- Notification management
- Support and disputes
- Analytics
- Audit logs

## Preview behavior in this phase

- Onboarding completion, city, language, tradition, notification preferences, and an optional Muhurta note are stored locally for a guest.
- Supported cities are Dallas, New York, London, Toronto, Sydney, and Hyderabad. Each city has a hand-maintained IANA timezone. This is not global coverage.
- Location is chosen manually. The app does not request GPS or birth information.
- Languages are English and Telugu. Telugu copy needs a native editorial review before release.
- Panchang, festivals, verified priests, bookings, payments, and push delivery are not connected. Screens say so.
- Notification switches are device preferences only. They are not a push service.

## Non-goals for the current phase

Real payments, external authentication, live Panchang, production booking, a production database, and App Store submission.

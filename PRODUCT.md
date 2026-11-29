# Product

<!-- impeccable:product-schema 1 -->

> Note: The user is not present for this session (autopilot mode). The interview round was
> substituted with the user's explicit design brief; every fact below is either read from the
> repository or taken verbatim from that brief. Inferred items are marked "inferred".

## Platform

web

## Users
Tomoki Ota's readers: friends, fellow travelers, and photographers who follow his trips (Japan-first, Japanese-language primary with an English mirror). They arrive to look at photographs, read travel and photo blogs, and follow where in the world he has been. Some visitors contact him or subscribe to a paid membership (¥500/month) that unlocks full travel notes.

## Product Purpose
The personal official website of Tomoki Ota, traveler and photographer (tomokiota.com). It publishes photo galleries (2024/2025/2026 collections with favorites), travel blogs with bookmarks and a paid full version, a travel-post archive, a world map of visited countries (amCharts), a photo-shoot availability calendar (FullCalendar), and a contact form (Turnstile-protected). Success: visitors look at the photos, read the stories, and return to follow new trips.

## Positioning
A traveler-photographer's own log — first-person photography and field notes tied to real places on a world map, not a stock-portfolio template. The map, the galleries, and the diaries are one continuous record of the same travels.

## Operating Context
- Reading happens on the go (mobile-heavy) and at a desk (desktop galleries).
- Photos are hosted on CloudFront (`d9h1q21gc2t6n.cloudfront.net`), content in MDX under `src/_galleries` and `src/_posts`.
- Bilingual ja/en mirrors; Japanese is primary.
- Personal, non-commercial tone: first person, quiet, observational. (inferred from existing copy)

## Capabilities and Constraints
- Next.js 16 App Router + React 19 + Tailwind v4 + pnpm + Biome; gsap 3.15.1 is the only animation dependency added.
- Existing routes, business logic, and features must be preserved: gallery favorites (localStorage `tomokiota.gallery.favorites`), column controls (`tomokiota.gallery.columns.*`), blog bookmarks (`tomokiota.blog.bookmarks`), paid-content gating (Stripe membership), Turnstile contact form, amCharts world map, FullCalendar availability calendar, per-image object-position IDs, zoom behavior.
- Only existing fonts may be used: Geist / GeistMono, Zen Antique Soft (display), Zen Kaku Gothic New (body), RockSalt (wordmark).
- User's explicit direction for this redesign: Design = Experimental, Interactions = All, Expression = Extreme; Awwwards-level creative web experience.

## Brand Commitments
- Name: Tomoki Ota; wordmark set in RockSalt (used only for wordmark and top title).
- Tagline from metadata: "The Official Website of Tomoki Ota, Traveler and Photographer."
- Instagram: @tomomon1227.

## Evidence on Hand
- Real photo library on CloudFront (travel/photography collections).
- Real MDX travel posts and gallery captions in ja/en under `src/_galleries`, `src/_posts`.
- Real world-map visit data under `public/json/geodata`.
- No testimonials, press, or commercial claims exist — none may be fabricated.

## Product Principles
1. The photograph leads; the interface recedes.
2. One continuous record: map, gallery, and diary are the same journey seen from three sides.
3. Motion serves the wandering eye — it should feel like travel, never like a UI demo.
4. Bilingual by structure, Japanese by heart.

## Accessibility & Inclusion
- prefers-reduced-motion respected; keyboard navigation preserved; WebGL fallbacks; readable contrast in both color schemes.

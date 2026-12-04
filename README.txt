cloudy.uk® — Hand-Coded Studio Website (v9)
===========================================

Structure:
  ├── index.html       (Homepage: interactive 3D aura browser mockup, live London clock, full website previews)
  ├── work.html        (Filterable portfolio with 12 bespoke mini-website cards, shareable ?project= URLs, Prev/Next modal nav & before/after slider)
  ├── pricing.html     ($10 / $25 / $35 tiers + USD/GBP/EUR currency toggle + interactive quote configurator)
  ├── process.html     (4-step workflow + topic-filterable & searchable FAQ accordion)
  ├── order.html       (Conversational project brief intake with ?pkg= URL prefill, localStorage draft auto-save, dynamic London availability & Discord/email routing)
  ├── 404.html         (Branded fallback error page)
  ├── sitemap.xml      (XML sitemap for search engines)
  ├── robots.txt       (Crawler directives + sitemap pointer)
  ├── favicon.svg      (Standalone vector brand favicon + inline fallback across all pages)
  ├── tailwind.css     (Pre-compiled static Tailwind utility stylesheet — zero runtime CDN overhead)
  ├── styles.css       (Editorial dark custom rules, film grain, marquee & reduced motion)
  ├── script.js        (Centralized STUDIO_CONFIG, interactive aura preview, portfolio & modal router, currency switcher, FAQ filter & chat intake)
  ├── og-preview.png   (1200x630 Discord & Open Graph social embed banner)
  └── README.txt

Deployment Notes:
  - Upload all files together to your live domain (https://www.cloudy-web.uk/).
  - Edit `STUDIO_CONFIG` at the top of `script.js` to update weekly slot availability, London active hours, or currency conversion rates.
  - v9 Fix: Added safe sessionStorage wrappers, readyState boot fallback, and CSS preloader failsafe so the intro screen never freezes at 000%.

cloudy.uk® — Hand-Coded Studio Website (v7)
===========================================

Structure:
  ├── index.html       (Homepage: prominent Order now CTA, 3D browser hero, live clock, full website previews)
  ├── work.html        (Filterable portfolio with 12 bespoke mini-website cards, Desktop/Mobile live switcher & before/after slider)
  ├── pricing.html     ($10 / $25 / $35 tiers + interactive quote configurator)
  ├── process.html     (4-step workflow + searchable FAQ accordion)
  ├── order.html       (Conversational project brief intake with Back/Edit & direct Discord link)
  ├── favicon.svg      (Standalone vector brand favicon + inline fallback across all pages)
  ├── tailwind.css     (Pre-compiled static Tailwind utility stylesheet — zero runtime CDN overhead)
  ├── styles.css       (Editorial dark custom rules, film grain, marquee & reduced motion)
  ├── script.js        (Centralized STUDIO_CONFIG, bespoke project UI previews, calculator & chat logic)
  ├── og-preview.png   (1200x630 Discord & Open Graph social embed banner)
  └── README.txt

Deployment Notes:
  - Upload all files together to your live domain (https://www.cloudy-web.uk/).
  - Edit `STUDIO_CONFIG` at the top of `script.js` to update weekly slot availability across all pages.

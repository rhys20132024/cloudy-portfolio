cloudy.uk® — Hand-Coded Studio Website (v6)
===========================================

Structure:
  ├── index.html       (Homepage: hero 3D browser preview, live clock, selected work, capabilities)
  ├── work.html        (Filterable portfolio with realistic site previews, Desktop/Mobile live switcher & before/after slider)
  ├── pricing.html     ($10 / $25 / $35 tiers + interactive quote configurator)
  ├── process.html     (4-step workflow + searchable FAQ accordion)
  ├── order.html       (Conversational project brief intake with Back/Edit & direct Discord link)
  ├── tailwind.css     (Pre-compiled static Tailwind utility stylesheet — zero runtime CDN overhead)
  ├── styles.css       (Editorial dark custom rules, film grain, marquee & reduced motion)
  ├── script.js        (Centralized STUDIO_CONFIG, interactive previews, calculator & chat logic)
  ├── og-preview.png   (1200x630 Discord & Open Graph social embed banner)
  └── README.txt

Deployment Notes:
  - Upload all files together to your live domain (https://www.cloudy-web.uk/).
  - Note: Once deployed, test with https://www.cloudy-web.uk/?v=2 in Discord to bypass Discord's previous embed cache.
  - Edit `STUDIO_CONFIG` at the top of `script.js` to update weekly slot availability across all pages.

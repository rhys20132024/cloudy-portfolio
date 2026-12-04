cloudy.uk® — Hand-Coded Studio Website (v5)
===========================================

Structure:
  ├── index.html       (Homepage: hero, live clock, manifesto, work preview, capabilities)
  ├── work.html        (Filterable portfolio with interactive Desktop/Mobile live demos + before/after slider)
  ├── pricing.html     ($10 / $25 / $35 tiers + interactive quote configurator)
  ├── process.html     (4-step workflow + searchable FAQ accordion)
  ├── order.html       (Conversational project brief intake with Back/Edit & direct Discord link)
  ├── tailwind.css     (Pre-compiled static Tailwind utility stylesheet — zero runtime CDN overhead)
  ├── styles.css       (Editorial dark custom rules, film grain, marquee & reduced motion)
  ├── script.js        (Centralized STUDIO_CONFIG, interactive previews, calculator & chat logic)
  ├── og-preview.png   (1200x630 Discord & Open Graph social embed banner)
  └── README.txt

Deployment Notes:
  - Upload all files together to any static host (Cloudflare Pages, Vercel, Netlify, GitHub Pages).
  - Update `https://cloudy.uk/` in the <head> Open Graph tags if deploying to a different domain.
  - Edit `STUDIO_CONFIG` at the top of `script.js` to update weekly slot availability across all pages.

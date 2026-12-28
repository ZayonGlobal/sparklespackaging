# Sparkles Packaging

A static, responsive packaging website with six HTML pages, one shared CSS design system and one shared script.

- Homepage: product highlights, sourcing pathways, industries, production videos.
- Products: 16 categories with searchable and filterable catalogue.
- Services, materials, consultation and contact: all existing business information and WhatsApp enquiry routes.
- No build step or external fonts. Original media retained; optimized WebP copies used for the largest images.

Run locally with `python3 -m http.server 8080`. Deploy the repository root as a static site on Vercel (Framework Preset: Other).

## SEO and production video

- All six canonical pages have unique title/description tags, social sharing metadata and crawlable links.
- `robots.txt` announces `sitemap.xml`, which includes site pages and relevant image URLs.
- JSON-LD describes Sparkles Packaging, the product catalogue, services, contact locations and breadcrumbs using the information already shown on the site.
- The homepage background video and two production clips autoplay muted, loop and load when visible. A pause/play button and reduced-motion support are included.
- The production canonical host is `https://sparklespackaging.vercel.app`. If the domain changes, update canonical tags, structured data, Open Graph URLs, robots.txt and sitemap.xml.

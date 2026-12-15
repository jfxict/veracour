VÉRACOUR WEBSITE — V19

V19 refinements: corrected editorial typography, removed the floating yacht notification card, and replaced the Private Sea panel with the supplied yacht animation isolated on transparency. Journal typography now uses the house Playfair Display system with restrained reveal motion.

VÉRACOUR — PRIVATE CAPITAL WEBSITE
===================================

Included:
- Homepage, Collection, product detail, shopping bag, The House, Journal, Client Services
- Responsive desktop/mobile layouts
- Product category filters and price sorting
- Product size selection
- Local browser shopping bag (localStorage)
- Search panel
- Newsletter/contact front-end interactions

IMPORTANT — PRE-LAUNCH REQUIREMENTS
This is a polished front-end commerce prototype, not yet a live transactional store.
1. Product visuals are CSS garment silhouettes, not final garment photography or production artwork.
2. Prices and product descriptions are proposed placeholders; confirm actual products, fabrics, sizes and prices.
3. Checkout is intentionally not connected. Configure Stripe/Shopify/Big Cartel or another provider before accepting payments.
4. Replace YOUR-EMAIL@example.com with a real business email and connect newsletter signup to a mailing provider.
5. Confirm shipping, returns, privacy, terms, tax and PDPA notices.
6. The editorial background images are remotely loaded from Unsplash source URLs. Verify each asset's current license/terms and save licensed assets locally before commercial launch.
7. VÉRACOUR name, company and trademark status are not verified or registered.

Run locally:
- Unzip the folder.
- Open index.html in a browser, or serve the folder using a local static web server.
- No build tools are required.

VISUAL UPDATE (V3)
- The five uploaded reference images are copied into assets/ as reference files.
- A monochrome editorial-motion GIF was assembled from those five still images for the homepage hero.
- A generated VÉRACOUR Private Capital lookbook/mockup board is included at assets/private-capital-lookbook.png.
- Scroll reveals, subtle hero movement, hover motion and a reduced-motion accessibility fallback have been added.
- Note: no original GIF file was among the five uploaded attachments (they were WEBP/JPEG still images). The included GIF is a motion montage created from those stills. If you have a separate original GIF, upload it and it can replace the montage.
- The generated mockup board is a visual concept, not print-ready artwork, a verified garment sample, or an editable vector design.

V4 VISUAL / MOTION UPDATE
- Removed gold/champagne accent values and replaced them with white/neutral grey.
- Added smooth sliding/hover transitions to buttons, nav links, filters, size selectors, product cards and cart controls.
- Added pointer ripple VFX, page entrance motion, staggered scroll reveals, animated hero drift and title entrance.
- Rebuilt the editorial GIF in high-contrast monochrome and embedded it on the homepage and Journal page.
- Added a reduced-motion accessibility fallback.
- This is still a front-end prototype. No payment, stock, account or email backend is connected.

V5 PRODUCT / CINEMATIC UPDATE
- Replaced CSS-only garment silhouettes with four generated high-quality studio mockup assets.
- Product cards and product detail pages now display image-backed mockups.
- Added a full-screen sticky yacht sequence using an animated generated monochrome yacht film.
- The yacht scene responds to scroll progress with horizontal/parallax camera movement.
- Added limited-first-edition language without falsely claiming a confirmed production quantity.
- Generated mockups are concept visuals; validate physical samples, artwork, sizing and print production before selling.

V6 — FUNCTIONAL FOOTER + TRUE SCROLL-SCRUBBED YACHT
- Rebuilt the footer across all pages using the supplied Fracture reference structure: Shop, Help, Newsletter, currency selector, payment display marks and bottom copyright row.
- Footer shop links route to collection/category filters; help links now open dedicated pages.
- Newsletter form validates email and saves the address in the current browser's localStorage. It does NOT send email to a mailing list until an email provider/API is connected.
- Currency selector updates displayed product prices using indicative exchange rates. Base prices and future checkout remain SGD.
- Track-order page accepts a reference and email but cannot retrieve live order status until order database/carrier integrations are connected.
- Shipping, returns, privacy and terms pages are clearly marked pre-launch placeholders and must be completed before accepting orders.
- Main editorial CTAs are now text-only animated links (no rectangular button background).
- Yacht animation is no longer autoplay: scroll progress selects one of 24 image frames, so the yacht advances frame-by-frame as the visitor scrolls through the pinned scene. The yacht layer also translates horizontally across the viewport.
- The 24 frames are interpolated from the supplied/generated six-frame yacht film. This is a frame-scrubbed visual sequence, not a real-time video feed.
- Payment marks are visual placeholders only. No payment gateway is connected.

V7 — HOMEPAGE ART DIRECTION + ELEVENLABS INTERACTION SOUND
- Removed the confusing Aviation/Automotive/Yachting three-card block from the homepage.
- Removed the redundant animated editorial film section and the confusing lookbook board section.
- Replaced those sections with three distinct monochrome luxury-finance editorial photographs: a tailored watch portrait, limousine arrival, and watch/financial desk still life. Each image is a separate file and is used once.
- Hero uses a unique still luxury-car image; yacht scroll-scrub sequence remains its own distinct animated scene. The same GIF is not reused in multiple sections.
- Generated a short interaction SFX with ElevenLabs Text to Sound v2. The site plays it on deliberate links/buttons/cards/filters after the visitor's first interaction; the sound toggle can disable it.
- ElevenLabs generated asset: https://elevenlabs.io/app/flows/jN0t1C8WlzGBVASwzTUv
- The generated MP3's CDN URL is signed/temporary and could not be downloaded into this build environment. The website currently references that URL and includes a quiet Web Audio fallback if it expires. For durable production hosting, download the generated MP3 from the ElevenLabs flow and place it at assets/veracour-interaction-sfx.mp3, then change the audio source in assets/site.js to that local path.
- Generated watch imagery is generic luxury editorial imagery; no Richard Mille brand mark or affiliation is claimed.

V8 APPAREL UPDATE
- Replaced the previous shirt mockups with three new original generated shirt concepts inspired by the user's uploaded references:
  1. Big Money Never Comes Clean Tee — handwritten statement and vintage bottle engraving.
  2. Riviera Club Tee — coastal club graphic, still-life and Saint-Tropez shoreline illustration.
  3. Private Hours Tee — monochrome yacht, grand touring car and horology back graphic.
- Retained the existing Executive Polo, Riviera Club Polo and both tailored trouser mockups unchanged, per the user's preference.
- Added a dedicated Riviera Club Tee product to the collection and refreshed descriptions/material copy.
- All shirt designs are original VÉRACOUR concepts and do not reproduce Saint Laurent or other third-party logos.
- Product mockups are concept images; confirm artwork, print size, garment fit, materials and manufacturer samples before retail release.

V9 — PRODUCT PAGE OBJECT THEATRE
- Redesigned product detail layout with a large dark object-study stage, improved typography, calmer hierarchy and responsive layout.
- Added pointer-drag horizontal product-image rotation (limited angle), Front and Angle view controls, and a tactile animated size selector.
- Added a collapsible size-guide panel with fit guidance clearly marked as provisional pending physical garment measurements.
- Added a single floating monochrome yacht GIF dock on product detail pages only. It can be dismissed. The yacht dock uses one GIF element once; homepage yacht scroll-scrub remains separate image frames.
- This is a 2.5D interaction built from product mockup imagery and CSS perspective. It is not a true 3D garment mesh or physically accurate cloth simulation. A real 360-degree model and cloth simulation require manufacturer garment scans or a purpose-built GLB/GLTF model with fabric/physics setup.
- User-uploaded MP4 was inspected: it is a short 2.3-second screen recording of the existing website hero and editorial cards; it does not contain a 3D garment model or a fabric-simulation reference.

V10 — FINANCE CINEMA HERO
- Replaced the homepage hero background image with a unique monochrome animated finance editorial WebP.
- The generated film moves through city skylines, illuminated financial-district towers, chart-like glass reflections and macro horology imagery.
- Kept the main campaign heading and brand copy in the foreground; removed the separate manifesto/background-text panel ("Less, but considered.") entirely.
- Replaced the rectangular/bordered hero CTA with a refined text-only animated link: sliding underline, subtle letter-spacing transition and moving arrow.
- The finance animation is used once only, as the homepage hero background. Existing yacht animation remains separate.
- No third-party financial institution logos, real trading-platform branding or investment performance claims are used.

V11 — HERO PLAYBACK AND SMOOTHER YACHT SCRUB
- Homepage hero now explicitly plays the existing animated finance cinema WebP as its background; conflicting legacy CSS that could show a static car image has been removed.
- The House page's "A life in motion" skyscraper image/hero was deliberately left unchanged.
- Yacht scroll sequence expanded from 24 to 96 interpolated frames, with a longer sticky scroll runway and continuous horizontal travel tied to scroll progress.
- The yacht remains scroll-scrubbed (not a looping autoplay GIF): moving the page gradually advances the yacht film and position.


V16 INTERACTIVE 3D GARMENT VIEWER
Product detail pages now load a procedural Three.js 3D garment viewer for tees, polos and trousers. Drag to rotate through 360 degrees, drag vertically to tilt, scroll to orbit, and use FRONT / ANGLE controls. The garment has a woven canvas texture, raised seam details, soft studio lighting, and subtle real-time cloth deformation. The viewer loads Three.js from jsDelivr, so the product page needs an internet connection. If WebGL fails, the existing product mockup image is used as a fallback.

V20 COLLECTION + INTERACTION REPAIR
- Fixed the collection filter pseudo-element that was rendering as a solid white rectangle.
- Fixed the collection grid fade-out animation lifecycle so completed animations are cancelled before new product cards are rendered; prevents the grid remaining invisible after filter changes.
- Fixed the garment viewer mesh builder receiving its garment type, which previously referenced an undefined variable and prevented the procedural 3D garment from being constructed.
- Replaced footer text-symbol social links with inline vector Instagram and TikTok marks.
- Added a discreet floating yacht first-order offer with a 20% discount message and a collection link. It can be dismissed for the current browser session.

V23: Single-product launch chapter — Natural Selection Tee only. Other apparel SKUs are removed from the live catalog and navigation. Pure white premium cotton concept; 320 GSM is proposed pending physical sample confirmation.

3D: Natural Selection Tee GLB generated once with Higgsfield Tripo H3.1 (18 credits). The product viewer loads this GLB from its generated CloudFront URL and retains the procedural Three.js fallback. It can run on localhost or a deployed HTTPS site with internet access; deployment is not required to run the viewer.


V24 UPDATE — SINGLE PRODUCT / PREMIUM EXPERIENCE
- The catalogue contains only Natural Selection Tee.
- Approved product mockup shows the handwritten graphic on the FRONT only; the BACK is blank.
- Navigation label Journal has been replaced by Premium, linking to premium.html.
- Premium page includes interactive GLB viewers for the VÉRACOUR hang tags and presentation packaging.
- Three.js and GLTFLoader are loaded from jsDelivr; GLB assets are served from Higgsfield CDN.
- Product 3D viewer includes FRONT / ANGLE / BACK controls.
- The product design image is a generated visual mockup; confirm final print artwork, GSM and construction against a physical sample before production.

V25 — BRAND-ACCURATE 3D OBJECTS + PRODUCT ARTWORK CORRECTION
- Replaced the generated hang-tag GLB, whose AI-generated lettering was visibly corrupted, with a clean procedural Three.js 3D double-tag model. All visible tag lettering is rendered from exact canvas typography: VÉRACOUR, NATURAL SELECTION, THE FIRST PIECE and PURE WHITE COTTON. No invented production claims or garbled generated text.
- Rebuilt the presentation packaging viewer as a clean procedural 3D object with a matte-black rigid box, open tray, white tissue, black seal and exact VÉRACOUR lid wordmark. This preserves the approved monochrome packaging direction without AI-generated lettering artifacts.
- Corrected the product description and material copy: the Natural Selection handwritten graphic is on the FRONT; the BACK is completely blank.
- Updated the procedural garment viewer to use the actual approved handwritten graphic extracted from the approved front/back mockup, rather than a generic VÉRACOUR chest print or generated GLB texture. The back remains plain white.
- Kept Natural Selection Tee as the only apparel product across the catalogue. Premium remains the replacement for Journal in the primary navigation; legacy journal.html now redirects to premium.html.
- Both object viewers and the garment viewer use Three.js from jsDelivr, so they work on localhost or deployed hosting with internet access; deployment itself is not required.
- Verification performed: JavaScript syntax checks and ZIP integrity check. A full live-browser interaction test and production deployment have not been performed.

V26 UPDATE
- Premium page rebuilt around the supplied scroll-driven 3D unboxing reference, adapted for VÉRACOUR Natural Selection Tee.
- Replaced sweater concept with a folded pure-white cotton tee and exact brand/product wording.
- Animated scroll captions, 3D box lid, tissue, garment reveal and hang-tag; drag to rotate.
- Product stage controls and fabric caption separated responsively to prevent overlap.
- Product accordions now animate open/close with measured height and reduced-motion support.
- Isolated front and back shirt assets on transparent backgrounds; spotlight presentation retained.
- Replaced yacht imagery in the homepage sea passage and first-order offer with a generated animated yacht-at-sea sequence.
- No Higgsfield credits used for this update.

# Florin 2.1
Run with Node 22.12+ and npm. Install with `npm ci`, start with `npm run dev`, and build with `npm run build`. Deploy the contents of dist to Netlify. The client handles /home and the root route.
The contact email and developer credit are in src/pages/Home.jsx. The contact email is visible to everyone with site access. Edit src/lib/flowers.js to change bouquet details. Test the seven frame templates when changing public/Collage. Favorites are stored locally per browser and origin. Image sharing uses the system share sheet or clipboard when supported, with JPEG download available.
Motion respects reduced-motion preferences. Optional notes are included in image exports and remain in page memory only.

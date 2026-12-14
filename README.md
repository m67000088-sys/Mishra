# Mishra.ji HTML Viewer

## Features
- HTML editor with line numbers and cursor position
- Local HTML file upload
- URL loader through the included serverless API
- Auto Update, Run / View, Beautify, Minify
- Download, copy, editor history (stored in this browser)
- Isolated iframe preview

## Deploy on Vercel
1. Upload the complete folder contents to a GitHub repository (keep the `api` folder).
2. Import that repository into Vercel.
3. Deploy. Vercel detects `api/fetch.js` as a serverless function.
4. Open the deployed site and use the URL button.

## Important
- URL loading requires deployment with the included `/api/fetch` backend. Opening `index.html` directly as a local file will not provide URL loading.
- Some websites block automated requests, require login, or render their page only with client-side JavaScript. Such pages may not load as expected.
- This project loads the HTML response returned by a URL; it does not bypass logins, paywalls, bot checks, or website access restrictions.
- The preview is sandboxed. Some advanced pages may behave differently from a normal browser tab.
- History and draft are saved in the current browser using localStorage; they are not synced between devices.
- The URL fetch API blocks obvious private/local IP ranges and limits response size. For a public production service, add rate limiting and stricter network egress controls.
